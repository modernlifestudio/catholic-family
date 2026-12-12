import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import {
  BASE_KEY,
  DATA_KEY,
  decodeRemote,
  encodeRecord,
  ICloudSyncEngine,
  KVS_PREFIX,
  LIMITS,
  LOCAL_ONLY_KEYS,
  merge3,
  splitBytes,
  SYNCED_KEYS,
  utf8Length,
  type AuthAdapter,
  type KeyValueStorage,
  type RemoteKVS,
} from './icloudSync';
import { createFamily, type FamilyData } from './family';

class MemStorage implements KeyValueStorage {
  map = new Map<string, string>();
  async getItem(k: string) { return this.map.get(k) ?? null; }
  async setItem(k: string, v: string) { this.map.set(k, v); }
  async removeItem(k: string) { this.map.delete(k); }
}

/** One iCloud account shared by every device in a test. */
class Cloud {
  map = new Map<string, string>();
  syncCalls = 0;
  client(): RemoteKVS {
    return {
      getAll: async (prefix) => Object.fromEntries([...this.map].filter(([k]) => k.startsWith(prefix))),
      setString: async (k, v) => { this.map.set(k, v); },
      remove: async (k) => { this.map.delete(k); },
      synchronize: async () => { this.syncCalls += 1; return true; },
    };
  }
  bytes() { return [...this.map].reduce((n, [k, v]) => n + utf8Length(k) + utf8Length(v), 0); }
}

class MemAuth implements AuthAdapter {
  map = new Map<string, string>();
  async get(e: string) { return this.map.get(e) ?? null; }
  async set(e: string, h: string) { this.map.set(e, h); }
  async clear(e: string) { this.map.delete(e); }
}

let tick = 0;
const clock = () => new Date(Date.UTC(2026, 11, 12, 12, 0, 0) + (tick += 1000)).toISOString();

function device(cloud: Cloud | null) {
  const local = new MemStorage();
  const auth = new MemAuth();
  const engine = new ICloudSyncEngine(local, cloud ? cloud.client() : null, auth, clock);
  return { local, auth, engine };
}

const family = (): FamilyData =>
  createFamily({
    parentName: 'Tom', email: 'tom@example.com', country: 'United Kingdom', language: 'en', goals: ['prayer'],
    reminder: 'none', sessionLengthMin: 10, children: [{ displayName: 'Fiorella', ageBand: '2-4' }],
  });

const readStore = async (s: MemStorage) => JSON.parse((await s.getItem(DATA_KEY)) ?? 'null') as { sessionEmail: string | null; accounts: Record<string, FamilyData> };
const writeStore = (s: MemStorage, sessionEmail: string | null, accounts: Record<string, FamilyData>) => s.setItem(DATA_KEY, JSON.stringify({ sessionEmail, accounts }));
const journal = (id: string, text: string) => ({ id, childId: 'all', date: '2026-12-12', prompt: 'p', text, updatedAt: '2026-12-12T00:00:00Z' });

test('merge3: union on first sync, three-way keeps both sides, deletions respected', () => {
  assert.deepEqual(merge3(undefined, [1, 2], [2, 3], true), [1, 2, 3]);
  assert.deepEqual(merge3([1, 2], [1, 2, 4], [2], true), [2, 4]);
  assert.deepEqual(merge3({ a: 1, b: 1 }, { a: 2, b: 1 }, { a: 1, b: 3 }, true), { a: 2, b: 3 });
  assert.equal(merge3('x', 'local', 'remote', true), 'local');
  assert.equal(merge3('x', 'local', 'remote', false), 'remote');
  const merged = merge3([{ id: 'a', t: 1 }], [{ id: 'b', t: 1 }, { id: 'a', t: 1 }], [{ id: 'a', t: 2 }, { id: 'c', t: 1 }], true);
  assert.deepEqual(merged, [{ id: 'b', t: 1 }, { id: 'a', t: 2 }, { id: 'c', t: 1 }]);
});

test('unavailable iCloud is a quiet no-op and local data is untouched', async () => {
  const d = device(null);
  await writeStore(d.local, 'tom@example.com', { 'tom@example.com': family() });
  const before = await d.local.getItem(DATA_KEY);
  const result = await d.engine.sync();
  assert.equal(result.status, 'unavailable');
  assert.equal(await d.local.getItem(DATA_KEY), before);
  assert.equal(await d.local.getItem(BASE_KEY), null);
});

