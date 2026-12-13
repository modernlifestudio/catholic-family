import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { AGE_BANDS } from '../content/types';
import { bibleStories, saints, quizzes } from '../content/catalog';
import { kidSpaceTiles, massLine } from './kidPicker';
import { gameLineup } from './lineup';

const root = new URL('../../', import.meta.url);
const BAD = /\bNaN\b|\bundefined\b|\bnull\b|Infinity|\[object /;

test('Build 21: no band shows NaN, undefined or null in any kid tile, lineup or Mass line', () => {
  for (const band of AGE_BANDS) {
    for (const season of [true, false]) {
      const t = kidSpaceTiles(band, season);
      for (const tile of [...t.main, ...t.more]) assert.doesNotMatch(JSON.stringify(tile), BAD, band + ' ' + tile.id);
    }
    assert.doesNotMatch(massLine(band), BAD);
    assert.doesNotMatch(JSON.stringify(gameLineup(band)), BAD);
  }
});

test('Build 21: story, saint and quiz text has no NaN or undefined for any age, and story weeks are real numbers', () => {
  for (const s of bibleStories) {
    assert.doesNotMatch(JSON.stringify([s.title, s.theme ?? '', s.ageGroup]), BAD, s.id);
    assert.ok(s.weekNumber === null || Number.isFinite(s.weekNumber), s.id + ' weekNumber');
  }
  for (const s of saints) assert.doesNotMatch(JSON.stringify([s.id, s.name]), BAD, s.id);
  for (const q of quizzes) assert.doesNotMatch(JSON.stringify(q, (_k, v) => (v === null ? '' : v)), BAD, q.id);
});

test('Build 21: the QA walk matches NaN as a whole word only (Covenant and Manna are not "nan")', () => {
  const walk = readFileSync(new URL('scripts/qa-v21.py', root), 'utf8');
  assert.match(walk, /\\bNaN\\b/);
  assert.doesNotMatch(walk, /re\.compile\([^\n]*,\s*re\.I\)/);
  for (const word of ['Covenant', 'Manna', 'Ananias']) assert.doesNotMatch(word, /\bNaN\b/);
});

test('Build 21: Rosary decade buttons are at least 44 points wide on a 375 phone', () => {
  const rosary = readFileSync(new URL('src/app/rosary.tsx', root), 'utf8');
  assert.match(rosary, /minWidth: 48/);
  assert.match(rosary, /<Chip block testID=\{'rosary-decade-'/);
  // 5 buttons + 4 gaps of 8 inside 375 - 2*16 padding still leaves >= 44 each
  assert.ok((375 - 32 - 4 * 8) / 5 >= 44);
});
