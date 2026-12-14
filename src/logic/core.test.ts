import assert from 'node:assert/strict';
import test from 'node:test';
import { answerQuestion, type AssistantIndex } from './assistant';
import { addDays, daysBetween, formatFeastDate, formatLong, isIsoDate } from './dates';
import {
  childNote,
  completionRatio,
  createFamily,
  passwordMaterial,
  premiumActive,
  setChildNote,
  startTrial,
  toggleFavourite,
  toggleTask,
  validateEmail,
  validatePassword,
} from './family';
import { memoryDeck, namePuzzle, orderIsCorrect, orderRound, whoAmIRound, mulberry32 } from './games';
import { plainMarkdown } from './markdown';
import { gameLineup, gamesBlurb } from './lineup';
import { displayFeastName, parentStance, prayerMatchesFilter, sheetKind } from './present';
import { saintMark } from './saintArt';
import { colouringSvg, packHtml, packKind } from './sheets';
import { citationRound, virtueScene } from './games';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { buildDayPlan, type PlanSource } from './plan';
import { isSafetyRoute, prayerLocked, seasonLocked, storyLocked } from './premium';
import { priceLine } from '../config/subscription';
import { applyStorePurchases } from './entitlements';
import { isSecureStoreKey, legacyPasswordStorageKey, passwordStorageKey } from './storageKey';
import { DEVELOPER_WEBSITE, mailtoSupport, SUPPORT_EMAIL } from '../config/offers';
import { translatedPrayer } from '../i18n/prayers';
import { searchDocs } from './search';
import { extractQuestions, familyBody, reviewLabel } from './text';
import type { Saint } from '../content/types';

test('trial, prices, notes, and prayers', () => {
  const family = createFamily({
    parentName: 'Anne',
    email: 'anne@example.com',
    country: 'Ireland',
    language: 'English',
    goals: ['prayer'],
    reminder: 'none',
    sessionLengthMin: 10,
    children: [{ displayName: 'Mae', ageBand: '15-18' }],
  });
  assert.equal(family.language, 'en');
  const trial = startTrial(family, '2026-10-26', 7);
  assert.equal(trial.subscription.renewsOrExpiresOn, '2026-11-02');
  assert.equal(premiumActive(trial, '2026-11-02'), true);
  assert.equal(premiumActive(trial, '2026-11-03'), false);
  const noted = setChildNote(trial, trial.children[0].id, 'Ask about the Gospel');
  assert.equal(childNote(noted, trial.children[0].id), 'Ask about the Gospel');
  assert.match(priceLine('annual', 'United Kingdom'), /£29\.99 per year · \$29\.99 per year/);
  assert.match(priceLine('annual', 'United States'), /£29\.99 per year · \$29\.99 per year/);
  assert.match(priceLine('annual', 'Ireland'), /€35\.99 per year/);
  assert.match(priceLine('pack', 'Ireland'), /€5\.99 · £4\.99 · \$6\.99/);
  assert.match(translatedPrayer('our-father', 'la') ?? '', /Pater noster/);
  assert.equal(translatedPrayer('our-father', 'en'), null);
  assert.equal(seasonLocked('season-easter', false, []), true);
  assert.equal(seasonLocked('season-easter', false, ['pack_easter']), false);
  assert.equal(seasonLocked('season-advent', false, ['pack_advent_2026']), false);
  const locked = createFamily({
    parentName: 'Anne',
    email: 'anne@example.com',
    country: 'United Kingdom',
    language: 'en',
    goals: ['prayer'],
    reminder: 'none',
    sessionLengthMin: 10,
    children: [{ displayName: 'Mae', ageBand: '8-11' }],
  });
  const pending = applyStorePurchases(locked, [{ productId: 'catholic_family_annual', state: 'pending' }]);
  assert.equal(pending.subscription.status, 'free');
  const bought = applyStorePurchases(locked, [
    { productId: 'catholic_family_annual', state: 'purchased', introductory: true, expiresOn: '2026-11-02' },
    { productId: 'pack_advent_2026', state: 'purchased' },
  ], '2026-10-26');
  assert.equal(bought.subscription.status, 'trial');
  assert.equal(bought.ownedPacks?.[0], 'pack_advent_2026');
  const revoked = applyStorePurchases(locked, [{ productId: 'pack_lent', state: 'purchased', revoked: true }]);
  assert.equal(revoked.ownedPacks?.length, 0);
  assert.equal(isSafetyRoute('/paywall'), true);
  assert.equal(SUPPORT_EMAIL, 'hello@modernlife.studio');
  assert.equal(DEVELOPER_WEBSITE, 'https://modernlife.studio');
  assert.match(mailtoSupport(), /^mailto:hello@modernlife\.studio\?subject=/);
});