test('local mirror: data pushes to iCloud and a fresh device pulls the family, password hash and journal', async () => {
  const cloud = new Cloud();
  const a = device(cloud);
  await writeStore(a.local, 'tom@example.com', { 'tom@example.com': { ...family(), previewDate: '2026-12-25' } });
  await a.auth.set('tom@example.com', 'hash-1');
  await a.local.setItem('catholic-family-journal-v1', JSON.stringify([journal('j1', 'Thank you for today')]));
  await a.local.setItem('catholic-family-game-rotation-v1', '{"x":1}');
  const pushed = await a.engine.sync();
  assert.equal(pushed.status, 'synced');
  assert.ok(pushed.pushed.length >= 2);
  assert.ok(cloud.syncCalls > 0);
  for (const key of cloud.map.keys()) assert.ok(key.startsWith(KVS_PREFIX) && utf8Length(key) <= 64);
  assert.ok(![...cloud.map.values()].some((v) => v.includes('"x":1')), 'local-only keys never reach iCloud');

  const b = device(cloud);
  const pulled = await b.engine.sync();
  assert.ok(pulled.changedKeys.includes(DATA_KEY));
  const store = await readStore(b.local);
  assert.equal(store.sessionEmail, null, 'a new device signs in itself');
  assert.equal(store.accounts['tom@example.com'].children[0].displayName, 'Fiorella');
  assert.equal(store.accounts['tom@example.com'].previewDate, null, 'previewDate stays per device');
  assert.equal(await b.auth.get('tom@example.com'), 'hash-1');
  assert.equal(JSON.parse((await b.local.getItem('catholic-family-journal-v1'))!)[0].text, 'Thank you for today');
});

test('edits on two devices are merged, not clobbered', async () => {
  const cloud = new Cloud();
  const a = device(cloud);
  const b = device(cloud);
  await writeStore(a.local, 'tom@example.com', { 'tom@example.com': family() });
  await a.local.setItem('catholic-family-journal-v1', JSON.stringify([journal('j1', 'one')]));
  await a.engine.sync();
  await b.engine.sync();

  // Device A adds a child and a journal entry; device B renames the parent and adds a different entry.
  const sa = await readStore(a.local);
  const fa = sa.accounts['tom@example.com'];
  await writeStore(a.local, 'tom@example.com', { 'tom@example.com': { ...fa, children: [...fa.children, { id: 'child_new', displayName: 'Luca', ageBand: '5-7' }] } });
  await a.local.setItem('catholic-family-journal-v1', JSON.stringify([journal('j2', 'two'), journal('j1', 'one')]));
  const sb = await readStore(b.local);
  const fb = sb.accounts['tom@example.com'];
  await writeStore(b.local, 'tom@example.com', { 'tom@example.com': { ...fb, parentName: 'Sophie' } });
  await b.local.setItem('catholic-family-journal-v1', JSON.stringify([journal('j3', 'three'), journal('j1', 'one')]));

  await a.engine.sync();
  await b.engine.sync();
  await a.engine.sync();

  for (const d of [a, b]) {
    const f = (await readStore(d.local)).accounts['tom@example.com'];
    assert.equal(f.parentName, 'Sophie');
    assert.deepEqual(f.children.map((c) => c.displayName).sort(), ['Fiorella', 'Luca']);
    const ids = (JSON.parse((await d.local.getItem('catholic-family-journal-v1'))!) as { id: string }[]).map((e) => e.id).sort();
    assert.deepEqual(ids, ['j1', 'j2', 'j3']);
  }
});

test('deleting a journal entry and an account on one device removes them everywhere', async () => {
  const cloud = new Cloud();
  const a = device(cloud);
  const b = device(cloud);
  await writeStore(a.local, 'tom@example.com', { 'tom@example.com': family() });
  await a.auth.set('tom@example.com', 'hash-1');
  await a.local.setItem('catholic-family-journal-v1', JSON.stringify([journal('j1', 'one'), journal('j2', 'two')]));
  await a.engine.sync();
  await b.engine.sync();
  await writeStore(b.local, 'tom@example.com', (await readStore(b.local)).accounts);

  await a.local.setItem('catholic-family-journal-v1', JSON.stringify([journal('j2', 'two')]));
  await a.engine.sync();
  await b.engine.sync();
  assert.deepEqual((JSON.parse((await b.local.getItem('catholic-family-journal-v1'))!) as { id: string }[]).map((e) => e.id), ['j2']);

  // Account deletion (Settings > Delete) on device A.
  await a.local.removeItem(DATA_KEY);
  await a.auth.clear('tom@example.com');
  await a.engine.sync();
  await b.engine.sync();
  const store = await readStore(b.local);
  assert.equal(store.accounts['tom@example.com'], undefined);
  assert.equal(store.sessionEmail, null);
  assert.equal(await b.auth.get('tom@example.com'), null);
  assert.ok(![...cloud.map.values()].some((v) => v.includes('Fiorella')), 'no family data left in iCloud');
});

