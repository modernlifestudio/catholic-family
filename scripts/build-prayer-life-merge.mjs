/**
 * Merges the Catholic Prayer Life library into Catholic Family (Wave 1).
 * Input: content/vendor/prayer-life (a committed copy of the Prayer Life data; the Prayer Life
 * repository itself is never a build dependency). Re-vendor with --vendor <path-to-prayer-life>.
 * Output: lazy-loaded shards under src/generated/prayer-library, src/generated/romcal,
 * src/generated/devotions.json, and the hash-checked voice clips under assets/voice.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const vendor = path.join(root, 'content', 'vendor', 'prayer-life');
const VOICE_CLIP_LIMIT = 400;
const SHARD_SIZE = 60;

const args = process.argv.slice(2);
const vIdx = args.indexOf('--vendor');
if (vIdx >= 0) {
  const src = args[vIdx + 1];
  fs.mkdirSync(path.join(vendor, 'voice'), { recursive: true });
  for (const f of ['book_prayers.json', 'liturgical_calendar.json', 'devotions.json']) {
    fs.copyFileSync(path.join(src, 'assets', 'data', f), path.join(vendor, f));
  }
  // Keep only clip ids, text hashes and durations from the manifest.
  const full = JSON.parse(fs.readFileSync(path.join(src, 'assets', 'audio', 'voice', 'manifest.json'), 'utf8'));
  fs.writeFileSync(path.join(vendor, 'voice-manifest.json'), JSON.stringify({ hash: 'fnv1a32-utf16', clips: full.clips }));
  // Clips are staged here only for selection; they are not committed (see .gitignore).
  const clipDir = path.join(vendor, 'voice');
  for (const f of fs.readdirSync(path.join(src, 'assets', 'audio', 'voice', 'en'))) {
    fs.copyFileSync(path.join(src, 'assets', 'audio', 'voice', 'en', f), path.join(clipDir, f));
  }
}

const read = (f) => JSON.parse(fs.readFileSync(path.join(vendor, f), 'utf8'));
const write = (rel, data) => {
  const file = path.join(root, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, typeof data === 'string' ? data : JSON.stringify(data));
};

export function fnv1a32(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

function niceTitle(s) {
  const t = s.trim();
  if (t !== t.toUpperCase()) return t;
  const lower = t.toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

const BANDS = ['2-4', '5-7', '8-11', '12-14', '15-18'];
const from = (band) => BANDS.slice(BANDS.indexOf(band));
function agesFor(chapter, words) {
  const c = chapter.toLowerCase();
  if (c.startsWith('essential')) return words <= 60 ? from('2-4') : from('5-7');
  if (/protection|gratitude|family|hope and joy/.test(c)) return words <= 40 ? from('2-4') : words <= 90 ? from('5-7') : from('8-11');
  if (/seasonal/.test(c)) return words <= 90 ? from('5-7') : from('8-11');
  if (/faith and spiritual|christian life|forgiveness|guidance|strength/.test(c)) return words <= 50 ? from('5-7') : from('8-11');
  if (/work/.test(c)) return from('12-14');
  return words <= 60 ? from('8-11') : from('12-14');
}

// ---- Prayers ----
const book = read('book_prayers.json');
const prayers = book.prayers;
const chapters = [];
const chapterIndex = new Map();
for (const p of prayers) {
  if (!chapterIndex.has(p.chapter)) {
    chapterIndex.set(p.chapter, chapters.length);
    chapters.push({ id: 'ch' + String(chapters.length + 1).padStart(2, '0'), title: niceTitle(p.chapter), count: 0 });
  }
  chapters[chapterIndex.get(p.chapter)].count += 1;
}
const firstOfChapter = new Set();
const seenChapter = new Set();
for (const p of prayers) {
  if (!seenChapter.has(p.chapter)) {
    seenChapter.add(p.chapter);
    firstOfChapter.add(p.id);
  }
}

// Voice: only clips whose hash matches the exact text that ships.
const manifest = read('voice-manifest.json');
const byId = new Map(prayers.map((p) => [p.id, p]));
const assetDir = path.join(root, 'assets', 'voice');
// Selection pool: the staged full set when re-vendoring, otherwise the committed subset.
const clipPool = fs.existsSync(path.join(vendor, 'voice')) ? path.join(vendor, 'voice') : assetDir;
const valid = manifest.clips.filter((c) => fs.existsSync(path.join(clipPool, c.id + '.m4a'))).filter((c) => byId.has(c.id) && fnv1a32(byId.get(c.id).text) === c.h);
const sized = valid.map((c) => ({ ...c, bytes: fs.statSync(path.join(clipPool, c.id + '.m4a')).size }));
const essential = sized.filter((c) => byId.get(c.id).chapter.toLowerCase().startsWith('essential'));
const rest = sized.filter((c) => !essential.includes(c)).sort((a, b) => a.bytes - b.bytes || a.id.localeCompare(b.id));
const chosen = [...essential, ...rest].slice(0, VOICE_CLIP_LIMIT).sort((a, b) => a.id.localeCompare(b.id));
const voiced = new Set(chosen.map((c) => c.id));

const meta = {
  source: { title: book.source.title, author: book.source.author, publisher: book.source.publisher },
  chapters,
  shardSize: SHARD_SIZE,
  prayers: prayers.map((p, i) => {
    const words = p.text.split(/\s+/).filter(Boolean).length;
    return {
      id: p.id,
      t: p.title,
      c: chapterIndex.get(p.chapter),
      s: p.section,
      w: words,
      a: agesFor(p.chapter, words),
      f: p.chapter.toLowerCase().startsWith('essential') || firstOfChapter.has(p.id) ? 1 : 0,
      v: voiced.has(p.id) ? 1 : 0,
      k: Math.floor(i / SHARD_SIZE),
    };
  }),
};
const outDir = 'src/generated/prayer-library';
fs.rmSync(path.join(root, outDir), { recursive: true, force: true });
write(outDir + '/meta.json', meta);
const shardCount = Math.ceil(prayers.length / SHARD_SIZE);
for (let k = 0; k < shardCount; k += 1) {
  const shard = {};
  for (const p of prayers.slice(k * SHARD_SIZE, (k + 1) * SHARD_SIZE)) {
    shard[p.id] = {
      text: p.text,
      rubric: p.rubric ?? null,
      about: p.about ?? null,
      lang: p.content_language,
      replaced: p.replacement ? { kind: p.replacement.kind, source: p.replacement.source ?? null } : null,
    };
  }
  write(outDir + '/text-' + k + '.json', shard);
}
const cases = Array.from({ length: shardCount }, (_, k) => '    case ' + k + ':\n      return require(\'./text-' + k + '.json\');').join('\n');
write(
  outDir + '/shards.ts',
  '// Generated by scripts/build-prayer-life-merge.mjs. Do not edit.\n/* eslint-disable @typescript-eslint/no-require-imports */\nexport const SHARD_COUNT = ' + shardCount + ';\n\nexport function requireShard(index: number): unknown {\n  switch (index) {\n' + cases + '\n    default:\n      return null;\n  }\n}\n',
);