test('screens do not show review chrome', () => {
  const root = join(process.cwd(), 'src/app');
  const banned = [/approved_draft/, /pending human/i, /review_status/, /Demo Premium/, /Content preview/];
  const files: string[] = [];
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const full = join(dir, name);
      if (statSync(full).isDirectory()) walk(full);
      else if (name.endsWith('.tsx')) files.push(full);
    }
  };
  walk(root);
  const hits: string[] = [];
  for (const file of files) {
    const text = readFileSync(file, 'utf8');
    for (const pattern of banned) {
      if (pattern.test(text)) hits.push(`${file} ${pattern}`);
    }
  }
  assert.deepEqual(hits, []);
});

test('dates format a civil calendar day', () => {
  assert.equal(isIsoDate('2026-11-29'), true);
  assert.equal(isIsoDate('2026-02-31'), false);
  assert.equal(formatLong('2026-11-29'), 'Sunday 29 November 2026');
  assert.equal(formatFeastDate('12-06'), '6 December');
  assert.equal(addDays('2026-11-29', 1), '2026-11-30');
  assert.equal(daysBetween('2026-11-29', '2026-12-06'), 7);
});

test('family body drops adapter notes', () => {
  const body = familyBody('# Title\n\nHello family.\n\n## Master notes for adapters\n\nDo not show this.\n\n## Reflection\n\nKeep this.');
  assert.match(body, /Keep this/);
  assert.doesNotMatch(body, /Do not show this/);
  assert.equal(reviewLabel('approved_draft').includes('pending'), true);
  assert.deepEqual(extractQuestions('1. First question?\n2. Second?'), ['First question?', 'Second?']);
});

test('premium locks the library and never safety screens', () => {
  assert.equal(storyLocked(1, false), false);
  assert.equal(storyLocked(5, false), true);
  assert.equal(storyLocked(5, true), false);
  assert.equal(prayerLocked('our-father', false), false);
  assert.equal(prayerLocked('angelus', false), false, 'Build 22: every core prayer is free');
  assert.equal(prayerLocked('not-a-core-prayer', false), true);
  assert.equal(isSafetyRoute('/privacy'), true);
  assert.equal(isSafetyRoute('/settings'), true);
  assert.equal(isSafetyRoute('/story/creation'), false);
});

test('favourites, tasks, and local password material', () => {
  const family = createFamily({
    parentName: 'Anne',
    email: 'Anne@Example.com',
    country: 'United Kingdom',
    language: 'English',
    goals: ['prayer'],
    reminder: 'evening',
    sessionLengthMin: 10,
    children: [{ displayName: 'Sam', ageBand: '5-7' }],
  });
  assert.equal(family.email, 'anne@example.com');
  const saved = toggleFavourite(family, { kind: 'prayer', id: 'our-father' });
  assert.equal(saved.favourites.length, 1);
  const removed = toggleFavourite(saved, { kind: 'prayer', id: 'our-father' });
  assert.equal(removed.favourites.length, 0);
  const marked = toggleTask(family, family.activeChildId, '2026-11-29', 'prayer');
  assert.equal(completionRatio(marked, family.activeChildId, '2026-11-29'), 0.25);
  assert.equal(validateEmail('a@b.co'), true);
  assert.equal(validatePassword('short'), false);
  assert.match(passwordMaterial('A@B.co', 'secret-pass'), /a@b.co:secret-pass:catholic-family-local-v1/);
  const key = passwordStorageKey('Tom@Family.org');
  assert.equal(isSecureStoreKey(key), true);
  assert.equal(key.includes('@'), false);
  assert.equal(passwordStorageKey('Tom@Family.org'), passwordStorageKey('tom@family.org'));
  assert.notEqual(passwordStorageKey('a@b.co'), passwordStorageKey('a_b.co'));
  const legacy = legacyPasswordStorageKey('Tom@Family.org');
  assert.equal(legacy, 'cf-auth-tom@family.org');
  assert.equal(isSecureStoreKey(legacy), false);
});

test('day plan outside the library does not invent a season', () => {
  const source = fixtureSource();
  const outside = buildDayPlan('2026-10-25', '5-7', source);
  assert.equal(outside.inLibrary, false);
  assert.equal(outside.season, null);
  assert.equal(outside.prompt, null);
  assert.deepEqual(outside.saintIds, ['crispin']);
  const inside = buildDayPlan('2026-11-29', '5-7', source);
  assert.equal(inside.inLibrary, true);
  assert.equal(inside.season?.id, 'season-advent');
  assert.equal(inside.virtue?.id, 'hope');
  assert.equal(inside.prompt?.traditionalPrayer, 'sign-of-cross');
  assert.equal(inside.weekSaintId, 'nicholas');
  assert.equal(inside.bibleStoryId, 'bible-story-creation-5-7');
  assert.equal(inside.mass?.sundayId, 'advent-1-2026');
});