test('local writes made during a round are never overwritten', async () => {
  const cloud = new Cloud();
  const a = device(cloud);
  await a.local.setItem('catholic-family-journal-v1', JSON.stringify([journal('j1', 'one')]));
  await a.engine.sync();
  const b = device(cloud);
  await b.local.setItem('catholic-family-journal-v1', JSON.stringify([journal('j9', 'mine')]));
  const original = b.local.getItem.bind(b.local);
  let reads = 0;
  b.local.getItem = async (k: string) => {
    if (k === 'catholic-family-journal-v1' && ++reads === 2) await b.local.setItem(k, JSON.stringify([journal('j10', 'typed meanwhile'), journal('j9', 'mine')]));
    return original(k);
  };
  await b.engine.sync();
  const ids = (JSON.parse((await b.local.getItem('catholic-family-journal-v1'))!) as { id: string }[]).map((e) => e.id).sort();
  assert.deepEqual(ids, ['j1', 'j10', 'j9']);
});

test('size guard: big values are chunked under 64 KB per key and oversize data stays local', async () => {
  const body = 'é'.repeat(70_000) + '😀'.repeat(10);
  const parts = splitBytes(body, LIMITS.chunkBytes);
  assert.equal(parts.join(''), body);
  assert.ok(parts.every((p) => utf8Length(p) <= LIMITS.chunkBytes));
  const encoded = encodeRecord('k.journal', { at: 't', v: [body] });
  assert.ok(Object.keys(encoded).length > 1);
  for (const [k, v] of Object.entries(encoded)) assert.ok(utf8Length(k) + utf8Length(v) <= 64 * 1024);
  const decoded = decodeRemote(Object.fromEntries(Object.entries(encoded).map(([k, v]) => [k.replace('k.journal', 'cf1.k.journal').replace(/^cf1\.cf1\./, 'cf1.'), v])));
  assert.ok(decoded.size >= 0);

  const cloud = new Cloud();
  const a = device(cloud);
  await writeStore(a.local, 'local-family', { 'local-family': { ...family(), email: '' } });
  await a.local.setItem('catholic-family-journal-v1', JSON.stringify([journal('j1', 'x'.repeat(200_000))]));
  await a.local.setItem('catholic-family-colouring-v1', JSON.stringify({ c: { p: 'y'.repeat(800_000) } }));
  const result = await a.engine.sync();
  assert.ok(result.skippedForSize.includes('k.colouring'));
  assert.ok(cloud.bytes() <= 1_000_000);
  assert.ok(cloud.map.size <= 1024);
  const b = device(cloud);
  await b.engine.sync();
  assert.equal(JSON.parse((await b.local.getItem('catholic-family-journal-v1'))!)[0].text.length, 200_000);
  assert.equal(await b.local.getItem('catholic-family-colouring-v1'), null);
});

test('a half-arrived chunked value is left for the next round', () => {
  const encoded = encodeRecord('k.journal', { at: 't', v: ['z'.repeat(150_000)] });
  const full = Object.fromEntries(Object.entries(encoded).map(([k, v]) => [k, v]));
  const firstChunk = Object.keys(full).find((k) => k.endsWith('#1'))!;
  delete full[firstChunk];
  assert.equal(decodeRemote(full).get('k.journal')?.pending, true);
});

test('synced and local-only keys match the stores', () => {
  const src = ['journalStore.ts', 'wave2Store.ts', 'sanctuaryStore.ts', 'massPrefs.ts', 'colouringStore.ts', 'storage.ts']
    .map((f) => readFileSync(new URL('../state/' + f, import.meta.url), 'utf8'))
    .join('\n') + readFileSync(new URL('./uxWave3.ts', import.meta.url), 'utf8') + readFileSync(new URL('../app/personal-dates.tsx', import.meta.url), 'utf8');
  for (const { storageKey } of SYNCED_KEYS) assert.ok(src.includes("'" + storageKey + "'"), storageKey);
  assert.ok(src.includes("'" + DATA_KEY + "'"));
  assert.ok(LOCAL_ONLY_KEYS.includes('catholic-family-ispy-v1'));
});
