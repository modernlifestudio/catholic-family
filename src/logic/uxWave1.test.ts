import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { PAGES } from '../colouring/pages';
import { QUIET_PAGE_COUNT, gameLineup } from './lineup';
import type { FamilyData } from './family';
import { taskKey } from './family';
import { lightColors as light, darkColors as dark, tiles, liturgical } from '../theme/tokens';
import {
  addJournalEntry,
  addTaskOnce,
  calendarNote,
  calendarRegionFor,
  deleteJournalEntry,
  editJournalEntry,
  isYoungBand,
  journalFor,
  placedInOrder,
  recordDate,
  tapToPlace,
} from './uxWave1';

const root = path.resolve(__dirname, '../..');
const read = (rel: string) => fs.readFileSync(path.join(root, rel), 'utf8');
function walk(dir: string): string[] {
  return fs.readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(dir + '/' + e.name) : /\.tsx?$/.test(e.name) && !e.name.includes('.test.') ? [dir + '/' + e.name] : [],
  );
}

test('Wave 1: "We did this" records against the real day and never un-marks', () => {
  assert.equal(recordDate(null, '2026-12-12'), '2026-12-12');
  assert.equal(recordDate(undefined, '2026-12-12'), '2026-12-12');
  assert.equal(recordDate('2026-12-25', '2026-12-12'), '2026-12-25');
  const family = { tasks: {} } as unknown as FamilyData;
  const once = addTaskOnce(family, 'c1', '2026-12-12', 'virtue');
  const twice = addTaskOnce(once, 'c1', '2026-12-12', 'virtue');
  assert.deepEqual(twice.tasks[taskKey('c1', '2026-12-12')], ['virtue']);
  const ctx = read('src/state/FamilyContext.tsx');
  assert.match(ctx, /recordTask/);
  assert.match(ctx, /recordDate\([^)]*previewDate, localIso\(\)\)/);
  for (const f of ['src/app/virtue/[id].tsx', 'src/app/discussion/[id].tsx', 'src/app/gospel/[id].tsx']) {
    if (fs.existsSync(path.join(root, f))) assert.match(read(f), /recordTask\(/, f);
  }
});

test('Wave 1: the teen journal is saved on the device, and can be edited and deleted', () => {
  let list = addJournalEntry([], { id: 'a', childId: 'c1', date: '2026-12-12', prompt: 'p', text: '  Thank you  ' }, 't1');
  list = addJournalEntry(list, { id: 'b', childId: 'c2', date: '2026-12-12', prompt: 'p', text: 'Other' }, 't1');
  assert.equal(addJournalEntry(list, { id: 'x', childId: 'c1', date: '2026-12-12', prompt: 'p', text: '   ' }, 't1').length, 2);
  assert.equal(journalFor(list, 'c1').length, 1);
  assert.equal(journalFor(list, 'c1')[0].text, 'Thank you');
  list = editJournalEntry(list, 'a', 'Thank you for today', 't2');
  assert.equal(list.find((e) => e.id === 'a')?.text, 'Thank you for today');
  list = deleteJournalEntry(list, 'a');
  assert.equal(journalFor(list, 'c1').length, 0);
  const store = read('src/state/journalStore.ts');
  assert.match(store, /AsyncStorage/);
  assert.match(read('src/app/game/[kind].tsx'), /useJournal\(\)/);
});

test('Wave 1: the colouring count is dynamic', () => {
  assert.equal(QUIET_PAGE_COUNT, PAGES.length);
  for (const f of walk('src/logic').concat(walk('src/app'))) assert.doesNotMatch(read(f), /\b42 pages\b/, f);
  assert.ok(gameLineup('5-7').some((g) => g.kind === 'colouring' && g.subtitle.includes(String(PAGES.length))));
});

