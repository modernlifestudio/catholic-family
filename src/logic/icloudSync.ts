import { ALL_CHILDREN, type FamilyData } from './family';

/**
 * iCloud Key-Value sync for family data.
 *
 * AsyncStorage stays the source the app reads and writes. This engine mirrors a fixed list of
 * user-created records to iCloud Key-Value Storage and merges changes from other devices with a
 * three-way merge against the last synced copy (the "base"):
 *  - objects merge key by key, arrays merge as sets keyed by id (or by value),
 *  - edits on both devices to different fields or items are both kept,
 *  - a true conflict on a single value goes to the newest change,
 *  - deleting a record (an account, a journal entry, a favourite) wins over an untouched copy elsewhere,
 *    and a deleted account always stays deleted.
 * Caches, games in progress and other regenerable data never leave the device.
 */

export type Json = null | boolean | number | string | Json[] | { [key: string]: Json };
type JsonObject = { [key: string]: Json };

export type KeyValueStorage = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
};

export type RemoteKVS = {
  getAll(prefix: string): Promise<Record<string, string>>;
  setString(key: string, value: string): Promise<void>;
  remove(key: string): Promise<void>;
  synchronize(): Promise<boolean>;
};

/** Device password hashes live in the keychain, so the engine reaches them through this adapter. */
export type AuthAdapter = {
  get(email: string): Promise<string | null>;
  set(email: string, hash: string): Promise<void>;
  clear(email: string): Promise<void>;
};

export const DATA_KEY = 'catholic-family-data-v1';
export const BASE_KEY = 'catholic-family-icloud-base-v1';
export const LOCAL_PROFILE = 'local-family';
export const KVS_PREFIX = 'cf1.';

/** User-created data that syncs, in push priority order after the family accounts. */
export const SYNCED_KEYS: { storageKey: string; id: string }[] = [
  { storageKey: 'catholic-family-journal-v1', id: 'journal' },
  { storageKey: 'catholic-family-collections-v1', id: 'favs' },
  { storageKey: 'catholic-family-personal-dates-v1', id: 'dates' },
  { storageKey: 'catholic-family-novenas-v1', id: 'novenas' },
  { storageKey: 'catholic-family-sanctuary-v1', id: 'sanctuary' },
  { storageKey: 'catholic-family-mass-prefs-v1', id: 'massprefs' },
  { storageKey: 'catholic-family-colouring-v1', id: 'colouring' },
];

/** Kept on each device only: per-device or short-lived state. */
export const LOCAL_ONLY_KEYS = [
  'catholic-family-game-rotation-v1',
  'catholic-family-turns-v1',
  'catholic-family-ispy-v1',
  'catholic-family-pending-referral-v1',
  BASE_KEY,
];

/** Fields of a family that stay per device (which child is selected, a previewed date). */
export const DEVICE_ONLY_FAMILY_FIELDS = ['previewDate', 'activeChildId'] as const;

/** Apple's limits are 1 MB, 1024 keys and 1 MB per value; stay well inside them. */
export const LIMITS = { totalBytes: 900_000, maxKeys: 900, chunkBytes: 60_000, maxChunks: 8 };

/* ---------------- helpers ---------------- */

export function utf8Length(text: string): number {
  let bytes = 0;
  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i);
    if (code < 0x80) bytes += 1;
    else if (code < 0x800) bytes += 2;
    else if (code >= 0xd800 && code <= 0xdbff && i + 1 < text.length) {
      bytes += 4;
      i += 1;
    } else bytes += 3;
  }
  return bytes;
}

/** Short stable hash (FNV-1a, 32 bit) used for KVS key names and chunk checks. */
export function fnv(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

const isObj = (x: unknown): x is JsonObject => typeof x === 'object' && x !== null && !Array.isArray(x);

export function deepEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (Array.isArray(a)) {
    if (!Array.isArray(b) || a.length !== b.length) return false;
    return a.every((x, i) => deepEqual(x, b[i]));
  }
  if (isObj(a)) {
    if (!isObj(b)) return false;
    const ka = Object.keys(a).filter((k) => a[k] !== undefined);
    const kb = Object.keys(b).filter((k) => b[k] !== undefined);
    if (ka.length !== kb.length) return false;
    return ka.every((k) => Object.prototype.hasOwnProperty.call(b, k) && deepEqual(a[k], b[k]));
  }
  return false;
}

