import assert from 'node:assert/strict';
import test from 'node:test';
import { answerQuestion, type AssistantIndex } from './assistant';
import { addDays, daysBetween, formatFeastDate, formatLong, isIsoDate } from './dates';
import { completionRatio, createFamily, passwordMaterial, toggleFavourite, toggleTask, validateEmail, validatePassword } from './family';
import { memoryDeck, namePuzzle, orderIsCorrect, orderRound, whoAmIRound, mulberry32 } from './games';
import { plainMarkdown } from './markdown';
import { displayFeastName, prayerMatchesFilter } from './present';
import { readFileSync } from 'node:fs';
import { buildDayPlan, type PlanSource } from './plan';
import { isSafetyRoute, prayerLocked, storyLocked } from './premium';
import { searchDocs } from './search';
import { extractQuestions, familyBody, reviewLabel } from './text';
import type { Saint } from '../content/types';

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
  assert.equal(prayerLocked('angelus', false), true);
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
  assert.match(fromFile, /For ages 2-4/);
  assert.match(fromFile, /Mt 22:34-40/);
  assert.doesNotMatch(fromFile, /[#`]|review_status|approved_draft|sunday_id/);
  assert.equal(displayFeastName('nicholas', 'Saint Nicholas'), 'Saint Nicholas');
  assert.equal(displayFeastName('therese', null), 'Saint Thérèse of Lisieux');
  assert.equal(prayerMatchesFilter({ shelf: 'Bedtime', title: 'Night prayer', text: 'Watch over us.' }, 'Evening'), true);
  assert.equal(prayerMatchesFilter({ shelf: 'Traditional', title: 'Glory Be', text: 'Glory be to the Father.' }, 'Healing'), false);
});

test('assistant quotes the library and does not pretend to be a model', () => {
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
  assert.match(reply.caution, /does not call a live language model/i);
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
