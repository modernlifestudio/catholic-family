import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { AGE_BANDS, type AgeBand } from '../content/types';
import { KID_TILES, kidSpaceTiles, massLine } from './kidPicker';
import { ROUTE_RULES } from './ageScope';
import { modeFor, quietActivityFor } from '../mass/view';

const root = new URL('../../', import.meta.url);
const src = (p: string) => readFileSync(new URL(p, root), 'utf8');
const routeFile = (href: string): boolean => {
  const parts = href.replace(/^\//, '').split('/');
  const walk = (dir: string, rest: string[]): boolean => {
    if (!rest.length) return existsSync(new URL(dir + '/index.tsx', root));
    const [head, ...tail] = rest;
    const options = [head];
    if (existsSync(new URL(dir, root))) for (const name of readdirSync(new URL(dir, root))) if (/^\[.+\](\.tsx)?$/.test(name)) options.push(name.replace(/\.tsx$/, ''));
    return options.some((name) => (tail.length === 0 && existsSync(new URL(dir + '/' + name + '.tsx', root))) || walk(dir + '/' + name, tail));
  };
  return walk('src/app', parts);
};
const ids = (band: AgeBand, season = true) => { const t = kidSpaceTiles(band, season); return [...t.main, ...t.more].map((x) => x.id); };

test('Build 21: every restored feature is reachable from the child space for each age it suits', () => {
  const expected: Record<AgeBand, string[]> = {
    '2-4': ['stories', 'games', 'colouring', 'mass', 'prayers', 'saints', 'saint-of-day', 'todays-story', 'i-spy', 'picture-play', 'sanctuary', 'gifts'],
    '5-7': ['stories', 'games', 'colouring', 'mass', 'prayers', 'saints', 'saint-of-day', 'todays-story', 'i-spy', 'picture-play', 'rosary', 'church-year', 'sanctuary', 'gifts'],
    '8-11': ['stories', 'games', 'colouring', 'mass', 'prayers', 'saints', 'saint-of-day', 'todays-story', 'rosary', 'church-year', 'stations', 'examen', 'sanctuary', 'gifts'],
    '12-14': ['stories', 'games', 'mass', 'prayers', 'saints', 'saint-of-day', 'todays-story', 'rosary', 'church-year', 'stations', 'examen', 'reflection', 'big-questions', 'sparring', 'compass', 'lectio', 'quiet-room', 'sanctuary', 'gifts'],
    '15-18': ['stories', 'games', 'mass', 'prayers', 'saints', 'saint-of-day', 'todays-story', 'rosary', 'church-year', 'stations', 'examen', 'reflection', 'big-questions', 'sparring', 'compass', 'lectio', 'quiet-room', 'sanctuary', 'gifts'],
  };
  for (const band of AGE_BANDS) {
    const got = ids(band);
    for (const id of expected[band]) assert.ok(got.includes(id), band + ' is missing ' + id);
    assert.ok(got.includes('advent-lent'), band + ' sees the seasonal card in Advent or Lent');
    assert.ok(!ids(band, false).includes('advent-lent'), 'no seasonal tile out of season');
  }
});

test('Build 21: colouring and Follow the Mass are main tiles, Mass is age-suited for every band', () => {
  for (const band of AGE_BANDS) {
    const main = kidSpaceTiles(band, false).main.map((t) => t.id);
    assert.ok(main.includes('mass'), band);
    assert.ok(main.length >= 6 && main.length <= 8, band + ' has ' + main.length + ' main tiles');
    if (quietActivityFor(band) === 'colouring') assert.ok(main.includes('colouring'), band + ' colouring');
    else assert.ok(!main.includes('colouring'), band + ' no colouring for teens');
    assert.ok(massLine(band).length > 10);
  }
  assert.equal(modeFor('2-4'), 'tracker');
  assert.equal(modeFor('8-11'), 'order');
  assert.equal(modeFor('15-18'), 'full');
});

test('Build 21: strict age filtering, 2–4 never sees teen tiles, tile bands agree with route rules', () => {
  const little = ids('2-4');
  for (const teen of ['big-questions', 'sparring', 'compass', 'lectio', 'quiet-room', 'reflection', 'examen', 'stations']) assert.ok(!little.includes(teen), teen);
  for (const tile of KID_TILES) {
    const rule = ROUTE_RULES[tile.href.replace(/^\//, '').split('/')[0]];
    if (rule?.kind === 'bands') for (const band of tile.bands) assert.ok(rule.bands.includes(band), tile.id + ' ' + band);
    assert.notEqual(rule?.kind, 'parent', tile.id + ' must not be a parent-only route');
  }
});

test('Build 21: every child tile opens a real screen', () => {
  for (const tile of KID_TILES) {
    if (tile.href.startsWith(':')) continue;
    assert.ok(routeFile(tile.href), tile.href);
  }
  const space = src('src/app/kid-space.tsx');
  assert.match(space, /More for/);
  assert.match(space, /':saint'/);
  assert.match(space, /':story'/);
});

test('Build 21: Parents Space keeps every job and regains the faith plan and Advent/Lent cards', () => {
  const parents = src('src/app/parents.tsx');
  for (const id of ['parents-prayer', 'parents-today', 'parents-mass', 'parents-calendar', 'parents-guide', 'parents-prayer-book', 'parents-faith-plan', 'parents-advent-lent', 'parents-kids', 'parents-children', 'parents-notifications', 'parents-subscription', 'parents-more']) assert.ok(parents.includes(id), id);
  const paywall = src('src/app/paywall.tsx');
  assert.match(paywall, /label="Terms"/);
  assert.match(paywall, /label="Privacy"/);
});

test('Build 21: build number, Android icon layers and audit file', () => {
  const app = JSON.parse(src('app.json')).expo;
  assert.equal(app.ios.buildNumber, '21');
  assert.equal(app.version, '1.0.0');
  assert.equal(app.android.adaptiveIcon.backgroundColor, '#16264F');
  assert.ok(existsSync(new URL('qa-v21/feature-regression-audit.md', root)));
});
