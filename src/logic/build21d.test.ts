import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = (p: string) => readFileSync(new URL('../../src/' + p, import.meta.url), 'utf8');

test('Build 21: first-open trial keeps heading, compact benefits, plans, button in that order', () => {
  const trial = src('app/trial.tsx');
  const order = ['Try everything free for 7 days', 'testID="trial-pros"', 'testID="trial-plans"', 'testID="trial-start"', 'trialSmallPrint(plan', 'testID="trial-free"', 'label="Terms"'];
  let last = -1;
  for (const marker of order) {
    const at = trial.indexOf(marker);
    assert.ok(at > last, marker + ' out of order');
    last = at;
  }
  assert.match(trial, /flexWrap: 'wrap'/);
  assert.match(trial, /SHORT_TITLES/);
  assert.match(trial, /height < 720/);
  for (const keep of [/Continue with Free/, /requireParent/, /label="Privacy"/]) assert.match(trial, keep);
});
