import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { bayCount, bayLights, bayName, CANDLES_PER_BAY, EMPTY_SANCTUARY, recordLight, SANCTUARY_KEEP, sanctuaryBays, visibleLights } from './sanctuary';

test('Sanctuary bays: 0, 1, 42, 43, 85 and 200 lit days, zero truncation', () => {
  const cases: [number, number[]][] = [
    [0, [0]],
    [1, [1]],
    [42, [42]],
    [43, [42, 1]],
    [85, [42, 42, 1]],
    [200, [42, 42, 42, 42, 32]],
  ];
  for (const [lit, bays] of cases) {
    assert.deepEqual(bayLights(lit), bays, String(lit));
    assert.equal(bayCount(lit), bays.length);
    assert.equal(bays.reduce((a, b) => a + b, 0), lit, 'every light kept');
    assert.ok(bays.every((b) => b <= CANDLES_PER_BAY));
  }
  assert.equal(bayLights(365).length, 9);
  assert.equal(bayLights(3650).reduce((a, b) => a + b, 0), 3650);
});

test('Sanctuary keeps ten years and never drops a day', () => {
  let s = EMPTY_SANCTUARY;
  for (let i = 0; i < 1200; i += 1) s = recordLight(s, new Date(Date.UTC(2024, 0, 1 + i)).toISOString().slice(0, 10), 'prayer');
  assert.equal(s.days.length, 1200);
  assert.ok(SANCTUARY_KEEP >= 3650);
  assert.equal(sanctuaryBays(s).reduce((a, b) => a + b, 0), 1200);
  assert.equal(visibleLights(s), 1200 - 28 * 42);
  for (let i = 0; i < 40; i += 1) assert.doesNotMatch(bayName(i), /\d/);
});

test('Sanctuary screen and Home use the scrollable gallery, with no counts', () => {
  const screen = fs.readFileSync('src/app/sanctuary.tsx', 'utf8');
  assert.match(screen, /SanctuaryGallery/);
  const comp = fs.readFileSync('src/components/Sanctuary.tsx', 'utf8');
  assert.match(comp, /horizontal/);
  assert.match(comp, /pagingEnabled/);
  for (const f of ['src/app/sanctuary.tsx', 'src/components/Sanctuary.tsx', 'src/app/(tabs)/index.tsx']) {
    const src = fs.readFileSync(f, 'utf8').replace(/^\s*(\/\/|\/\*\*|\*).*$/gm, '').replace(/\/\*\*[^]*?\*\//g, '');
    assert.doesNotMatch(src, /\{[^}]*(days\.length|bays\.length)\s*\}/, f);
    assert.doesNotMatch(src, /streak|in a row|don.t break/i, f);
  }
});
