import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { AGE_BANDS } from '../content/types';
import { decideScope, ITEM_ROUTES, previewNeedsParent, ROUTE_RULES, ruleFor, switchNeedsParent } from './ageScope';

const root = path.resolve(import.meta.dirname, '..', '..');
const read = (rel: string) => fs.readFileSync(path.join(root, rel), 'utf8');
const quizzes = JSON.parse(read('src/generated/quizzes.json')) as { id: string; ageGroup: string }[];

for (const band of AGE_BANDS) {
  test('age lock: band ' + band + ' route rules', () => {
    for (const [route, rule] of Object.entries(ROUTE_RULES)) {
      const closed = decideScope({ rule, item: null, band, access: 'age-matched', parentOpen: false });
      if (rule.kind === 'parent') assert.equal(closed, 'parent-only', route);
      else assert.equal(closed, rule.bands.includes(band) ? 'allow' : 'out-of-band', route + ' ' + band);
      assert.equal(decideScope({ rule, item: null, band, access: 'age-matched', parentOpen: true }), 'allow');
      if (rule.kind === 'parent') assert.equal(decideScope({ rule, item: null, band, access: 'all-ages', parentOpen: false }), 'parent-only');
    }
    const teen = band === '12-14' || band === '15-18';
    assert.equal(decideScope({ rule: ruleFor('/compass'), item: null, band, access: 'age-matched', parentOpen: false }), teen ? 'allow' : 'out-of-band');
    assert.equal(decideScope({ rule: ruleFor('/sparring'), item: null, band, access: 'age-matched', parentOpen: false }), teen ? 'allow' : 'out-of-band');
    assert.equal(decideScope({ rule: ruleFor('/decoder'), item: null, band, access: 'age-matched', parentOpen: false }), band === '2-4' ? 'out-of-band' : 'allow');
  });

  test('age lock: band ' + band + ' quiz detail routes over the real catalog', () => {
    let own = 0;
    for (const quiz of quizzes) {
      const decision = decideScope({ rule: null, item: { ageGroup: quiz.ageGroup }, band, access: 'age-matched', parentOpen: false });
      if (quiz.ageGroup === band) own += 1;
      assert.equal(decision, quiz.ageGroup === band || quiz.ageGroup === 'shared' || quiz.ageGroup === 'master' ? 'allow' : 'out-of-band', quiz.id);
      assert.equal(decideScope({ rule: null, item: { ageGroup: quiz.ageGroup }, band, access: 'all-ages', parentOpen: false }), 'allow');
    }
    assert.ok(own >= 100, 'band ' + band + ' has its own quizzes');
  });

  test('age lock: band ' + band + ' previews and switches need the gate', () => {
    for (const other of AGE_BANDS) assert.equal(previewNeedsParent(band, other), other !== band);
  });
}

test('switching child or Everyone needs the Parent Gate', () => {
  assert.equal(switchNeedsParent('child-a', 'child-b'), true);
  assert.equal(switchNeedsParent('child-a', 'all'), true);
  assert.equal(switchNeedsParent('child-a', 'child-a'), false);
});

test('screens are wired to the age lock', () => {
  for (const file of ['src/app/(tabs)/games.tsx', 'src/app/parent.tsx']) {
    const src = read(file);
    assert.ok(!src.includes('updateChild'), file + ' must not change the saved age group');
  }
  // Build 23: kid screens carry no child or age menu (each child has their own space); parents get the age menu.
  assert.ok(!read('src/app/(tabs)/games.tsx').includes('<ShowingFor'));
  assert.ok(read('src/app/parents.tsx').includes('<ParentAgeMenu'));
  assert.ok(read('src/components/ChildSwitcher.tsx').includes('AgeBar'));
  assert.ok(read('src/app/family.tsx').includes('<ParentOnlyScreen'));
  assert.ok(read('src/app/_layout.tsx').includes('<RouteAgeGuard />'));
  for (const route of ITEM_ROUTES) assert.ok(fs.existsSync(path.join(root, 'src/app', route)), route);
  for (const route of Object.keys(ROUTE_RULES)) assert.ok(fs.existsSync(path.join(root, 'src/app', route + '.tsx')), route);
});