function stable(x: Json): string {
  if (Array.isArray(x)) return '[' + x.map(stable).join(',') + ']';
  if (isObj(x)) return '{' + Object.keys(x).sort().map((k) => JSON.stringify(k) + ':' + stable(x[k])).join(',') + '}';
  return JSON.stringify(x);
}

function identity(x: Json): string {
  if (isObj(x) && typeof x.id === 'string') return 'id:' + (typeof x.kind === 'string' ? x.kind : '') + '|' + x.id;
  return 'v:' + stable(x);
}

/**
 * Three-way merge. base is the last synced value (undefined on a first sync, which makes it a union).
 * preferLocal settles a conflict on a single value: true when the local edit is the newer one.
 */
export function merge3(base: Json | undefined, local: Json, remote: Json, preferLocal: boolean): Json {
  if (deepEqual(local, remote)) return local;
  if (base !== undefined && deepEqual(base, local)) return remote;
  if (base !== undefined && deepEqual(base, remote)) return local;
  if (isObj(local) && isObj(remote)) {
    const b = isObj(base) ? base : {};
    const out: JsonObject = {};
    for (const key of new Set([...Object.keys(local), ...Object.keys(remote)])) {
      const inL = local[key] !== undefined;
      const inR = remote[key] !== undefined;
      const inB = b[key] !== undefined;
      if (inL && inR) out[key] = merge3(inB ? b[key] : undefined, local[key], remote[key], preferLocal);
      else if (inL) {
        if (!(inB && deepEqual(b[key], local[key]))) out[key] = local[key];
      } else if (inR) {
        if (!(inB && deepEqual(b[key], remote[key]))) out[key] = remote[key];
      }
    }
    return out;
  }
  if (Array.isArray(local) && Array.isArray(remote)) {
    const toMap = (list: Json[]) => {
      const map = new Map<string, Json>();
      for (const item of list) if (!map.has(identity(item))) map.set(identity(item), item);
      return map;
    };
    const bMap = toMap(Array.isArray(base) ? base : []);
    const lMap = toMap(local);
    const rMap = toMap(remote);
    const order = [...lMap.keys()];
    const rIds = [...rMap.keys()];
    rIds.forEach((id, index) => {
      if (lMap.has(id)) return;
      const next = rIds.slice(index + 1).find((later) => order.includes(later));
      const at = next ? order.indexOf(next) : order.length;
      order.splice(at, 0, id);
    });
    const out: Json[] = [];
    for (const id of order) {
      const l = lMap.get(id);
      const r = rMap.get(id);
      const b = bMap.get(id);
      if (l !== undefined && r !== undefined) out.push(merge3(b, l, r, preferLocal));
      else if (l !== undefined) {
        if (!(b !== undefined && deepEqual(b, l))) out.push(l);
      } else if (r !== undefined) {
        if (!(b !== undefined && deepEqual(b, r))) out.push(r);
      }
    }
    return out;
  }
  return preferLocal ? local : remote;
}

/** Splits text into pieces under maxBytes without breaking a surrogate pair. */
export function splitBytes(text: string, maxBytes: number): string[] {
  const parts: string[] = [];
  let start = 0;
  let bytes = 0;
  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i);
    const pair = code >= 0xd800 && code <= 0xdbff && i + 1 < text.length;
    const size = code < 0x80 ? 1 : code < 0x800 ? 2 : pair ? 4 : 3;
    if (bytes + size > maxBytes) {
      parts.push(text.slice(start, i));
      start = i;
      bytes = 0;
    }
    bytes += size;
    if (pair) i += 1;
  }
  parts.push(text.slice(start));
  return parts;
}

/* ---------------- remote envelopes ---------------- */

type Envelope = { at: string; deleted?: boolean; v?: Json; chunks?: number; sum?: string };
type RemoteRecord = { at: string; deleted: boolean; value?: Json; pending?: boolean };

export function encodeRecord(id: string, envelope: { at: string; deleted?: boolean; v?: Json }): Record<string, string> {
  const key = KVS_PREFIX + id;
  const whole = JSON.stringify(envelope);
  if (utf8Length(key) + utf8Length(whole) <= LIMITS.chunkBytes) return { [key]: whole };
  const body = JSON.stringify(envelope.v ?? null);
  const parts = splitBytes(body, LIMITS.chunkBytes);
  const out: Record<string, string> = { [key]: JSON.stringify({ at: envelope.at, chunks: parts.length, sum: fnv(body) }) };
  parts.forEach((part, index) => {
    out[key + '#' + index] = part;
  });
  return out;
}

