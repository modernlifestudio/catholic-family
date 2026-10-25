/**
 * Compile the structured content library into JSON the app imports.
 * Source of truth: /content (markdown + JSON). Do not hand-edit src/generated.
 *
 * Usage: node scripts/build-catalog.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { load as yamlLoad } from 'js-yaml';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const CONTENT = path.join(ROOT, 'content');
const OUT = path.join(ROOT, 'src', 'generated');

const AGES = ['2-4', '5-7', '8-11', '12-14', '15-18'];

const JESUS_IDS = new Set([
  'nativity',
  'magi',
  'presentation',
  'finding-temple',
  'baptism-jesus',
  'temptation',
  'wedding-cana',
  'sermon-mount',
  'calming-storm',
  'feeding-5000',
  'walking-water',
  'transfiguration',
  'lazarus',
  'last-supper',
  'passion',
  'resurrection',
  'emmaus',
  'ascension',
  'good-samaritan',
  'prodigal-son',
  'lost-sheep',
  'mary-martha',
]);
const MARY_IDS = new Set(['annunciation', 'visitation']);
const APOSTLE_IDS = new Set(['call-disciples', 'thomas', 'pentecost']);

/** Browsing shelves for prayers already in the library. Not a Church ranking. */
const PRAYER_SHELF = {
  'sign-of-cross': 'Traditional',
  'our-father': 'Traditional',
  'hail-mary': 'Marian',
  'glory-be': 'Traditional',
  'apostles-creed': 'Traditional',
  'nicene-creed': 'Mass',
  'act-of-contrition': 'Forgiveness',
  'act-of-contrition-simple': 'Forgiveness',
  'guardian-angel': 'Bedtime',
  'angelus': 'Marian',
  'regina-caeli': 'Easter',
  'memorare': 'Marian',
  'hail-holy-queen': 'Marian',
  'st-michael': 'Saints',
  'morning-offering': 'Morning',
  'grace-before-meals': 'Mealtimes',
  'grace-after-meals': 'Mealtimes',
  'act-of-faith': 'Traditional',
  'act-of-hope': 'Traditional',
  'act-of-love': 'Traditional',
  'come-holy-spirit': 'Traditional',
  'jesus-prayer': 'Traditional',
  'fatima-decade': 'Marian',
  'divine-mercy': 'Easter',
  'soul-of-christ': 'Mass',
  'prayer-before-crucifix': 'Lent',
  'st-joseph': 'Saints',
  'rosary-howto': 'Marian',
};

function read(file) {
  return fs.readFileSync(file, 'utf8');
}

function parseMarkdown(file) {
  const raw = read(file);
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    return { data: {}, body: raw.trim(), file };
  }
  const data = yamlLoad(match[1]) ?? {};
  return { data, body: match[2].trim(), file };
}

function walk(dir, pred) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full, pred));
    else if (pred(full, entry.name)) out.push(full);
  }
  return out;
}

function arr(value) {
  if (!value) return [];
  if (Array.isArray(value)) return value.map(String);
  return [String(value)];
}

function words(text) {
  return (text || '').trim().split(/\s+/).filter(Boolean).length;
}

function readingMinutes(text) {
  return Math.max(1, Math.round(words(text) / 130));
}

function bibleCategory(storyId, testament) {
  if (MARY_IDS.has(storyId)) return 'mary';
  if (APOSTLE_IDS.has(storyId)) return 'apostles';
  if (JESUS_IDS.has(storyId)) return 'jesus';
  if (testament === 'OT') return 'old-testament';
  return 'new-testament';
}

function writeJson(name, data) {
  const file = path.join(OUT, name);
  fs.writeFileSync(file, JSON.stringify(data));
  const kb = (fs.statSync(file).size / 1024).toFixed(0);
  console.log(`wrote ${name} (${kb} KB)`);
}