// Clips
if (clipPool !== assetDir) {
  fs.rmSync(assetDir, { recursive: true, force: true });
  fs.mkdirSync(assetDir, { recursive: true });
  for (const c of chosen) fs.copyFileSync(path.join(clipPool, c.id + '.m4a'), path.join(assetDir, c.id + '.m4a'));
}
write('src/generated/voice/hashes.json', Object.fromEntries(chosen.map((c) => [c.id, c.h])));
const clipCases = chosen.map((c) => "    case '" + c.id + "':\n      return require('../../../assets/voice/" + c.id + ".m4a');").join('\n');
write(
  'src/generated/voice/clips.ts',
  '// Generated by scripts/build-prayer-life-merge.mjs. Do not edit.\n/* eslint-disable @typescript-eslint/no-require-imports */\nexport function requireClip(id: string): number | null {\n  switch (id) {\n' + clipCases + '\n    default:\n      return null;\n  }\n}\n',
);

// ---- Calendar (romcal, MIT) ----
const cal = read('liturgical_calendar.json');
const calDir = 'src/generated/romcal';
fs.rmSync(path.join(root, calDir), { recursive: true, force: true });
write(calDir + '/meta.json', { source: cal.source, years: cal.years, ids: cal.ids, names: cal.names.en, regions: Object.keys(cal.calendars), note: cal.note });
for (const [region, days] of Object.entries(cal.calendars)) write(calDir + '/' + region + '.json', days);
const regionCases = Object.keys(cal.calendars).map((r) => "    case '" + r + "':\n      return require('./" + r + ".json');").join('\n');
write(
  calDir + '/regions.ts',
  '// Generated by scripts/build-prayer-life-merge.mjs. Do not edit.\n/* eslint-disable @typescript-eslint/no-require-imports */\nexport const REGIONS = ' + JSON.stringify(Object.keys(cal.calendars)) + ' as const;\n\nexport function requireRegion(region: string): unknown {\n  switch (region) {\n' + regionCases + '\n    default:\n      return null;\n  }\n}\n',
);

// ---- Devotions: litanies, Stations, 7 novenas, 9 saints ----
write('src/generated/devotions.json', read('devotions.json'));

const shaOk = prayers.filter((p) => p.text_sha256 && crypto.createHash('sha256').update(p.text).digest('hex') === p.text_sha256).length;
console.log(JSON.stringify({ prayers: prayers.length, chapters: chapters.length, shards: shardCount, clipsValid: valid.length, clipsShipped: chosen.length, clipBytes: chosen.reduce((s, c) => s + c.bytes, 0), sha256Matches: shaOk, withSha: prayers.filter((p) => p.text_sha256).length }));