export function decodeRemote(all: Record<string, string>): Map<string, RemoteRecord> {
  const records = new Map<string, RemoteRecord>();
  for (const [key, raw] of Object.entries(all)) {
    if (!key.startsWith(KVS_PREFIX) || key.includes('#')) continue;
    const id = key.slice(KVS_PREFIX.length);
    try {
      const env = JSON.parse(raw) as Envelope;
      if (!env || typeof env.at !== 'string') continue;
      if (env.deleted) {
        records.set(id, { at: env.at, deleted: true });
      } else if (typeof env.chunks === 'number') {
        const parts: string[] = [];
        for (let i = 0; i < env.chunks; i += 1) parts.push(all[key + '#' + i] ?? '');
        const body = parts.join('');
        if (fnv(body) !== env.sum) records.set(id, { at: env.at, deleted: false, pending: true });
        else records.set(id, { at: env.at, deleted: false, value: JSON.parse(body) as Json });
      } else {
        records.set(id, { at: env.at, deleted: false, value: env.v ?? null });
      }
    } catch {
      // A half-arrived or foreign value: leave it for the next round.
    }
  }
  return records;
}

/* ---------------- local records ---------------- */

type StoreShape = { sessionEmail: string | null; accounts: Record<string, FamilyData> };
type AccountRecord = { email: string; family: JsonObject; auth: string | null };

export const accountRecordId = (email: string) => 'a.' + fnv(email);
const keyRecordId = (id: string) => 'k.' + id;

function syncedFamily(family: FamilyData): JsonObject {
  const copy = JSON.parse(JSON.stringify(family)) as JsonObject;
  for (const field of DEVICE_ONLY_FAMILY_FIELDS) delete copy[field];
  return copy;
}

function parseStore(raw: string | null): StoreShape {
  try {
    const parsed = raw ? (JSON.parse(raw) as StoreShape) : null;
    if (parsed && isObj(parsed) && isObj(parsed.accounts)) return { sessionEmail: parsed.sessionEmail ?? null, accounts: parsed.accounts };
  } catch {
    // fall through
  }
  return { sessionEmail: null, accounts: {} };
}

type BaseEntry = { v: Json | null; at: string };
type BaseState = Record<string, BaseEntry>;

export type SyncResult = {
  status: 'synced' | 'unavailable' | 'error';
  changedKeys: string[];
  pushed: string[];
  skippedForSize: string[];
};

export class ICloudSyncEngine {
  private running: Promise<SyncResult> | null = null;
  private again = false;

  constructor(
    private local: KeyValueStorage,
    private remote: RemoteKVS | null,
    private auth: AuthAdapter,
    private now: () => string = () => new Date().toISOString(),
  ) {}

  get available(): boolean {
    return this.remote != null;
  }

  /** Runs one pull-merge-push round. Calls made while a round runs queue a single follow-up round. */
  sync(): Promise<SyncResult> {
    if (this.running) {
      this.again = true;
      return this.running;
    }
    const run = async (): Promise<SyncResult> => {
      let result = await this.round();
      while (this.again) {
        this.again = false;
        const next = await this.round();
        result = { ...next, changedKeys: [...new Set([...result.changedKeys, ...next.changedKeys])] };
      }
      return result;
    };
    this.running = run().finally(() => {
      this.running = null;
    });
    return this.running;
  }

  private async readLocal(): Promise<{ records: Map<string, Json>; raws: Map<string, string | null>; store: StoreShape }> {
    const records = new Map<string, Json>();
    const raws = new Map<string, string | null>();
    const dataRaw = await this.local.getItem(DATA_KEY);
    raws.set(DATA_KEY, dataRaw);
    const store = parseStore(dataRaw);
    for (const [email, family] of Object.entries(store.accounts)) {
      if (!family || typeof family !== 'object') continue;
      const auth = email === LOCAL_PROFILE ? null : await this.auth.get(email).catch(() => null);
      const record: AccountRecord = { email, family: syncedFamily(family), auth };
      records.set(accountRecordId(email), record as unknown as Json);
    }
    for (const spec of SYNCED_KEYS) {
      const raw = await this.local.getItem(spec.storageKey);
      raws.set(spec.storageKey, raw);
      if (raw == null) continue;
      try {
        records.set(keyRecordId(spec.id), JSON.parse(raw) as Json);
      } catch {
        // Unreadable local value: leave it alone.
      }
    }
    return { records, raws, store };
  }