test('games use only supplied roster fields', () => {
  const saints = [sampleSaint('nicholas', 'Saint Nicholas'), sampleSaint('lucy', 'Saint Lucy')];
  const round = whoAmIRound(saints, '5-7', mulberry32(3));
  assert.ok(round);
  assert.ok(round.clues.some((clue) => /calendar/i.test(clue)));
  assert.equal(round.clues.some((clue) => clue.includes('Bishop')), true);
  const puzzle = namePuzzle(saints, mulberry32(4));
  assert.ok(puzzle);
  const shown = puzzle.prompt.split(': ')[1] ?? '';
  assert.notEqual(shown, puzzle.answer);
  assert.equal(shown.split('').sort().join(''), puzzle.answer.split('').sort().join(''));
  const deck = memoryDeck(saints, 2, mulberry32(1));
  assert.equal(deck.length, 4);
  const ordered = orderRound(
    [
      { id: 'a', title: 'Creation', weekNumber: 1 },
      { id: 'b', title: 'Noah', weekNumber: 2 },
      { id: 'c', title: 'Abraham', weekNumber: 3 },
    ],
    3,
    mulberry32(2),
  );
  assert.ok(ordered);
  assert.equal(orderIsCorrect([...ordered.items].sort((a, b) => a.weekNumber - b.weekNumber)), true);
});