function main() {
  fs.mkdirSync(OUT, { recursive: true });

  const roster = JSON.parse(read(path.join(CONTENT, 'shared', 'bible-stories-roster.json')));
  const storyMeta = new Map(roster.stories.map((story) => [story.id, story]));

  const bibleStories = walk(
    path.join(CONTENT, 'content', 'bible-stories'),
    (file, name) => name.endsWith('.md'),
  ).map((file) => {
    const { data, body } = parseMarkdown(file);
    const storyId = data.story_id;
    const meta = storyMeta.get(storyId) ?? {};
    const ageGroup = data.age_group ?? 'master';
    const testament = data.testament ?? meta.testament ?? null;
    return {
      id: data.id,
      storyId,
      title: data.title,
      ageGroup,
      testament,
      category: bibleCategory(storyId, testament),
      weekNumber: data.week_number ?? meta.week_number ?? null,
      theme: meta.theme ?? null,
      readingMinutes: readingMinutes(body),
      scriptureRefs: arr(data.scripture_refs ?? meta.scripture_refs),
      cccRefs: arr(data.ccc_refs ?? meta.ccc_refs),
      sources: arr(data.sources ?? meta.sources),
      reviewStatus: data.review_status ?? 'approved_draft',
      kind: ageGroup === 'master' ? 'bible-master' : 'bible-story',
      body,
    };
  });

  const saintsRoster = JSON.parse(read(path.join(CONTENT, 'shared', 'saints-roster.json')));
  const saints = new Map();
  for (const saint of saintsRoster.saints) {
    saints.set(saint.id, {
      id: saint.id,
      name: saint.name,
      feastDate: saint.feast_date,
      role: saint.role ?? '',
      patronage: arr(saint.patronage),
      priority: Boolean(saint.priority_for_weekly_stories),
      reviewStatus: saint.review_status ?? 'approved_draft',
      notes: saint.notes ?? saint.note ?? null,
      profiles: {},
      stories: {},
      master: null,
    });
  }

  for (const file of walk(path.join(CONTENT, 'content', 'saints', 'profiles'), (f, n) => n.endsWith('.md'))) {
    const { data, body } = parseMarkdown(file);
    const saint = saints.get(data.saint_id);
    if (!saint) continue;
    saint.profiles[data.age_group] = {
      id: data.id,
      title: data.title,
      oneLiner: data.one_liner ?? '',
      body,
      scriptureRefs: arr(data.scripture_refs),
      cccRefs: arr(data.ccc_refs),
      sources: arr(data.sources),
      reviewStatus: data.review_status ?? saint.reviewStatus,
    };
  }

  for (const file of walk(path.join(CONTENT, 'content', 'saints', 'stories'), (f, n) => n.endsWith('.md'))) {
    const { data, body } = parseMarkdown(file);
    const saint = saints.get(data.saint_id);
    if (!saint) continue;
    saint.stories[data.age_group] = {
      id: data.id,
      title: data.title,
      body,
      readingMinutes: readingMinutes(body),
      scriptureRefs: arr(data.scripture_refs),
      cccRefs: arr(data.ccc_refs),
      sources: arr(data.sources),
      reviewStatus: data.review_status ?? 'approved_draft',
      weekNumber: data.week_number ?? null,
    };
  }

  for (const file of walk(path.join(CONTENT, 'content', 'saints', 'masters'), (f, n) => n.endsWith('.md'))) {
    const { data, body } = parseMarkdown(file);
    const saint = saints.get(data.saint_id);
    if (!saint) continue;
    saint.master = {
      id: data.id,
      title: data.title,
      body,
      weekNumber: data.week_number ?? null,
      feastDate: data.feast_date ?? saint.feastDate,
      scriptureRefs: arr(data.scripture_refs),
      cccRefs: arr(data.ccc_refs),
      sources: arr(data.sources),
      reviewStatus: data.review_status ?? 'approved_draft',
    };
  }

  const virtuesJson = JSON.parse(read(path.join(CONTENT, 'shared', 'virtues.json')));
  const virtueDefinitions = virtuesJson.virtues.map((virtue) => ({
    id: virtue.id,
    title: virtue.title,
    weekNumber: virtue.week_number ?? null,
    definition: virtue.definition ?? '',
    seasonContext: virtue.season_context ?? null,
    scriptureRefs: arr(virtue.scripture_refs),
    cccRefs: arr(virtue.ccc_refs),
    reviewStatus: virtue.review_status ?? 'approved_draft',
  }));
  const virtueWeekById = new Map(virtueDefinitions.map((virtue) => [virtue.id, virtue.weekNumber]));
  const virtueLessons = walk(
    path.join(CONTENT, 'content', 'virtue-lessons'),
    (f, n) => n.endsWith('.md'),
  ).map((file) => {
    const { data, body } = parseMarkdown(file);
    const virtueId = data.virtue_id ?? null;
    return {
      id: data.id,
      virtueId,
      title: data.title,
      ageGroup: data.age_group ?? 'master',
      weekNumber: data.week_number ?? (virtueId ? virtueWeekById.get(virtueId) ?? null : null),
      seasonContext: data.season_context ?? null,
      scriptureRefs: arr(data.scripture_refs),
      cccRefs: arr(data.ccc_refs),
      sources: arr(data.sources),
      reviewStatus: data.review_status ?? 'approved_draft',
      body,
    };
  });

  const prayersJson = JSON.parse(read(path.join(CONTENT, 'shared', 'prayers-library.json')));
  const prayers = prayersJson.prayers.map((prayer) => ({
    id: prayer.id,
    title: prayer.title,
    text: prayer.text,
    shelf: PRAYER_SHELF[prayer.id] ?? 'Traditional',
    ages: arr(prayer.ages),
    scriptureRefs: arr(prayer.scripture_refs),
    cccRefs: arr(prayer.ccc_refs),
    sources: arr(prayer.sources).length ? arr(prayer.sources) : arr(prayersJson.sources),
    reviewStatus: prayer.review_status ?? 'approved_draft',
    notes: prayer.notes ?? null,
    libraryNote: prayersJson.note ?? null,
    traditional: true,
  }));

  const prompts = [];
  for (const age of AGES) {
    const file = path.join(CONTENT, 'content', 'prayer-prompts', age, '_all-365.json');
    const rows = JSON.parse(read(file));
    for (const row of rows) {
      prompts.push({
        id: row.id,
        ageGroup: row.age_group ?? age,
        dayIndex: row.day_index,
        date: row.date,
        title: row.title,
        traditionalPrayer: row.traditional_prayer ?? null,
        prayerText: row.prayer_text ?? '',
        intention: row.intention ?? '',
        reflection: row.reflection ?? '',
        scriptureRefs: arr(row.scripture_refs),
        cccRefs: arr(row.ccc_refs),
        sources: arr(row.sources),
        reviewStatus: row.review_status ?? 'approved_draft',
      });
    }
  }

  const quizzes = walk(path.join(CONTENT, 'content', 'quizzes'), (f, n) => n.endsWith('.json')).map(
    (file) => {
      const data = JSON.parse(read(file));
      const order = Number((path.basename(file).match(/^(\d+)/) || [])[1] || 0);
      return {
        id: data.id,
        ageGroup: data.age_group,
        title: data.title,
        theme: data.theme ?? '',
        quizType: data.quiz_type ?? 'multiple_choice',
        order,
        questions: (data.questions ?? []).map((question) => ({
          prompt: question.prompt,
          choices: question.choices ?? [],
          answerIndex: question.answer_index,
          type: question.type ?? 'multiple_choice',
        })),
        puzzle: data.puzzle
          ? {
              type: data.puzzle.type,
              prompt: data.puzzle.prompt,
              answer: data.puzzle.answer,
            }
          : null,
        scriptureRefs: arr(data.scripture_refs),
        cccRefs: arr(data.ccc_refs),
        sources: arr(data.sources),
        reviewStatus: data.review_status ?? 'approved_draft',
        body: data.body ?? '',
      };
    },
  );

  const calendar = JSON.parse(read(path.join(CONTENT, 'shared', 'liturgical-calendar.json')));
  const seasons = walk(path.join(CONTENT, 'content', 'liturgical-seasons'), (f, n) => n.endsWith('.md')).map(
    (file) => {
      const { data, body } = parseMarkdown(file);
      return {
        id: data.id,
        season: data.season,
        title: data.title,
        theme: data.theme ?? '',
        startDate: data.start_date,
        endDate: data.end_date,
        scriptureRefs: arr(data.scripture_refs),
        cccRefs: arr(data.ccc_refs),
        sources: arr(data.sources),
        reviewStatus: data.review_status ?? 'approved_draft',
        body,
      };
    },
  );

  const feastActivities = walk(path.join(CONTENT, 'content', 'feast-days'), (f, n) => n.endsWith('.md')).map(
    (file) => {
      const { data, body } = parseMarkdown(file);
      return {
        id: data.id,
        feastId: data.feast_id,
        feastDate: data.feast_date,
        title: data.title,
        ages: arr(data.ages),
        scriptureRefs: arr(data.scripture_refs),
        cccRefs: arr(data.ccc_refs),
        sources: arr(data.sources),
        reviewStatus: data.review_status ?? 'approved_draft',
        body,
      };
    },
  );

  const dailyPlans = walk(path.join(CONTENT, 'content', 'daily-plan'), (f, n) => /^\d{4}-\d{2}-\d{2}\.md$/.test(n)).map(
    (file) => {
      const { data, body } = parseMarkdown(file);
      const virtue = (body.match(/\*\*Virtue:\*\*\s*(.+)/) || [])[1]?.trim() ?? null;
      const action = (body.match(/\*\*Action:\*\*\s*(.+)/) || [])[1]?.trim() ?? null;
      const virtueWeek = Number((body.match(/Virtue week:\s*(\d+)/) || [])[1] || 0) || null;
      const prayerDay = Number((body.match(/Prayer day index:\s*(\d+)/) || [])[1] || data.day_index || 0) || null;
      return {
        id: data.id,
        date: data.date,
        dayIndex: data.day_index,
        title: data.title,
        virtue,
        action,
        virtueWeek,
        prayerDay,
        sources: arr(data.sources),
        reviewStatus: data.review_status ?? 'approved_draft',
        body,
      };
    },
  );

  const massCompanions = walk(path.join(CONTENT, 'content', 'mass-companions'), (f, n) => n.endsWith('.md')).map(
    (file) => {
      const { data, body } = parseMarkdown(file);
      return {
        id: data.id,
        sundayId: data.sunday_id,
        ageGroup: data.age_group,
        date: data.liturgical_date,
        title: data.title,
        season: data.season ?? '',
        color: data.color ?? '',
        lectionary: data.lectionary_number ?? null,
        scriptureRefs: arr(data.scripture_refs),
        cccRefs: arr(data.ccc_refs),
        sources: arr(data.sources),
        reviewStatus: data.review_status ?? 'approved_draft',
        body,
      };
    },
  );

  const discussions = walk(path.join(CONTENT, 'content', 'discussion-guides'), (f, n) => n.endsWith('.md')).map(
    (file) => {
      const { data, body } = parseMarkdown(file);
      return {
        id: data.id,
        title: data.title,
        theme: data.theme ?? '',
        ageGroup: data.age_group,
        weekNumber: data.week_number ?? null,
        scriptureRefs: arr(data.scripture_refs),
        cccRefs: arr(data.ccc_refs),
        sources: arr(data.sources),
        reviewStatus: data.review_status ?? 'approved_draft',
        body,
      };
    },
  );

  const printables = walk(path.join(CONTENT, 'content', 'printables'), (f, n) => n.endsWith('.md')).map((file) => {
    const { data, body } = parseMarkdown(file);
    return {
      id: data.id,
      title: data.title,
      theme: data.theme ?? '',
      weekNumber: data.week_number ?? null,
      ages: arr(data.ages),
      materials: arr(data.materials),
      scriptureRefs: arr(data.scripture_refs),
      cccRefs: arr(data.ccc_refs),
      sources: arr(data.sources),
      reviewStatus: data.review_status ?? 'approved_draft',
      hasPdf: false,
      body,
    };
  });

  const guides = walk(path.join(CONTENT, 'content', 'parent-guidance'), (f, n) => n.endsWith('.md')).map((file) => {
    const { data, body } = parseMarkdown(file);
    return {
      id: data.id,
      title: data.title,
      topic: data.topic ?? '',
      seasonTags: arr(data.season_tags),
      index: Number((path.basename(file).match(/^(\d+)/) || [])[1] || 0),
      scriptureRefs: arr(data.scripture_refs),
      cccRefs: arr(data.ccc_refs),
      sources: arr(data.sources),
      reviewStatus: data.review_status ?? 'approved_draft',
      body,
    };
  });

  const monthly = walk(path.join(CONTENT, 'content', 'monthly-challenges'), (f, n) => n.endsWith('.md')).map(
    (file) => {
      const { data, body } = parseMarkdown(file);
      return {
        id: data.id,
        title: data.title,
        theme: data.theme ?? '',
        month: data.month,
        year: data.year,
        ages: arr(data.ages),
        scriptureRefs: arr(data.scripture_refs),
        cccRefs: arr(data.ccc_refs),
        sources: arr(data.sources),
        reviewStatus: data.review_status ?? 'approved_draft',
        body,
      };
    },
  );

  for (const saint of saints.values()) {
    const week = saint.master?.weekNumber ?? null;
    if (!week) continue;
    for (const story of Object.values(saint.stories)) {
      if (!story.weekNumber) story.weekNumber = week;
    }
  }

  const statusCount = (rows) =>
    rows.reduce((acc, row) => {
      const key = row.reviewStatus || 'unknown';
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});

  const stats = {
    generatedAt: new Date().toISOString(),
    liturgicalYear: calendar.liturgical_year,
    range: { start: calendar.start, end: calendar.end },
    sundayCycle: calendar.sunday_cycle,
    weekdayCycle: calendar.weekday_cycle,
    counts: {
      bibleStories: bibleStories.filter((s) => s.kind === 'bible-story').length,
      bibleMasters: bibleStories.filter((s) => s.kind === 'bible-master').length,
      saints: saints.size,
      saintProfiles: [...saints.values()].reduce((n, s) => n + Object.keys(s.profiles).length, 0),
      saintStories: [...saints.values()].reduce((n, s) => n + Object.keys(s.stories).length, 0),
      saintMasters: [...saints.values()].filter((s) => s.master).length,
      prayers: prayers.length,
      prompts: prompts.length,
      quizzes: quizzes.length,
      seasons: seasons.length,
      feastActivities: feastActivities.length,
      dailyPlans: dailyPlans.length,
      massCompanions: massCompanions.length,
      discussions: discussions.length,
      printables: printables.length,
      guides: guides.length,
      virtues: virtueLessons.length,
      monthly: monthly.length,
      sundays: calendar.sundays_and_sunday_solemnities.length,
      majorFeasts: calendar.major_feasts.length,
    },
    reviewStatus: {
      bibleStories: statusCount(bibleStories),
      quizzes: statusCount(quizzes),
      guides: statusCount(guides),
      seasons: statusCount(seasons),
      prayers: statusCount(prayers),
    },
    sources: {
      calendar: calendar.sources,
      calendarReview: calendar.review_status,
      saints: saintsRoster.sources,
      prayers: prayersJson.sources,
      stories: roster.sources,
      virtues: virtuesJson.sources,
    },
    honesty: {
      printables: 'Text outlines only. No PDF artwork files are in the library. The app can generate a print-ready PDF from the outline.',
      niceneCreed: 'The Nicene Creed entry points families to the Roman Missal text rather than reproducing it.',
      theologicalReview: 'Corpus is approved_draft pending human Catholic theological review, except items marked verified.',
      calendarScope: 'Movable feasts follow the included USCCB Year B calendar (29 Nov 2026 – 21 Nov 2027). Fixed saint dates come from the roster (MM-DD). England & Wales obligations are not a separate computed calendar in this library.',
    },
  };

  writeJson('bible-stories.json', bibleStories);
  writeJson('saints.json', [...saints.values()]);
  writeJson('virtues.json', { definitions: virtueDefinitions, lessons: virtueLessons, sources: virtuesJson.sources });
  writeJson('prayers.json', { note: prayersJson.note, sources: prayersJson.sources, prayers });
  writeJson('prompts.json', prompts);
  writeJson('quizzes.json', quizzes);
  writeJson('calendar.json', {
    meta: {
      liturgicalYear: calendar.liturgical_year,
      sundayCycle: calendar.sunday_cycle,
      weekdayCycle: calendar.weekday_cycle,
      start: calendar.start,
      end: calendar.end,
      principalCelebrations: calendar.principal_celebrations,
      sources: calendar.sources,
      reviewStatus: calendar.review_status,
    },
    sundays: calendar.sundays_and_sunday_solemnities,
    majorFeasts: calendar.major_feasts,
    seasons,
    feastActivities,
    dailyPlans,
  });
  writeJson('formation.json', { massCompanions, discussions, printables, guides, monthly });
  writeJson('stats.json', stats);

  const required = [
    ['bible stories', stats.counts.bibleStories, 50],
    ['saints', stats.counts.saints, 300],
    ['prayers', stats.counts.prayers, 20],
    ['quizzes', stats.counts.quizzes, 100],
    ['printables', stats.counts.printables, 20],
    ['guides', stats.counts.guides, 15],
    ['daily plans', stats.counts.dailyPlans, 300],
    ['seasons', stats.counts.seasons, 6],
    ['mass companions', stats.counts.massCompanions, 50],
  ];
  const failures = required.filter(([, count, min]) => count < min);
  const sample = dailyPlans.find((plan) => plan.date === '2026-11-29');
  if (!sample || sample.virtue !== 'Hope' || sample.prayerDay !== 1) {
    console.error('Sample daily plan for 2026-11-29 did not match the library', sample);
    process.exit(1);
  }
  if (!prayers.some((prayer) => prayer.id === 'our-father' && prayer.text.includes('Our Father'))) {
    console.error('Our Father missing from prayer library');
    process.exit(1);
  }
  if (failures.length) {
    console.error('Catalog failed minimum counts', failures);
    process.exit(1);
  }
  console.log('catalog ok', stats.counts);
}

main();