  private async loadBase(): Promise<BaseState> {
    try {
      const raw = await this.local.getItem(BASE_KEY);
      const parsed = raw ? (JSON.parse(raw) as BaseState) : {};
      return isObj(parsed) ? parsed : {};
    } catch {
      return {};
    }
  }

  private async round(): Promise<SyncResult> {
    const empty = { changedKeys: [], pushed: [], skippedForSize: [] };
    if (!this.remote) return { status: 'unavailable', ...empty };
    try {
      await this.remote.synchronize().catch(() => false);
      const remoteAll = await this.remote.getAll(KVS_PREFIX);
      const remote = decodeRemote(remoteAll);
      const { records: local, raws, store } = await this.readLocal();
      const base = await this.loadBase();
      const now = this.now();

      type Plan = { id: string; merged: Json | undefined; writeLocal: boolean; push: boolean; at: string };
      const plans: Plan[] = [];
      const ids = new Set([...local.keys(), ...remote.keys(), ...Object.keys(base)]);
      for (const id of ids) {
        const r = remote.get(id);
        if (r?.pending) continue;
        const l = local.get(id);
        const b = base[id];
        const bv = b && b.v !== null ? b.v : undefined;
        const rv = r && !r.deleted ? r.value : undefined;
        const localChanged = !deepEqual(l, bv);
        if (l === undefined && rv === undefined) {
          plans.push({ id, merged: undefined, writeLocal: false, push: false, at: r?.at ?? now });
        } else if (rv === undefined) {
          if (bv !== undefined && !localChanged) plans.push({ id, merged: undefined, writeLocal: true, push: false, at: r?.at ?? now });
          else plans.push({ id, merged: l, writeLocal: false, push: true, at: now });
        } else if (l === undefined) {
          if (bv !== undefined) plans.push({ id, merged: undefined, writeLocal: false, push: true, at: now });
          else plans.push({ id, merged: rv, writeLocal: true, push: false, at: r!.at });
        } else {
          const localAt = localChanged ? now : b?.at ?? '';
          const merged = id.startsWith('a.') ? mergeAccount(bv, l, rv, localAt >= r!.at) : merge3(bv, l, rv, localAt >= r!.at);
          const push = !deepEqual(merged, rv);
          plans.push({ id, merged, writeLocal: !deepEqual(merged, l), push, at: push ? now : r!.at });
        }
      }

      // Size guard: plan the final remote contents and drop the lowest-priority pushes that do not fit.
      const priority = (id: string) => (id.startsWith('a.') ? 0 : 1 + SYNCED_KEYS.findIndex((s) => keyRecordId(s.id) === id));
      plans.sort((a, b) => priority(a.id) - priority(b.id));
      const skippedForSize: string[] = [];
      let bytes = 0;
      let keys = 0;
      const encoded = new Map<string, Record<string, string>>();
      for (const plan of plans) {
        let entries: Record<string, string>;
        if (plan.push) {
          entries = encodeRecord(plan.id, plan.merged === undefined ? { at: plan.at, deleted: true } : { at: plan.at, v: plan.merged });
          const chunkCount = Object.keys(entries).length - 1;
          const size = Object.entries(entries).reduce((n, [k, v]) => n + utf8Length(k) + utf8Length(v), 0);
          if (chunkCount > LIMITS.maxChunks || bytes + size > LIMITS.totalBytes || keys + Object.keys(entries).length > LIMITS.maxKeys) {
            skippedForSize.push(plan.id);
            plan.push = false;
            plan.writeLocal = false;
            continue;
          }
          encoded.set(plan.id, entries);
        } else {
          entries = Object.fromEntries(
            Object.entries(remoteAll).filter(([k]) => k === KVS_PREFIX + plan.id || k.startsWith(KVS_PREFIX + plan.id + '#')),
          );
        }
        bytes += Object.entries(entries).reduce((n, [k, v]) => n + utf8Length(k) + utf8Length(v), 0);
        keys += Object.keys(entries).length;
      }

      // Local writes first. Skip a record if the app changed it while this round ran; the next round merges it.
      const changedKeys = new Set<string>();
      const done = new Set<string>();
      const accountPlans = plans.filter((p) => p.id.startsWith('a.') && skippedForSize.indexOf(p.id) < 0);
      if (accountPlans.some((p) => p.writeLocal)) {
        const current = await this.local.getItem(DATA_KEY);
        if (current === raws.get(DATA_KEY)) {
          const next: StoreShape = { sessionEmail: store.sessionEmail, accounts: { ...store.accounts } };
          for (const plan of accountPlans.filter((p) => p.writeLocal)) {
            const before = (local.get(plan.id) ?? remote.get(plan.id)?.value ?? base[plan.id]?.v) as AccountRecord | undefined;
            if (plan.merged === undefined) {
              if (!before) continue;
              delete next.accounts[before.email];
              if (next.sessionEmail === before.email) next.sessionEmail = null;
              if (before.email !== LOCAL_PROFILE) await this.auth.clear(before.email).catch(() => undefined);
            } else {
              const rec = plan.merged as unknown as AccountRecord;
              const prev = store.accounts[rec.email];
              const family = rec.family as unknown as FamilyData;
              const childIds = (family.children ?? []).map((c) => c.id);
              const active = prev && (prev.activeChildId === ALL_CHILDREN || childIds.includes(prev.activeChildId)) ? prev.activeChildId : childIds[0] ?? ALL_CHILDREN;
              next.accounts[rec.email] = { ...family, previewDate: prev?.previewDate ?? null, activeChildId: active };
              if (rec.auth && rec.email !== LOCAL_PROFILE) {
                const have = await this.auth.get(rec.email).catch(() => null);
                if (have !== rec.auth) await this.auth.set(rec.email, rec.auth).catch(() => undefined);
              }
            }
          }
          await this.local.setItem(DATA_KEY, JSON.stringify(next));
          changedKeys.add(DATA_KEY);
          accountPlans.forEach((p) => done.add(p.id));
        } else {
          this.again = true;
          accountPlans.filter((p) => !p.writeLocal).forEach((p) => done.add(p.id));
        }
      } else accountPlans.forEach((p) => done.add(p.id));

      for (const spec of SYNCED_KEYS) {
        const plan = plans.find((p) => p.id === keyRecordId(spec.id));
        if (!plan || skippedForSize.includes(plan.id)) continue;
        if (plan.writeLocal) {
          const current = await this.local.getItem(spec.storageKey);
          if (current !== raws.get(spec.storageKey)) {
            this.again = true;
            continue;
          }
          if (plan.merged === undefined) await this.local.removeItem(spec.storageKey);
          else await this.local.setItem(spec.storageKey, JSON.stringify(plan.merged));
          changedKeys.add(spec.storageKey);
        }
        done.add(plan.id);
      }

      // Push, then record the new base for every record that is now in step.
      const pushed: string[] = [];
      const nextBase: BaseState = { ...base };
      for (const plan of plans) {
        if (!done.has(plan.id)) continue;
        const entries = encoded.get(plan.id);
        if (plan.push && entries) {
          for (const [key, value] of Object.entries(entries)) await this.remote.setString(key, value);
          const stale = Object.keys(remoteAll).filter((k) => k.startsWith(KVS_PREFIX + plan.id + '#') && !(k in entries));
          for (const key of stale) await this.remote.remove(key);
          pushed.push(plan.id);
        }
        nextBase[plan.id] = { v: plan.merged === undefined ? null : plan.merged, at: plan.at };
      }
      if (pushed.length) await this.remote.synchronize().catch(() => false);
      await this.local.setItem(BASE_KEY, JSON.stringify(nextBase));
      return { status: 'synced', changedKeys: [...changedKeys], pushed, skippedForSize };
    } catch {
      return { status: 'error', ...empty };
    }
  }
}

/** Accounts merge like any record, but the password hash only ever follows the newer change. */
function mergeAccount(base: Json | undefined, local: Json, remote: Json, preferLocal: boolean): Json {
  const merged = merge3(base, local, remote, preferLocal) as JsonObject;
  const l = local as JsonObject;
  const r = remote as JsonObject;
  const b = isObj(base) ? base : undefined;
  let auth: Json = preferLocal ? l.auth ?? r.auth ?? null : r.auth ?? l.auth ?? null;
  if (b && deepEqual(b.auth, l.auth)) auth = r.auth ?? l.auth ?? null;
  else if (b && deepEqual(b.auth, r.auth)) auth = l.auth ?? r.auth ?? null;
  return { ...merged, email: l.email, auth };
}