test('family prose hides markdown, frontmatter, and review keys', () => {
  const glued = '# THIRTIETH SUNDAY\n**Date:** 2026-10-25\n## Readings\nGospel: Mt 22:34-40\n---\n`review_status: approved_draft`\n';
  const plain = plainMarkdown(glued);
  assert.match(plain, /THIRTIETH SUNDAY/);
  assert.match(plain, /Readings/);
  assert.match(plain, /Mt 22:34-40/);
  assert.doesNotMatch(plain, /[#`]|review_status/);
  const file = readFileSync('content/content/mass-companions/2-4/ot-30-2026.md', 'utf8');
  const fromFile = plainMarkdown(file);
  assert.match(fromFile, /Ages 2–4/);
  assert.match(fromFile, /Mt 22:34-40/);
  assert.doesNotMatch(fromFile, /[#`]|review_status|approved_draft|sunday_id/);
  const teenMass = plainMarkdown(readFileSync('content/content/mass-companions/15-18/ot-30-2026.md', 'utf8'));
  const middleMass = plainMarkdown(readFileSync('content/content/mass-companions/8-11/ot-30-2026.md', 'utf8'));
  assert.match(teenMass, /Mass-preparation card/);
  assert.match(middleMass, /three-line card/);
  assert.notEqual(fromFile, teenMass);
  assert.doesNotMatch(teenMass, /hand over hand/);
  assert.equal(displayFeastName('nicholas', 'Saint Nicholas'), 'Saint Nicholas');
  assert.equal(displayFeastName('therese', null), 'Saint Thérèse of Lisieux');
  assert.equal(prayerMatchesFilter({ shelf: 'Bedtime', title: 'Night prayer', text: 'Watch over us.' }, 'Evening'), true);
  assert.equal(prayerMatchesFilter({ shelf: 'Traditional', title: 'Glory Be', text: 'Glory be to the Father.' }, 'Healing'), false);
});

test('age packs, games, and saint marks are not the same activity', () => {
  assert.equal(packKind('2-4'), 'colouring');
  assert.equal(packKind('5-7'), 'trace');
  assert.equal(packKind('8-11'), 'puzzle');
  assert.equal(packKind('12-14'), 'exam');
  assert.equal(packKind('15-18'), 'journal');
  assert.equal(sheetKind('15-18'), 'journal');
  assert.ok(gameLineup('2-4').some((game) => game.kind === 'colouring'));
  assert.ok(gameLineup('5-7').some((game) => game.kind === 'colouring'));
  assert.ok(gameLineup('8-11').some((game) => game.kind === 'colouring'));
  assert.ok(gameLineup('12-14').every((game) => game.kind !== 'colouring'));
  assert.ok(gameLineup('15-18').every((game) => game.kind !== 'colouring'));
  assert.match(gamesBlurb('15-18', 104), /No colouring/);
  assert.doesNotMatch(gamesBlurb('2-4', 104), /No colouring/);
  const youngSheet = packHtml({ title: 'Hope', theme: 'Hope', age: '2-4', scripture: '1 Pt 1:3', ccc: '1817' });
  const teenSheet = packHtml({ title: 'Hope', theme: 'Hope', age: '15-18', scripture: '1 Pt 1:3', ccc: '1817' });
  assert.match(youngSheet, /<svg/);
  assert.match(teenSheet, /Prayer journal/);
  assert.doesNotMatch(teenSheet, /Colouring plate/);
  assert.doesNotMatch(youngSheet, /text outline/);
  const rose = saintMark({ id: 'therese-lisieux', name: 'Saint Thérèse of Lisieux', role: 'virgin', patronage: ['missions'] });
  const bird = saintMark({ id: 'francis-assisi', name: 'Saint Francis of Assisi', role: 'founder', patronage: ['animals'] });
  assert.equal(rose.symbol, 'rose');
  assert.equal(bird.symbol, 'bird');
  assert.notEqual(rose.caption, bird.caption);
  assert.match(colouringSvg('cross', 'Hope'), /<svg/);
  assert.match(parentStance('2-4'), /floor/);
  assert.match(parentStance('15-18'), /Catechism/);
  assert.notEqual(parentStance('2-4'), parentStance('15-18'));
  const scene = virtueScene('15-18', 'Charity');
  assert.notEqual(scene.prompt, virtueScene('5-7', 'Charity').prompt);
  const cited = citationRound(
    [
      { id: 'a', ageGroup: '15-18', title: 'A', theme: 'Faith', quizType: 'multiple_choice', order: 1, questions: [], puzzle: null, scriptureRefs: ['Heb 11:1'], cccRefs: [], sources: [], reviewStatus: 'approved_draft', body: '' },
      { id: 'b', ageGroup: '15-18', title: 'B', theme: 'Hope', quizType: 'multiple_choice', order: 2, questions: [], puzzle: null, scriptureRefs: ['Rom 8:24'], cccRefs: [], sources: [], reviewStatus: 'approved_draft', body: '' },
      { id: 'c', ageGroup: '15-18', title: 'C', theme: 'Love', quizType: 'multiple_choice', order: 3, questions: [], puzzle: null, scriptureRefs: ['1 Cor 13:13'], cccRefs: [], sources: [], reviewStatus: 'approved_draft', body: '' },
      { id: 'd', ageGroup: '15-18', title: 'D', theme: 'Prudence', quizType: 'multiple_choice', order: 4, questions: [], puzzle: null, scriptureRefs: ['Prov 14:15'], cccRefs: [], sources: [], reviewStatus: 'approved_draft', body: '' },
    ],
    () => 0.1,
  );
  assert.ok(cited);
  assert.equal(cited?.choices.includes(cited.answer), true);
  const feastYoung = readFileSync('content/content/feast-days/2-4/28-therese.md', 'utf8');
  const feastTeen = readFileSync('content/content/feast-days/15-18/28-therese.md', 'utf8');
  assert.match(feastYoung, /flower/);
  assert.match(feastTeen, /vocation/);
  assert.notEqual(feastYoung, feastTeen);
  const printableTeen = readFileSync('content/content/printables/15-18/01-hope.md', 'utf8');
  assert.doesNotMatch(printableTeen, /Art is not included|color the word|Colour the word/i);
  assert.match(printableTeen, /journal/i);
  const youngQuiz = JSON.parse(readFileSync('content/content/quizzes/2-4/01-sign-cross.json', 'utf8'));
  const teenQuiz = JSON.parse(readFileSync('content/content/quizzes/15-18/01-sign-cross.json', 'utf8'));
  const workbook = JSON.parse(readFileSync('content/content/quizzes/12-14/01-sign-cross.json', 'utf8'));
  // Wave 1: teen quizzes ask the question directly; the old classroom framings are banned.
  assert.ok(youngQuiz.questions.length > 0);
  assert.doesNotMatch(teenQuiz.questions[0].prompt, /classmate|challenged on/);
  assert.doesNotMatch(workbook.questions[0].prompt, /Exam question|Study note/);
  // Wave 3: teen questions are written for teens, not copied from the younger bands.
  assert.ok(!youngQuiz.questions.some((q: { prompt: string }) => q.prompt === teenQuiz.questions[0].prompt));
  assert.doesNotMatch(JSON.stringify(teenQuiz.questions), /joked|donut|coffee|moon/i);
  assert.match(virtueScene('15-18', 'Gentleness / Meekness').prompt, /group/);
  assert.match(virtueScene('2-4', 'Gentleness / Meekness').prompt, /toy/);
});

test('assistant quotes the library and never mentions models', () => {
  const index: AssistantIndex = {
    prayers: [
      {
        id: 'sign-of-cross',
        title: 'Sign of the Cross',
        text: 'In the name of the Father, and of the Son, and of the Holy Spirit. Amen.',
        cccRefs: ['2157'],
      },
    ],
    quizzes: [
      {
        id: 'quiz-1',
        title: 'Quiz: Sign of the Cross',
        theme: 'Trinity',
        questions: [{ prompt: 'How many Persons are in the Holy Trinity?', choices: ['One', 'Three'], answerIndex: 1 }],
      },
    ],
    guides: [],
    feasts: [],
    saints: [],
    masses: [],
    docs: [{ kind: 'prayer', id: 'sign-of-cross', title: 'Sign of the Cross', text: 'Father Son Spirit' }],
  };
  const reply = answerQuestion('How can I explain the Trinity to a four-year-old?', index);
  assert.match(reply.paragraphs.join(' '), /does not include a full lesson/i);
  assert.match(reply.paragraphs.join(' '), /Three/);
  assert.match(reply.caution, /searches the bundled library/i);
  assert.doesNotMatch(reply.caution, /model|\bAI\b/i);
  const empty = searchDocs(index.docs, 'zzz');
  assert.equal(empty.length, 0);
});

function sampleSaint(id: string, name: string): Saint {
  return {
    id,
    name,
    feastDate: '12-06',
    role: 'Bishop',
    patronage: ['children'],
    priority: true,
    reviewStatus: 'approved_draft',
    notes: null,
    profiles: {},
    stories: {},
    master: null,
  };
}

function fixtureSource(): PlanSource {
  return {
    start: '2026-11-29',
    end: '2027-11-21',
    sundayCycle: 'B',
    seasons: [
      {
        id: 'season-advent',
        season: 'Advent',
        title: 'Advent',
        theme: 'Watch',
        startDate: '2026-11-29',
        endDate: '2026-12-24',
        scriptureRefs: [],
        cccRefs: [],
        sources: [],
        reviewStatus: 'verified',
        body: 'Advent',
      },
    ],
    dailyPlans: [
      {
        id: 'daily-2026-11-29',
        date: '2026-11-29',
        dayIndex: 1,
        title: 'Daily',
        virtue: 'Hope',
        action: 'One concrete act of hope.',
        virtueWeek: 1,
        prayerDay: 1,
        sources: [],
        reviewStatus: 'approved_draft',
        body: 'plan',
      },
    ],
    prompts: [
      {
        id: 'p1',
        ageGroup: '5-7',
        dayIndex: 1,
        date: '2026-11-29',
        title: 'Day 1',
        traditionalPrayer: 'sign-of-cross',
        prayerText: 'In the name of the Father.',
        intention: 'Family',
        reflection: 'Slowly.',
        scriptureRefs: [],
        cccRefs: [],
        sources: [],
        reviewStatus: 'approved_draft',
      },
    ],
    virtues: [
      {
        id: 'hope',
        title: 'Hope',
        weekNumber: 1,
        definition: 'CCC 1817.',
        seasonContext: 'Advent',
        scriptureRefs: [],
        cccRefs: ['1817'],
        reviewStatus: 'approved_draft',
      },
    ],
    virtueLessons: [],
    discussions: [],
    quizzes: [],
    massCompanions: [
      {
        id: 'mass-1',
        sundayId: 'advent-1-2026',
        ageGroup: '5-7',
        date: '2026-11-29',
        title: 'Mass',
        season: 'Advent',
        color: 'violet',
        lectionary: 2,
        scriptureRefs: ['Mk 13:33-37'],
        cccRefs: [],
        sources: [],
        reviewStatus: 'verified',
        body: 'Watch.',
      },
    ],
    sundays: [
      {
        id: 'advent-1-2026',
        date: '2026-11-29',
        title: 'First Sunday of Advent',
        season: 'Advent',
        rank: 'Sunday',
        color: 'violet',
        readings: { gospel: 'Mk 13:33-37' },
      },
    ],
    majorFeasts: [],
    feastActivities: [],
    saints: [{ id: 'crispin', feastDate: '10-25', priority: true, name: 'Saints Crispin and Crispinian' }],
    saintWeeks: [{ id: 'nicholas', weekNumber: 1 }],
    bibleWeekIds: [{ ageGroup: '5-7', weekNumber: 1, id: 'bible-story-creation-5-7' }],
    printableWeeks: [],
  };
}