test('Wave 1: the calendar note follows the family country', () => {
  assert.equal(calendarRegionFor('United Kingdom'), 'england');
  assert.match(calendarNote('United Kingdom'), /England and Wales/);
  assert.doesNotMatch(calendarNote('United Kingdom'), /USCCB/);
  assert.doesNotMatch(read('src/app/calendar.tsx'), /USCCB/);
});

test('Wave 1: Story order for little ones is tap-to-place', () => {
  assert.equal(isYoungBand('2-4'), true);
  assert.equal(isYoungBand('5-7'), true);
  assert.equal(isYoungBand('8-11'), false);
  let picked: string[] = [];
  picked = tapToPlace(picked, 'a');
  picked = tapToPlace(picked, 'b');
  assert.deepEqual(picked, ['a', 'b']);
  assert.deepEqual(tapToPlace(picked, 'b'), ['a']);
  assert.equal(placedInOrder(['a', 'b'], ['a', 'b']), true);
  assert.equal(placedInOrder(['b', 'a'], ['a', 'b']), false);
  assert.match(read('src/app/game/[kind].tsx'), /title="Story order"/);
});

test('Wave 1: no AI, model or API-key wording anywhere a family can see', () => {
  const files = walk('src/app').concat(walk('src/components'), walk('src/features'));
  for (const f of files) {
    const visible = read(f)
      .split('\n')
      .filter((line) => !/^\s*(\/\/|\*|\/\*|import )/.test(line))
      .join('\n');
    assert.doesNotMatch(visible, /API key|\bAI\b|artificial intelligence|language model|chatbot/i, f);
  }
  assert.doesNotMatch(read('src/app/assistant.tsx'), /Banner/);
});

test('Wave 1: preview tools are developer-only and reminders are not promised', () => {
  const settings = read('src/app/settings.tsx');
  assert.match(settings, /__DEV__ \? \(/);
  assert.ok(settings.indexOf('__DEV__') < settings.indexOf("t('settings_preview')"));
  assert.doesNotMatch(settings, /'\/notifications'/);
  assert.doesNotMatch(read('src/app/onboarding.tsx'), /ob_reminder|setReminder/);
  assert.match(read('src/app/notifications.tsx'), /does not send notifications/);
  assert.doesNotMatch(read('src/app/gifts.tsx'), /●/);
});

function lum(hex: string): number {
  const v = hex.replace('#', '');
  const c = [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function contrast(a: string, b: string): number {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}

test('Wave 1: tiles, chips and answer states meet 4.5:1 contrast in light and dark', () => {
  for (const [name, hex] of Object.entries({ ...tiles, ...liturgical })) assert.ok(contrast(hex, '#FFFFFF') >= 4.5, name + ' ' + contrast(hex, '#FFFFFF').toFixed(2));
  for (const p of [light, dark]) {
    assert.ok(contrast(p.chipInk, p.chipBg) >= 4.5, 'chip');
    assert.ok(contrast(p.selectedInk, p.selectedBg) >= 4.5, 'selected');
    assert.ok(contrast(p.successInk, p.successSoft) >= 4.5, 'success');
    assert.ok(contrast(p.tryAgainInk, p.tryAgainSoft) >= 4.5, 'try again');
    assert.ok(contrast(p.muted, p.bg) >= 4.5, 'muted text');
    assert.ok(contrast(p.ink, p.surface) >= 4.5, 'ink on surface');
  }
});

test('Wave 1: type has a 12pt floor, Dynamic Type caps and real font faces', () => {
  const ui = read('src/components/ui.tsx');
  assert.match(ui, /Math\.max\(12, rest\.fontSize\)/);
  assert.match(ui, /maxFontSizeMultiplier/);
  const layout = read('src/app/_layout.tsx');
  for (const face of ['SourceSans3_600SemiBold', 'SourceSans3_700Bold', 'SourceSans3_400Regular_Italic', 'LibreBaskerville_700Bold']) assert.ok(layout.includes(face), face);
  assert.doesNotMatch(layout, /GreatVibes/);
  assert.match(read('src/app/(tabs)/_layout.tsx'), /fontSize: 12/);
});
