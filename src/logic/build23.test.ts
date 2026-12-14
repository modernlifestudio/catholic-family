import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = (p: string) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('Build 23: kid pages carry no child or age menu; each child has their own space', () => {
  for (const f of ['app/kid-space.tsx', 'app/kids.tsx', 'app/(tabs)/games.tsx', 'app/library/[kind].tsx', 'app/kids-prayers.tsx']) {
    assert.doesNotMatch(src(f), /<AgeBar|<ShowingFor|<ParentAgeMenu|kid-change-age|kid-browse-age/, f);
  }
  assert.match(src('app/kid-space.tsx'), /setActiveChild\(/, 'a parent age choice does not follow the child into their space');
});

test('Build 23: parents get the age-bracket menu at the top of their screens', () => {
  for (const f of ['app/parents.tsx', 'app/plan.tsx', 'app/(tabs)/mass.tsx', 'app/(tabs)/prayers.tsx', 'app/sunday-prep.tsx', 'app/discussion/[id].tsx']) {
    assert.match(src(f), /<ParentAgeMenu/, f);
  }
  const bar = src('components/AgeBar.tsx');
  assert.match(bar, /export function ParentAgeMenu/);
  assert.doesNotMatch(bar.slice(bar.indexOf('export function ParentAgeMenu')), /displayName/, 'just the age brackets, no names');
});

test('Build 23: parental controls open without a linked account', () => {
  const pc = src('app/parental-controls.tsx');
  assert.doesNotMatch(pc, /if \(!family \|\| !email\) return null/);
  assert.match(pc, /email \?\? 'this-device'/);
  assert.match(src('features/ParentGate.tsx'), /email \?\? 'this-device'/);
  assert.doesNotMatch(pc, /or pack/);
});

test('Build 23: build number', () => {
  const app = JSON.parse(readFileSync(new URL('../../app.json', import.meta.url), 'utf8'));
  assert.equal(app.expo.ios.buildNumber, '23');
});
