import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fnv1a32 } from '../audio/hash';
import { adventStart, easter, holyDaysIn, seasonOn, sundayCycle, type CalMeta, type DayData } from '../calendar/litCal';
import { nextOccurrence, validDate } from '../calendar/personalDates';
import { AGE_BANDS } from '../content/types';
import { GIRM_VERIFIED, massSteps, type MassDay } from '../mass/outline';

const root = path.resolve(import.meta.dirname, '..', '..');
const json = <T>(rel: string): T => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8')) as T;
type Meta = { chapters: { title: string }[]; prayers: { id: string; t: string; c: number; w: number; a: string[]; f: number; v: number; k: number }[] };
const meta = json<Meta>('src/generated/prayer-library/meta.json');
const shards: Record<string, { text: string; replaced: { kind: string } | null }> = {};
for (const f of fs.readdirSync(path.join(root, 'src/generated/prayer-library')).filter((n) => n.startsWith('text-'))) Object.assign(shards, json(path.join('src/generated/prayer-library', f)));

test('prayer book: 729 prayers in 16 chapters, every text loads', () => {
  assert.equal(meta.prayers.length, 729);
  assert.equal(meta.chapters.length, 16);
  assert.equal(new Set(meta.prayers.map((p) => p.id)).size, 729);
  for (const p of meta.prayers) assert.ok(shards[p.id]?.text.trim().length > 0, p.id);
});

test('prayer book: replacement texts ship, never the replaced originals', () => {
  const book = json<{ prayers: { id: string; text: string; replacement?: { kind: string } }[] }>('content/vendor/prayer-life/book_prayers.json');
  const replaced = book.prayers.filter((p) => p.replacement);
  assert.equal(replaced.length, 218);
  for (const p of replaced) {
    assert.equal(shards[p.id].text, p.text, p.id);
    assert.equal(shards[p.id].replaced?.kind, p.replacement?.kind);
  }
});

test('prayer book: age tags and free tier', () => {
  for (const p of meta.prayers) {
    assert.ok(p.a.length > 0 && p.a.every((b) => (AGE_BANDS as readonly string[]).includes(b)), p.id);
    if (p.a.includes('2-4')) assert.ok(p.w <= 60, p.id + ' is too long for ages 2-4');
    assert.ok(p.a.includes('15-18'), p.id + ' older teens see the whole book');
  }
  for (let c = 0; c < 16; c += 1) assert.ok(meta.prayers.some((p) => p.c === c && p.f === 1), 'chapter ' + c + ' has a free prayer');
  assert.ok(meta.prayers.filter((p) => p.a.includes('2-4')).length >= 20);
});

