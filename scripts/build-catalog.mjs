/**
 * Compile the structured content library into JSON the app imports.
 * Source of truth: /content (markdown + JSON). Do not hand-edit src/generated.
 *
 * Usage: node scripts/build-catalog.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { load as yamlLoad } from 'js-yaml';
import { withCycle } from './lib/cycle-tag.mjs';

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
    return withCycle({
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
    }, data, file);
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
    return withCycle({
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
    }, data, file);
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
    const dir = path.join(CONTENT, 'content', 'prayer-prompts', age);
    const promptFiles = fs.readdirSync(dir).filter((n) => /^_all-365(?:[.-]cycle-?[abc])?\.json$/i.test(n)).sort().map((n) => path.join(dir, n));
    for (const file of promptFiles) for (const row of JSON.parse(read(file))) {
      prompts.push(withCycle({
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
      }, row, file));
    }
  }

  const quizzes = walk(path.join(CONTENT, 'content', 'quizzes'), (f, n) => n.endsWith('.json')).map(
    (file) => {
      const data = JSON.parse(read(file));
      const order = Number((path.basename(file).match(/^(\d+)/) || [])[1] || 0);
      return withCycle({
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
          ...(question.explanation ? { explanation: question.explanation } : {}),
          ...(question.difficulty ? { difficulty: question.difficulty } : {}),
          ...(question.refs ? { refs: question.refs } : {}),
          ...(question.pairs ? { pairs: question.pairs } : {}),
          ...(question.order ? { order: question.order } : {}),
          ...(question.wave3 ? { wave3: true } : {}), ...(question.wave4 ? { wave4: true } : {}), ...(question.phaseA ? { phaseA: true } : {}), ...(question.gospel ? { gospel: true } : {}),
        })),
        schemaVersion: data.schema_version ?? 1,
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
      }, data, file);
    },
  );

  const calendarFiles = [
    ['B', 'liturgical-calendar.json'],
    ['A', 'liturgical-calendar-a.json'],
    ['C', 'liturgical-calendar-c.json'],
  ];
  const years = calendarFiles.map(([cycle, name]) => {
    const calendar = JSON.parse(read(path.join(CONTENT, 'shared', name)));
    return {
      meta: {
        liturgicalYear: calendar.liturgical_year,
        sundayCycle: calendar.sunday_cycle || cycle,
        weekdayCycle: calendar.weekday_cycle ?? '',
        weekdayNote: calendar.weekday_cycle_note ?? '',
        start: calendar.start,
        end: calendar.end,
        principalCelebrations: calendar.principal_celebrations,
        sources: calendar.sources ?? [],
        reviewStatus: calendar.review_status ?? 'approved_draft',
      },
      sundays: (calendar.sundays_and_sunday_solemnities ?? []).map((sunday) => ({
        ...sunday,
        yearCycle: calendar.sunday_cycle || cycle,
        lectionary: sunday.lectionary != null && sunday.lectionary !== '' ? Number(sunday.lectionary) : sunday.lectionary,
      })),
      majorFeasts: (calendar.major_feasts ?? []).map((feast) => ({
        ...feast,
        yearCycle: calendar.sunday_cycle || cycle,
      })),
    };
  });
  const calendar = years.find((year) => year.meta.sundayCycle === 'B');
  const seasons = walk(path.join(CONTENT, 'content', 'liturgical-seasons'), (f, n) => n.endsWith('.md')).map(
    (file) => {
      const { data, body } = parseMarkdown(file);
      return {
        id: data.id,
        season: data.season,
        title: data.title,
        theme: data.theme ?? '',
        startDate: data.start_date ?? '',
        endDate: data.end_date ?? '',
        ageGroup: data.age_group ?? null,
        yearCycle: data.year_cycle ?? null,
        scriptureRefs: arr(data.scripture_refs),
        cccRefs: arr(data.ccc_refs),
        sources: arr(data.sources),
        reviewStatus: data.review_status ?? 'approved_draft',
        body,
      };
    },
  );
  for (const season of seasons) {
    if (!season.yearCycle && !season.ageGroup && season.startDate >= '2026-11-29' && season.startDate <= '2027-11-27') {
      season.yearCycle = 'B';
    }
  }

  const feastActivities = walk(path.join(CONTENT, 'content', 'feast-days'), (f, n) => n.endsWith('.md')).map(
    (file) => {
      const { data, body } = parseMarkdown(file);
      return {
        id: data.id,
        feastId: data.feast_id,
        feastDate: data.feast_date,
        title: data.title,
        ageGroup: data.age_group ?? null,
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
        yearCycle:
          data.year_cycle ??
          (data.date >= '2026-11-29' && data.date <= '2027-11-27' ? 'B' : null),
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
        yearCycle:
          data.year_cycle ??
          (data.liturgical_date >= '2026-11-29' && data.liturgical_date <= '2027-11-27' ? 'B' : null),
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
      return withCycle({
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
      }, data, file);
    },
  );

  const printables = walk(path.join(CONTENT, 'content', 'printables'), (f, n) => n.endsWith('.md')).map((file) => {
    const { data, body } = parseMarkdown(file);
    return withCycle({
      id: data.id,
      title: data.title,
      theme: data.theme ?? '',
      weekNumber: data.week_number ?? null,
      ageGroup: data.age_group ?? null,
      ages: arr(data.ages),
      materials: arr(data.materials),
      scriptureRefs: arr(data.scripture_refs),
      cccRefs: arr(data.ccc_refs),
      sources: arr(data.sources),
      reviewStatus: data.review_status ?? 'approved_draft',
      hasPdf: false,
      body,
    }, data, file);
  });

  const guides = walk(path.join(CONTENT, 'content', 'parent-guidance'), (f, n) => n.endsWith('.md')).map((file) => {
    const { data, body } = parseMarkdown(file);
    return {
      id: data.id,
      title: data.title,
      topic: data.topic ?? '',
      ageGroup: data.age_group ?? null,
      ages: arr(data.ages),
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
        yearCycle: data.year_cycle ?? (data.year === 2026 || data.year === 2027 ? 'B' : null),
        ageGroup: data.age_group ?? null,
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

  const byAge = (rows) =>
    Object.fromEntries(AGES.map((age) => [age, rows.filter((row) => row.ageGroup === age).length]));
  const byYear = (rows) =>
    Object.fromEntries(['A', 'B', 'C'].map((cycle) => [cycle, rows.filter((row) => row.yearCycle === cycle).length]));

  const stats = {
    generatedAt: new Date().toISOString(),
    liturgicalYear: calendar.meta.liturgicalYear,
    range: { start: calendar.meta.start, end: calendar.meta.end },
    sundayCycle: calendar.meta.sundayCycle,
    weekdayCycle: calendar.meta.weekdayCycle,
    years: years.map((year) => ({
      cycle: year.meta.sundayCycle,
      liturgicalYear: year.meta.liturgicalYear,
      start: year.meta.start,
      end: year.meta.end,
      sundays: year.sundays.length,
      majorFeasts: year.majorFeasts.length,
      reviewStatus: year.meta.reviewStatus,
    })),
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
      sundays: years.reduce((n, year) => n + year.sundays.length, 0),
      majorFeasts: years.reduce((n, year) => n + year.majorFeasts.length, 0),
    },
    byAge: {
      printables: byAge(printables),
      guides: byAge(guides),
      feastActivities: byAge(feastActivities),
      seasons: byAge(seasons),
      monthly: byAge(monthly),
      massCompanions: byAge(massCompanions),
    },
    byYear: {
      massCompanions: byYear(massCompanions),
      dailyPlans: byYear(dailyPlans),
      monthly: byYear(monthly),
      seasons: byYear(seasons.filter((season) => season.startDate)),
    },
    reviewStatus: {
      bibleStories: statusCount(bibleStories),
      quizzes: statusCount(quizzes),
      guides: statusCount(guides),
      seasons: statusCount(seasons),
      prayers: statusCount(prayers),
      massCompanions: statusCount(massCompanions),
      printables: statusCount(printables),
    },
    sources: {
      calendar: years.map((year) => ({ cycle: year.meta.sundayCycle, sources: year.meta.sources, review: year.meta.reviewStatus })),
      saints: saintsRoster.sources,
      prayers: prayersJson.sources,
      stories: roster.sources,
      virtues: virtuesJson.sources,
    },
    honesty: {
      printables: 'Each age has its own pack. Ages 2–4 and 5–7 print an original colouring or trace plate. Ages 8–11 print a puzzle sheet. Ages 12–14 print a worksheet. Ages 15–18 print a prayer journal. The plates are original marks, not third-party illustrations. Scripture is cited, not pasted.',
      niceneCreed: 'The Nicene Creed entry points families to the Roman Missal text rather than reproducing it.',
      theologicalReview: 'New Year A and Year C material, and the age-specific printables, guides, feasts, seasons, and monthly challenges, are approved_draft. Year B items keep the review status already in their files. Nothing here is a substitute for the Lectionary or the Catechism.',
      calendarScope: 'Sunday cycles A (30 Nov 2025 – 28 Nov 2026), B (29 Nov 2026 – 27 Nov 2027), and C (28 Nov 2027 – 2 Dec 2028) each run from the First Sunday of Advent to the Saturday before the next Advent and follow the USCCB calendars. Citations only; no NABRE text. Responsorial psalms are not stored. England & Wales obligations are not calculated. The Ascension is Thursday in Boston, Hartford, New York, Omaha, and Philadelphia, and Sunday elsewhere in the United States.',
    },
  };

  writeJson('bible-stories.json', bibleStories);
  writeJson('saints.json', [...saints.values()]);
  writeJson('virtues.json', { definitions: virtueDefinitions, lessons: virtueLessons, sources: virtuesJson.sources });
  writeJson('prayers.json', { note: prayersJson.note, sources: prayersJson.sources, prayers });
  writeJson('prompts.json', prompts);
  writeJson('quizzes.json', quizzes);
  writeJson('calendar.json', {
    meta: calendar.meta,
    years,
    sundays: calendar.sundays,
    majorFeasts: calendar.majorFeasts,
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
    ['printables', stats.counts.printables, 312],
    ['guides', stats.counts.guides, 144],
    ['daily plans', stats.counts.dailyPlans, 1000],
    ['seasons', stats.counts.seasons, 48],
    ['mass companions', stats.counts.massCompanions, 785],
    ['feast activities', stats.counts.feastActivities, 180],
    ['monthly challenges', stats.counts.monthly, 192],
  ];
  const failures = required.filter(([, count, min]) => count < min);
  for (const age of AGES) {
    if (stats.byAge.printables[age] < 52) failures.push([`printables ${age}`, stats.byAge.printables[age], 52]);
    if (stats.byAge.guides[age] < 24) failures.push([`guides ${age}`, stats.byAge.guides[age], 24]);
    if (stats.byAge.feastActivities[age] < 30) failures.push([`feasts ${age}`, stats.byAge.feastActivities[age], 30]);
    if (stats.byAge.seasons[age] < 6) failures.push([`seasons ${age}`, stats.byAge.seasons[age], 6]);
    if (stats.byAge.monthly[age] < 36) failures.push([`monthly ${age}`, stats.byAge.monthly[age], 36]);
  }
  for (const cycle of ['A', 'B', 'C']) {
    const perAge = massCompanions.filter((item) => item.yearCycle === cycle);
    for (const age of AGES) {
      const count = perAge.filter((item) => item.ageGroup === age).length;
      const min = cycle === 'C' ? 53 : 52;
      if (count < min) failures.push([`mass ${cycle} ${age}`, count, min]);
    }
  }
  const sample = dailyPlans.find((plan) => plan.date === '2026-11-29');
  if (!sample || sample.virtue !== 'Hope' || sample.prayerDay !== 1 || sample.yearCycle !== 'B') {
    console.error('Sample daily plan for 2026-11-29 did not match the library', sample);
    process.exit(1);
  }
  const yearA = dailyPlans.find((plan) => plan.date === '2026-10-25');
  if (!yearA || yearA.yearCycle !== 'A' || !/Mt 22:34-40/.test(yearA.body)) {
    console.error('Year A daily plan for 2026-10-25 missing', yearA && yearA.yearCycle);
    process.exit(1);
  }
  const yearC = massCompanions.find((item) => item.sundayId === 'advent-1-2027' && item.ageGroup === '5-7');
  if (!yearC || !yearC.scriptureRefs.some((ref) => ref.includes('Lk 21:25-28'))) {
    console.error('Year C Advent I companion missing', yearC);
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
  console.log('by age', stats.byAge);
  console.log('by year', stats.byYear);
}

main();