test('voice clips: 400 bundled, each hash-matched to its text, about 20 MB', () => {
  const hashes = json<Record<string, string>>('src/generated/voice/hashes.json');
  const files = fs.readdirSync(path.join(root, 'assets/voice')).filter((f) => f.endsWith('.m4a'));
  assert.equal(files.length, 400);
  let bytes = 0;
  for (const f of files) {
    const id = f.replace('.m4a', '');
    assert.equal(hashes[id], fnv1a32(shards[id].text), id);
    bytes += fs.statSync(path.join(root, 'assets/voice', f)).size;
  }
  assert.ok(bytes < 22 * 1024 * 1024, 'voice clips ' + bytes);
  assert.equal(meta.prayers.filter((p) => p.v === 1).length, 400);
  const clips = fs.readFileSync(path.join(root, 'src/generated/voice/clips.ts'), 'utf8');
  assert.equal((clips.match(/require\(/g) ?? []).length, 400);
});

const calMeta = json<CalMeta>('src/generated/romcal/meta.json');
const general = json<DayData>('src/generated/romcal/general.json');

test('calendar: every day of 2026–2032 and the right cycles and seasons', () => {
  assert.deepEqual(calMeta.years, [2026, 2027, 2028, 2029, 2030, 2031, 2032]);
  for (const year of calMeta.years) {
    const days = Object.keys(general).filter((d) => d.startsWith(String(year))).length;
    assert.equal(days, year % 4 === 0 ? 366 : 365, String(year));
    assert.equal(holyDaysIn(year, calMeta, general).length >= 9, true, String(year));
  }
  assert.equal(easter(2026), '2026-04-05');
  assert.equal(easter(2027), '2027-03-28');
  assert.equal(adventStart(2026), '2026-11-29');
  assert.equal(sundayCycle('2026-06-07'), 'A');
  assert.equal(sundayCycle('2026-11-29'), 'B');
  assert.equal(sundayCycle('2027-12-05'), 'C');
  assert.equal(sundayCycle('2028-12-03'), 'A');
  assert.equal(seasonOn('2026-12-13'), 'advent');
  assert.equal(seasonOn('2026-12-28'), 'christmas');
  assert.equal(seasonOn('2027-03-01'), 'lent');
  assert.equal(seasonOn('2027-03-26'), 'triduum');
  assert.equal(seasonOn('2027-04-20'), 'easter');
  assert.equal(seasonOn('2027-07-11'), 'ordinary');
  assert.equal(general['2026-12-25']?.[0]?.[1], 'S');
});

test('personal dates and devotions', () => {
  assert.equal(validDate(2, 30), false);
  assert.equal(nextOccurrence({ id: 'x', kind: 'baptism', title: 'x', month: 2, day: 29, remind: false }, '2027-01-01'), '2027-02-28');
  const devotions = json<{ devotions: { id: string }[] }>('src/generated/devotions.json').devotions;
  assert.equal(devotions.filter((d) => d.id.includes('novena')).length, 7);
  assert.equal(devotions.filter((d) => d.id.startsWith('saint-')).length, 9);
});

test('Mass Follower: rubrics by day and a distinct text for every band', () => {
  const ordinarySunday: MassDay = { sunday: true, rank: 'sunday', season: 'ordinary' };
  const adventSunday: MassDay = { sunday: true, rank: 'sunday', season: 'advent' };
  const lentSunday: MassDay = { sunday: true, rank: 'sunday', season: 'lent' };
  const weekday: MassDay = { sunday: false, rank: 'weekday', season: 'ordinary' };
  const ids = (d: MassDay) => massSteps(d, '8-11').map((s) => s.id);
  assert.ok(ids(ordinarySunday).includes('gloria') && ids(ordinarySunday).includes('creed'));
  assert.ok(!ids(adventSunday).includes('gloria') && ids(adventSunday).includes('creed'));
  assert.ok(!ids(weekday).includes('creed') && !ids(weekday).includes('second-reading') && !ids(weekday).includes('gloria'));
  assert.ok(ids({ sunday: false, rank: 'solemnity', season: 'christmas' }).includes('creed'));
  assert.ok(massSteps(lentSunday, '5-7').find((s) => s.id === 'acclamation')?.title.includes('no Alleluia'));
  for (const step of massSteps(ordinarySunday, '15-18')) if (step.girm) assert.ok((GIRM_VERIFIED as readonly number[]).includes(step.girm));
  for (let i = 0; i < massSteps(ordinarySunday, '2-4').length; i += 1) {
    const texts = AGE_BANDS.map((band) => massSteps(ordinarySunday, band)[i].text);
    assert.equal(new Set(texts).size, 5, 'step ' + i);
  }
});

test('Mass Follower is quiet: no sound, speech or vibration in Mass code', () => {
  const files = [...fs.readdirSync(path.join(root, 'src/mass')).map((f) => 'src/mass/' + f), 'src/app/mass-follow.tsx'];
  for (const f of files) assert.doesNotMatch(fs.readFileSync(path.join(root, f), 'utf8'), /expo-audio|expo-speech|expo-haptics|audio\/voice/, f);
});

test('quizzes: direct questions, no banned templates, schema v2', () => {
  const quizzes = json<{ id: string; schemaVersion?: number; questions: { prompt: string; choices: string[]; answerIndex: number }[] }[]>('src/generated/quizzes.json');
  const banned = /Exam question on|A classmate (says|calls)|Study note on|You are challenged on|Worksheet on|Choose the answer you could show|Do not copy the verse|The verse stays in the Bible/;
  for (const quiz of quizzes) {
    assert.equal(quiz.schemaVersion, 2, quiz.id);
    const seen = new Set<string>();
    for (const q of quiz.questions) {
      assert.doesNotMatch(q.prompt, banned, quiz.id);
      if (q.pairs?.length || q.order?.length) assert.equal(q.choices.length, 0, quiz.id);
      else assert.ok(q.answerIndex >= 0 && q.answerIndex < q.choices.length, quiz.id);
      assert.ok(!seen.has(q.prompt.toLowerCase()), quiz.id + ' repeats ' + q.prompt);
      seen.add(q.prompt.toLowerCase());
    }
  }
});

test('no wording about automated or synthetic content anywhere the app ships', () => {
  const caseSensitive = /\bAI\b|\bTTS\b|\bLLM\b/;
  const anyCase = /artificial intelligence|language model|chatbot|text-to-speech|kokoro|synthetic voice|machine learning|generated voice|onnx/i;
  const files: string[] = ['app.json'];
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
      const rel = dir + '/' + entry.name;
      if (entry.isDirectory()) walk(rel);
      else if (/\.(tsx?|json)$/.test(entry.name) && !entry.name.endsWith('.test.ts')) files.push(rel);
    }
  };
  walk('src');
  walk('content/vendor');
  for (const f of files) {
    const text = fs.readFileSync(path.join(root, f), 'utf8');
    assert.doesNotMatch(text, caseSensitive, f);
    assert.doesNotMatch(text, anyCase, f);
  }
});
