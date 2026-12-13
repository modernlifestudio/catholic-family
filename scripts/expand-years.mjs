/**
 * Builds Year A and Year C calendars, Mass companions, daily plans,
 * and age-specific printables, seasons, feasts, monthly challenges, and parent guides.
 * Readings are taken from content/shared/year-a-sundays.json and year-c-sundays.json,
 * which were parsed from the USCCB liturgical calendars. No Scripture text is copied.
 */
import fs from 'node:fs';
import path from 'node:path';
import { load as yamlLoad } from 'js-yaml';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const content = path.join(root, 'content', 'content');
const AGES = ['2-4', '5-7', '8-11', '12-14', '15-18'];

function read(file) {
  return fs.readFileSync(file, 'utf8');
}
function write(file, text) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
}
function parseMd(file) {
  const raw = read(file);
  const match = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) return { data: {}, body: raw };
  return { data: yamlLoad(match[1]) ?? {}, body: match[2] };
}
function fm(data, body) {
  const lines = ['---'];
  for (const [key, value] of Object.entries(data)) {
    if (value == null) continue;
    if (Array.isArray(value)) lines.push(`${key}: ${JSON.stringify(value)}`);
    else if (typeof value === 'number') lines.push(`${key}: ${value}`);
    else lines.push(`${key}: ${JSON.stringify(value)}`);
  }
  lines.push('---', '', body.trim(), '');
  return lines.join('\n');
}
function addDays(iso, n) {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + n);
  return dt.toISOString().slice(0, 10);
}
function eachDate(start, end) {
  const out = [];
  for (let iso = start; iso <= end; iso = addDays(iso, 1)) out.push(iso);
  return out;
}
function weekday(iso) {
  return ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][
    new Date(`${iso}T00:00:00Z`).getUTCDay()
  ];
}
function longDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const month = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m - 1];
  return `${weekday(iso)} ${d} ${month} ${y}`;
}

const virtues = JSON.parse(read(path.join(root, 'content', 'shared', 'virtues.json'))).virtues;
const virtueByWeek = new Map(virtues.map((item) => [item.week_number, item]));

const yearA = JSON.parse(read(path.join(root, 'content', 'shared', 'year-a-sundays.json')));
const yearC = JSON.parse(read(path.join(root, 'content', 'shared', 'year-c-sundays.json')));

const YEARS = {
  A: {
    cycle: 'A',
    label: '2025-2026',
    start: '2025-11-30',
    end: '2026-11-28',
    weekday:
      'Weekday Cycle II runs 12 January–17 February 2026 and 25 May–28 November 2026. Advent, Christmas, Lent, the Triduum, and Easter use the Proper of Seasons (USCCB Liturgical Calendar 2026).',
    source: 'USCCB Liturgical Calendar 2026',
    url: 'https://www.usccb.org/resources/2026cal.pdf',
    principal: {
      'First Sunday of Advent': '2025-11-30',
      'Ash Wednesday': '2026-02-18',
      'Easter Sunday': '2026-04-05',
      'Ascension (Thursday)': '2026-05-14',
      'Ascension (Sunday, most U.S. provinces)': '2026-05-17',
      Pentecost: '2026-05-24',
      'Corpus Christi (Sunday in most U.S. dioceses)': '2026-06-07',
      'Christ the King': '2026-11-22',
    },
    sundays: yearA.sundays,
    seasons: [
      ['Advent', 'Watch and prepare', '2025-11-30', '2025-12-24', 'violet or rose'],
      ['Christmas', 'The Word made flesh', '2025-12-25', '2026-01-11', 'white'],
      ['Ordinary Time', 'The teaching of the Lord', '2026-01-12', '2026-02-17', 'green'],
      ['Lent', 'Turn back to the Lord', '2026-02-18', '2026-04-04', 'violet'],
      ['Easter', 'The Lord is risen', '2026-04-05', '2026-05-24', 'white'],
      ['Ordinary Time', 'The teaching of the Lord', '2026-05-25', '2026-11-28', 'green'],
    ],
    majorFeasts: [
      ['immaculate-conception-2025', '2025-12-08', 'The Immaculate Conception of the Blessed Virgin Mary', 'Solemnity'],
      ['christmas-2025', '2025-12-25', 'The Nativity of the Lord', 'Solemnity'],
      ['mary-mother-god-2026', '2026-01-01', 'Mary, the Holy Mother of God', 'Solemnity'],
      ['ash-wednesday-2026', '2026-02-18', 'Ash Wednesday', ''],
      ['joseph-2026', '2026-03-19', 'Saint Joseph, Spouse of the Blessed Virgin Mary', 'Solemnity'],
      ['annunciation-2026', '2026-03-25', 'The Annunciation of the Lord', 'Solemnity'],
      ['ascension-thu-2026', '2026-05-14', 'The Ascension of the Lord (Thursday)', 'Solemnity'],
      ['sacred-heart-2026', '2026-06-12', 'The Most Sacred Heart of Jesus', 'Solemnity'],
      ['john-baptist-2026', '2026-06-24', 'The Nativity of Saint John the Baptist', 'Solemnity'],
      ['peter-paul-2026', '2026-06-29', 'Saints Peter and Paul, Apostles', 'Solemnity'],
      ['assumption-2026', '2026-08-15', 'The Assumption of the Blessed Virgin Mary', 'Solemnity'],
    ],
  },
  C: {
    cycle: 'C',
    label: '2027-2028',
    start: '2027-11-28',
    end: '2028-12-02',
    weekday:
      'Weekday Cycle II runs 10 January–29 February 2028 and 5 June–2 December 2028. Advent, Christmas, Lent, the Triduum, and Easter use the Proper of Seasons (USCCB Liturgical Calendar 2028).',
    source: 'USCCB Liturgical Calendar 2028',
    url: 'https://www.usccb.org/resources/2028cal.pdf',
    principal: {
      'First Sunday of Advent': '2027-11-28',
      'Ash Wednesday': '2028-03-01',
      'Easter Sunday': '2028-04-16',
      'Ascension (Thursday)': '2028-05-25',
      'Ascension (Sunday, most U.S. provinces)': '2028-05-28',
      Pentecost: '2028-06-04',
      'Corpus Christi (Sunday in most U.S. dioceses)': '2028-06-18',
      'Christ the King': '2028-11-26',
    },
    sundays: yearC.sundays,
    seasons: [
      ['Advent', 'Watch and prepare', '2027-11-28', '2027-12-24', 'violet or rose'],
      ['Christmas', 'The Word made flesh', '2027-12-25', '2028-01-09', 'white'],
      ['Ordinary Time', 'The teaching of the Lord', '2028-01-10', '2028-02-29', 'green'],
      ['Lent', 'Turn back to the Lord', '2028-03-01', '2028-04-15', 'violet'],
      ['Easter', 'The Lord is risen', '2028-04-16', '2028-06-04', 'white'],
      ['Ordinary Time', 'The teaching of the Lord', '2028-06-05', '2028-12-02', 'green'],
    ],
    majorFeasts: [
      ['immaculate-conception-2027', '2027-12-08', 'The Immaculate Conception of the Blessed Virgin Mary', 'Solemnity'],
      ['christmas-2027', '2027-12-25', 'The Nativity of the Lord', 'Solemnity'],
      ['mary-mother-god-2028', '2028-01-01', 'Mary, the Holy Mother of God', 'Solemnity'],
      ['ash-wednesday-2028', '2028-03-01', 'Ash Wednesday', ''],
      ['joseph-2028', '2028-03-20', 'Saint Joseph, Spouse of the Blessed Virgin Mary (transferred)', 'Solemnity'],
      ['annunciation-2028', '2028-03-25', 'The Annunciation of the Lord', 'Solemnity'],
      ['ascension-thu-2028', '2028-05-25', 'The Ascension of the Lord (Thursday)', 'Solemnity'],
      ['sacred-heart-2028', '2028-06-23', 'The Most Sacred Heart of Jesus', 'Solemnity'],
      ['john-baptist-2028', '2028-06-24', 'The Nativity of Saint John the Baptist', 'Solemnity'],
      ['peter-paul-2028', '2028-06-29', 'Saints Peter and Paul, Apostles', 'Solemnity'],
      ['assumption-2028', '2028-08-15', 'The Assumption of the Blessed Virgin Mary', 'Solemnity'],
    ],
  },
};

function seasonCcc(season) {
  if (season === 'Advent') return ['524', '1095'];
  if (season === 'Christmas') return ['525-526'];
  if (season === 'Lent') return ['540', '1438'];
  if (season === 'Easter') return ['1168-1170'];
  return ['2177'];
}

function listenLine(sunday, age) {
  const gospel = sunday.readings.gospel;
  const passion = /PALM|PASSION/i.test(sunday.title);
  if (passion && age === '2-4') {
    return 'The Gospel tells of Jesus going to Jerusalem and of his suffering. With this age, do not describe the violence. A parent can say, “Jesus loves us, and on Sunday we walk with him.”';
  }
  if (passion && age === '5-7') {
    return `The Passion is read from ${gospel}. Tell the child that Jesus suffered because he loves us, and that the story ends in the resurrection. Leave the graphic verses unread.`;
  }
  if (age === '2-4') return `The Gospel citation is ${gospel}. Listen for Jesus’ name. One sentence is enough.`;
  if (age === '5-7') return `The Gospel citation is ${gospel}. After Mass, ask what the child saw or heard. Do not retell the passage as if it were a quotation.`;
  if (age === '8-11') {
    return `Read the citations in a Catholic Bible or children’s Bible, not from memory: ${sunday.readings.first}; ${sunday.readings.second}; ${gospel}. Ask what one of them shows about Jesus.`;
  }
  if (age === '12-14') {
    return `The Lectionary appoints ${sunday.readings.first}; ${sunday.readings.second}; ${gospel}. Let a hard verse stand. Ask where it is difficult to live, without smoothing it into a slogan.`;
  }
  return `Open a Catholic edition at ${gospel} (with ${sunday.readings.first} and ${sunday.readings.second}). The citation is not reproduced here. Ask what question this Sunday leaves for an adult faith, and what the Church’s celebration of it protects.`;
}

function activity(sunday, age) {
  const season = sunday.season;
  if (age === '2-4') {
    if (season === 'Advent') return 'Light one candle of the Advent wreath together. The child blows a pretend candle out and you light it again: we are waiting.';
    if (season === 'Christmas') return 'Kneel for a moment by the crib, or by a picture of the Holy Family. The child may kiss the image or place a piece of straw.';
    if (season === 'Lent') return 'Put a small stone or a purple cloth on the prayer table. The child can bring it to the table as a sign of “we are getting ready.”';
    if (season === 'Easter') return 'Say “Alleluia” three times and ring a bell or clap softly. Keep the empty tomb as good news, not a frightening story.';
    return 'Make the Sign of the Cross slowly, hand over hand. Then sit still for as long as one Hail Mary.';
  }
  if (age === '5-7') {
    return `Draw one person or one object from the Gospel citation (${sunday.readings.gospel}) after you have heard it. The drawing is the child’s, not a test.`;
  }
  if (age === '8-11') {
    return 'On the way home, each person names one concrete act for the week that fits this Sunday’s season. Write it where you will see it.';
  }
  if (age === '12-14') {
    return 'Write four lines: what the Gospel citation asks, what is hard about it, one honest question, and one act before next Sunday.';
  }
  return 'Spend ten minutes with the Gospel citation and CCC 1324–1327 (the Eucharist as source and summit). Note one implication for study, work, or friendship. Bring a real question to a parent or a priest if you want to.';
}

function massBody(sunday, age, year) {
  const refs = [sunday.readings.first, sunday.readings.second, sunday.readings.gospel].filter(Boolean);
  const lines = [
    `# ${sunday.title}`,
    `**Date:** ${sunday.date} (Sunday Year ${year.cycle})`,
    `**Color:** ${sunday.color}`,
    `**Lectionary:** ${sunday.lectionary}`,
    '',
    '## Readings',
    `These are citations from the USCCB calendar, not the text of Scripture.`,
    `1st: ${sunday.readings.first} | 2nd: ${sunday.readings.second} | Gospel: ${sunday.readings.gospel}`,
    sunday.readings.procession ? `Procession Gospel: ${sunday.readings.procession}` : '',
    'The responsorial psalm is the one appointed in this Lectionary number. It is not reprinted here.',
    sunday.notes ? `**Calendar note:** ${sunday.notes}` : '',
    '',
    `## For ages ${age}`,
    listenLine(sunday, age),
    '',
    '## Family activity',
    activity(sunday, age),
    '',
    '## Discuss',
    age === '2-4' ? '- Can you show me how we make the Sign of the Cross?' : '- What did we hear at Mass, in your own words?',
    age === '15-18'
      ? '- What would you want a homily on this Sunday to face honestly?'
      : '- What is one way our house can live this Sunday before next week?',
    '',
    '## Prayer',
    'Close with the Sign of the Cross and the Our Father from this app’s prayer library. Do not replace them with a newly written prayer.',
    '',
    '## Calendar',
    'England & Wales holy days of obligation can differ from this USCCB listing. Confirm the obligation with your diocese.',
    'Most of the United States transfers the Ascension to Sunday. The provinces of Boston, Hartford, New York, Omaha, and Philadelphia keep it on Thursday.',
  ];
  return lines.filter((line) => line !== '').join('\n');
}

function writeCalendarsAndMass() {
  let companions = 0;
  for (const year of Object.values(YEARS)) {
    const file = path.join(root, 'content', 'shared', `liturgical-calendar-${year.cycle.toLowerCase()}.json`);
    const payload = {
      liturgical_year: year.label,
      sunday_cycle: year.cycle,
      weekday_cycle_note: year.weekday,
      start: year.start,
      end: year.end,
      principal_celebrations: year.principal,
      review_status: 'approved_draft',
      sources: [year.source, year.url, 'Lectionary for Mass (USA), citations only'],
      sundays_and_sunday_solemnities: year.sundays.map((sunday) => ({
        id: sunday.id,
        date: sunday.date,
        title: sunday.title,
        season: sunday.season,
        rank: sunday.rank,
        color: sunday.color,
        lectionary: sunday.lectionary,
        readings: sunday.readings,
        notes: sunday.notes || undefined,
        sources: sunday.sources,
      })),
      major_feasts: year.majorFeasts.map(([id, date, title, rank]) => ({
        id,
        date,
        title,
        rank: rank || 'Feast',
        sources: [year.source],
        notes:
          id.startsWith('joseph-2028')
            ? '19 March 2028 is the Third Sunday of Lent, so the USCCB calendar keeps Saint Joseph on Monday 20 March.'
            : id.startsWith('ascension-thu')
              ? 'Thursday observance in the provinces of Boston, Hartford, New York, Omaha, and Philadelphia. Most other U.S. provinces celebrate the Ascension on the following Sunday.'
              : undefined,
      })),
    };
    write(file, JSON.stringify(payload, null, 2));

    const seasonKey = { Advent: 'advent', Christmas: 'christmas', Lent: 'lent', Easter: 'easter', 'Ordinary Time': 'ordinary' };
    const seenOrdinary = { n: 0 };
    for (const [season, theme, startDate, endDate, colors] of year.seasons) {
      const slug = season === 'Ordinary Time' ? `ordinary-${++seenOrdinary.n}` : seasonKey[season];
      write(
        path.join(content, 'liturgical-seasons', `year-${year.cycle.toLowerCase()}`, `${slug}.md`),
        fm(
          {
            id: `season-${slug}-${year.cycle.toLowerCase()}`,
            season,
            title: `Season Programme: ${season}`,
            theme,
            start_date: startDate,
            end_date: endDate,
            year_cycle: year.cycle,
            ages: ['shared'],
            ccc_refs: ['1163-1173'],
            sources: [year.source, 'Universal Norms on the Liturgical Year and the Calendar'],
            review_status: 'approved_draft',
          },
          `# ${season} (Year ${year.cycle})\n\n**Dates:** ${startDate} → ${endDate}\n**Theme:** ${theme}\n**Colors:** ${colors}\n\nThese dates follow the USCCB calendar for this cycle. England & Wales may differ on holy days of obligation. The age programmes under liturgical-seasons/{age}/ are the household practices; this file is the date boundary.\n`,
        ),
      );
    }

    for (const sunday of year.sundays) {
      for (const age of AGES) {
        const id = `mass-${sunday.id}-${age}`;
        write(
          path.join(content, 'mass-companions', age, `${sunday.id}.md`),
          fm(
            {
              id,
              sunday_id: sunday.id,
              age_group: age,
              liturgical_date: sunday.date,
              title: `Mass Companion: ${sunday.title}`,
              lectionary_number: sunday.lectionary,
              season: sunday.season,
              color: sunday.color,
              year_cycle: year.cycle,
              scripture_refs: [sunday.readings.first, sunday.readings.second, sunday.readings.gospel].filter(Boolean),
              ccc_refs: seasonCcc(sunday.season),
              sources: sunday.sources,
              review_status: 'approved_draft',
            },
            massBody(sunday, age, year),
          ),
        );
        companions += 1;
      }
    }

    const days = eachDate(year.start, year.end);
    days.forEach((iso, index) => {
      const dayIndex = index + 1;
      const prayerDay = Math.min(dayIndex, 365);
      const week = Math.min(52, Math.ceil(dayIndex / 7));
      const virtue = virtueByWeek.get(week);
      const sunday = [...year.sundays].reverse().find((item) => item.date <= iso);
      const dailyFile = path.join(content, 'daily-plan', `${iso}.md`);
      if (fs.existsSync(dailyFile)) {
        const existing = read(dailyFile);
        const sameCycle = existing.includes(`year_cycle: "${year.cycle}"`);
        // 28 Nov 2027 is Advent I of Year C. A 365-day household file was
        // generated past Christ the King (Year B ends 21 Nov 2027). Replace only that date.
        const adventC = year.cycle === 'C' && iso === '2027-11-28';
        if (!sameCycle && !adventC) {
          throw new Error(`Refusing to overwrite ${iso}, which is not Sunday cycle ${year.cycle}`);
        }
      }
      write(
        dailyFile,
        fm(
          {
            id: `daily-${iso}`,
            date: iso,
            day_index: dayIndex,
            title: `Daily Plan — ${iso}`,
            year_cycle: year.cycle,
            sources: [year.source, 'content/shared/virtues.json'],
            review_status: 'approved_draft',
          },
            `# Daily Plan — ${longDate(iso)}\n\nSunday cycle ${year.cycle}. ${year.weekday}\n\n## Parents: do this today\n1. **Prayer:** Use prayer-prompt day index ${prayerDay} for each child’s age. The prompts already exist for days 1–365 and restart at Advent.\n2. **Learning:** ${sunday ? `Sunday Mass companion ${sunday.title} (${sunday.date}), Gospel citation ${sunday.readings.gospel}.` : 'No Sunday has fallen yet in this cycle.'}\n3. **Virtue:** ${virtue?.title ?? 'Hope'}\n4. **Action:** One concrete act of ${virtue?.title ?? 'hope'} in the household today.\n5. **Optional:** The quiz and printable for virtue week ${week}, at the child’s age.\n\n## Links\n- Prayer day index: ${prayerDay}\n- Virtue week: ${week}\n- Sunday cycle: ${year.cycle}\n${prayerDay !== dayIndex ? `- Day ${dayIndex} of this liturgical year uses prayer prompt ${prayerDay}, because the prompt library has 365 entries.\n` : ''}${week === 52 && Math.ceil(dayIndex / 7) > 52 ? '- This year has more than 52 weeks. The virtue library has 52 entries, so the last days stay with week 52.\n' : ''}`,
        ),
      );
    });
    console.log(`Year ${year.cycle}: ${year.sundays.length} Sundays, ${days.length} daily plans, ${year.sundays.length * 5} companions`);
  }
  return companions;
}

const AGE_PRACTICE = {
  '2-4': {
    label: 'Ages 2–4',
    steps: [
      'Keep the time under three minutes. Sit on the floor so you are at the child’s height.',
      'Use one object they can touch: a candle you hold, a cross, or the page itself.',
      'Say one short true sentence. Do not ask them to explain a doctrine.',
      'Stop while they are still willing. The win is that prayer felt safe.',
    ],
  },
  '5-7': {
    label: 'Ages 5–7',
    steps: [
      'Tell the aim in one sentence before you begin.',
      'Let the child do the marking, coloring, or choosing. You hold the teaching.',
      'Ask only one question, and accept a short answer.',
      'End with a traditional prayer from the library, said slowly enough to join.',
    ],
  },
  '8-11': {
    label: 'Ages 8–11',
    steps: [
      'Read the scripture citation aloud from a Bible. Do not ask the child to invent the verse.',
      'Give a five-minute task with a clear finish: three sentences, one picture, or one list.',
      'Invite a question and say when you do not know. Look it up later in the Catechism number cited here.',
      'Connect the task to Sunday Mass in a single concrete way.',
    ],
  },
  '12-14': {
    label: 'Ages 12–14',
    steps: [
      'Offer the work as a conversation, not a worksheet to be graded.',
      'Name the hard part of the theme honestly, without graphic detail and without sarcasm.',
      'Ask what they think the Church is protecting, then listen before you correct.',
      'Agree one private act for the week. Do not announce it to siblings.',
    ],
  },
  '15-18': {
    label: 'Ages 15–18',
    steps: [
      'Give them the citation and the Catechism numbers. Trust them to read.',
      'Leave room for a real objection. Answer from the Church’s teaching, not from anxiety.',
      'Talk about vocation, friendship, and conscience (CCC 1776–1794) only as far as the theme requires.',
      'Do not force a share. Offer a priest, a catechist, or a parent as a next conversation.',
    ],
  },
};

function writePrintables() {
  const files = fs.readdirSync(path.join(content, 'printables')).filter((name) => name.endsWith('.md'));
  let count = 0;
  for (const name of files) {
    const parsed = parseMd(path.join(content, 'printables', name));
    const theme = parsed.data.theme || 'Faith';
    const week = parsed.data.week_number;
    const scripture = (parsed.data.scripture_refs || [])[0] || '';
    const ccc = (parsed.data.ccc_refs || [])[0] || '';
    for (const age of AGES) {
      const practice = AGE_PRACTICE[age];
      const id = `printable-${String(theme).toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${age}`;
      write(
        path.join(content, 'printables', age, name),
        fm(
          {
            id,
            title: `Printable: ${theme}`,
            theme,
            week_number: week,
            age_group: age,
            ages: [age],
            materials: age === '2-4' || age === '5-7' ? ['paper', 'crayons'] : ['paper', 'a Bible', 'a pen'],
            scripture_refs: parsed.data.scripture_refs || [],
            ccc_refs: parsed.data.ccc_refs || [],
            sources: ['shared/virtues.json', 'Age adaptation of the shared printable outline'],
            review_status: 'approved_draft',
          },
          `# ${theme} — ${practice.label}\n\nWeek ${week}. Citation to read, not a quotation pasted here: ${scripture || 'see the virtue for this week'}. Catechism: ${ccc || 'see the virtue entry'}.\n\nThis sheet is only for ${practice.label}. It is not a copy of the other age bands.\n\n## Before you begin\n${practice.steps.map((step, index) => `${index + 1}. ${step}`).join('\n')}\n\n## The page\n${
            age === '2-4'
              ? `A large word “${theme}” to color. One box where the parent writes the child’s own words. No scary picture.`
              : age === '5-7'
                ? `Trace the word ${theme}. Draw one way to live it today. A single box: “I can do this.”`
                : age === '8-11'
                  ? `Three boxes: what ${theme} is, where I saw it, what I will do. Copy the citation ${scripture || ''} as a reference line, not as a memory verse you invent.`
                  : age === '12-14'
                    ? `A journal half-page: What does CCC ${ccc || 'the cited paragraph'} protect? Where is ${theme} costly for me? What is one next step I choose myself?`
                    : `An examen on ${theme}: gratitude, a failure I will not hide, a request for mercy, and a resolution. Optional: one paragraph I might show a trusted adult.`
          }\n\n## Close\nName one practice of ${theme} before next Sunday. End with a Glory Be from the prayer library.\n\nArt is not included. This is a text outline for a parent to print.\n`,
        ),
      );
      count += 1;
    }
  }
  return count;
}

const GUIDE_COACHING = {
  prayer: {
    '2-4': 'Pray in the same chair every night. The child holds your finger during the Sign of the Cross. One “thank you, God” is a full prayer.',
    '5-7': 'Let the child choose the intention, then you lead the Our Father. If they race, slow your own voice rather than scolding.',
    '8-11': 'Give them one line to lead: the Sign of the Cross, or the intention. Teach that distraction is normal and that beginning again is the practice (CCC 2729–2733).',
    '12-14': 'Ask whether prayer feels fake. Do not argue them into feelings. Keep the appointment short and real, and let silence count.',
    '15-18': 'Offer the Liturgy of the Hours or a night examen as an adult form, not a children’s prayer dressed up. Respect a request to pray some of it alone.',
  },
  'sunday-mass': {
    '2-4': 'Sit where they can see. Bring nothing that lights up. Plan to step out before a meltdown becomes the memory of church.',
    '5-7': 'Tell them one thing to listen for, from the Sunday’s Gospel citation, before you leave the house.',
    '8-11': 'Let them hold the hymn book and find the Gospel acclamation. Afterwards, one sentence each: what we asked of God.',
    '12-14': 'Explain the obligation (CCC 2180–2183) as love of the Lord and of the parish, not as a rule you invented. Hear their boredom without sarcasm.',
    '15-18': 'Talk about why the Church calls the Sunday Eucharist the source and summit (CCC 1324). If they resist, go together anyway and keep the argument for the car, not the pew.',
  },
  reconciliation: {
    '2-4': 'Do not examine their conscience. Teach “sorry” and a hug in the family. Confession comes later.',
    '5-7': 'Use three questions only: whom did I hurt, am I sorry, what will I do. No lists of adult sins.',
    '8-11': 'Practice an examination that matches their life: words, honesty, kindness. Read CCC 1450–1460 with them only as far as contrition, confession, and satisfaction.',
    '12-14': 'Protect secrecy. Never ask what they said to the priest. Teach that shame is not the same as contrition.',
    '15-18': 'Speak of mortal and venial sin with CCC 1854–1864, plainly, including that a priest is bound by the seal. Offer to find a regular confessor.',
  },
  advent: {
    '2-4': 'One candle, one song, no lecture on the end of the world. The wreath is enough.',
    '5-7': 'Move a figure of Mary a step closer to the crib each Sunday of Advent.',
    '8-11': 'Read the Gospel citation for that Sunday and mark the wreath. Choose one family alms gift.',
    '12-14': 'Talk about watchfulness without fear tactics. Advent’s hope is Christ’s coming, not a mood (CCC 524).',
    '15-18': 'Invite them to choose a penance that costs something real, and to say why they chose it. Do not publish it.',
  },
  lent: {
    '2-4': 'A small giving-up they can succeed at, such as a sweet after one meal, plus an extra hug at prayer.',
    '5-7': 'Three jars: pray, fast, give. One marble a day when it actually happened.',
    '8-11': 'Fast from a comfort, not from a meal in a way that harms them. Almsgiving should be their own coins if they have any.',
    '12-14': 'Name the difference between a performance and conversion (CCC 1430–1438). Let them pick the penance.',
    '15-18': 'Discuss fasting and the works of mercy as justice, not self-improvement. Stations of the Cross are appropriate; graphic meditation is not required.',
  },
  easter: {
    '2-4': 'Alleluia, a bell, and breakfast. Say “Jesus is alive” and stop.',
    '5-7': 'Tell the resurrection in three sentences and let them set the table in white or gold.',
    '8-11': 'Keep Easter for fifty days, not one morning. Repeat the Sunday Gospel citation once each week.',
    '12-14': 'The empty tomb is a claim about history and faith (CCC 639–647). Let them ask whether it happened.',
    '15-18': 'Read CCC 638–655 together over the season. Ask how the resurrection judges despair, including their own.',
  },
  'sign-of-cross': {
    '2-4': 'Guide the hand. Name Father, Son, and Holy Spirit. Do not explain the Trinity beyond the names.',
    '5-7': 'Practice slowly. The words are the prayer in the library, not a rhyme you compose.',
    '8-11': 'Connect the gesture to baptism, when the cross was traced on them (CCC 1235).',
    '12-14': 'If they feel childish doing it, tell them it is the Church’s sign, used by adults at the Gospel.',
    '15-18': 'The Sign of the Cross confesses the Trinity and the Incarnation (CCC 232–234). It is a creed in one gesture.',
  },
  'first-reconciliation': {
    '2-4': 'This sacrament is not for this age. Teach sorry and forgiveness at home only.',
    '5-7': 'If the parish is preparing them, rehearse the place and the greeting, not a script of sins.',
    '8-11': 'Walk through the shape of the rite: welcome, Scripture, confession, counsel, penance, absolution, praise. Use the parish text.',
    '12-14': 'If they were prepared earlier and have stopped going, invite without a cross-examination.',
    '15-18': 'Offer a fresh start before confirmation or a retreat. You do not need the list of their sins in order to drive them there.',
  },
  'first-communion': {
    '2-4': 'They may come forward for a blessing if that is your parish’s custom. Do not give them the host to “practice.”',
    '5-7': 'Teach that the host is Jesus, truly, in a sentence. Wonder is the right register (CCC 1373–1381).',
    '8-11': 'Practice reverence: genuflection, the fast your parish asks, and what to do with their hands. Answer “how” with “the Church believes Jesus keeps his word.”',
    '12-14': 'If belief is shaky, do not mock. Read CCC 1378–1379 and go to Mass anyway.',
    '15-18': 'Talk about sacramental communion and communion with the Church (CCC 1396–1401), including why the Church’s discipline on who receives is an act of honesty.',
  },
  confirmation: {
    '2-4': 'Not this sacrament’s age. They can pray “Come, Holy Spirit” in those three words.',
    '5-7': 'Tell them the Holy Spirit is God, the gift Jesus promised. No curriculum.',
    '8-11': 'If a sibling is preparing, let this child ask one question of the candidate.',
    '12-14': 'Confirmation strengthens baptismal grace (CCC 1303). Help them choose a sponsor who actually practices the faith.',
    '15-18': 'Treat preparation as adult catechesis: the creed, the sacraments, and a work of mercy. A sponsor is not a formality.',
  },
  mary: {
    '2-4': 'A picture of Mary holding Jesus. “She is Jesus’ mother, and she loves us.” The Hail Mary can be the first line only.',
    '5-7': 'Learn the Hail Mary from the library, a line a week if needed.',
    '8-11': 'Distinguish honor of Mary from worship of God (CCC 971). Visit an image and say one decade if they are ready.',
    '12-14': 'Answer “why pray to Mary?” with her intercession, not with a claim that she replaces Jesus.',
    '15-18': 'Read CCC 484–511 and 963–975. The Marian dogmas guard who Jesus is. Invite questions about the Assumption and the Immaculate Conception without improvising history.',
  },
  'saint-week': {
    '2-4': 'One picture, one kind act the saint is known for, no martyrdom narrative.',
    '5-7': 'The roster’s role and feast date are enough. Do not add a miracle the library does not record.',
    '8-11': 'Read the age profile in this app. Ask which part they could imitate this week.',
    '12-14': 'If the saint died for the faith, say that they were killed and that the Church honors their courage. Skip graphic detail.',
    '15-18': 'Use the profile’s notes, including when a story is legend or when the calendar rank changed. Truth helps devotion.',
  },
  screens: {
    '2-4': 'No personal screen during prayer. You put yours in another room first.',
    '5-7': 'A basket by the door for devices at meal prayer. Keep the rule shorter than the argument.',
    '8-11': 'Sunday is a day of the Eucharist and of rest (CCC 2184–2188). Choose one hour without a screen and fill it on purpose.',
    '12-14': 'Negotiate the hour with them. A rule they helped shape is more likely to be kept. Do not read their messages as a surprise.',
    '15-18': 'Talk about attention as a moral power. Ask what they want their Sunday to be for, then agree a boundary you will also keep.',
  },
  death: {
    '2-4': '“They died, and we ask God to hold them.” Do not say they are only sleeping. Stay close. No details of the body.',
    '5-7': 'Use the words died and heaven carefully. Answer the next question and stop. A funeral is optional and should be explained first.',
    '8-11': 'The Church prays for the dead at Mass (CCC 1030–1032, 1680–1690). Visit a grave or light a candle if that helps.',
    '12-14': 'Let anger and fear be spoken. Do not correct grief into a lesson. Offer a Mass intention.',
    '15-18': 'Read CCC 1005–1014 with them if they ask what the Church believes about dying. Judgment, mercy, and the resurrection belong in the same conversation.',
  },
  forgiveness: {
    '2-4': 'Help them say sorry and then play again. You go first when you are the one who snapped.',
    '5-7': 'Forgiveness is not pretending it was fine. Name the hurt in one sentence, then the repair.',
    '8-11': 'Distinguish forgiving from trusting someone with the same job tomorrow. Both can be true (CCC 2842–2845).',
    '12-14': 'Do not force a public apology that humiliates. Private repair is real.',
    '15-18': 'Talk about enemies and the hard saying in the Gospel without pretending it is easy. Mercy is a decision before it is a feeling.',
  },
  bible: {
    '2-4': 'One picture Bible page. You read four sentences. They point at Jesus.',
    '5-7': 'The same story three nights. Questions can wait until the third time.',
    '8-11': 'Show a Catholic Bible’s table of contents. Find the Sunday Gospel citation together.',
    '12-14': 'Teach that the Church reads Scripture in the liturgy and in the creed, not as a private code (CCC 101–119).',
    '15-18': 'Introduce a study Bible or the Catechism’s sections on Scripture. Encourage them to bring a difficulty to you rather than to an anonymous argument.',
  },
  'holy-days': {
    '2-4': 'If you go to Mass, keep the same gentle pattern as Sunday. Do not explain obligation.',
    '5-7': 'Say the name of the day and one reason it matters: Christmas, Mary, the apostles, or All Saints.',
    '8-11': 'Look at the calendar in this app and at your diocese’s list. The USCCB dates here are not automatically the England & Wales list.',
    '12-14': 'Explain holy days of obligation as days the Church asks us to be at Mass (CCC 2042, 2180). Note when a U.S. conference abrogates a day that falls on Saturday or Monday.',
    '15-18': 'Compare the general law with the local calendar before you argue about whether a day “counts.” When in doubt, go to Mass.',
  },
  vocations: {
    '2-4': '“God loves you.” That is the whole talk.',
    '5-7': 'Point out people who serve: parents, priests, religious, teachers. No pressure to pick.',
    '8-11': 'Every Christian has a vocation to holiness (CCC 2013). Marriage, priesthood, and religious life are ways of living it.',
    '12-14': 'Ask what they love to give, not what they will “be.” Shut down teasing about priesthood or religious life.',
    '15-18': 'Offer a conversation with a priest or religious if they are curious, and silence if they are not. Read CCC 914–933 and 1601–1654 only at their pace.',
  },
  purity: {
    '2-4': 'Teach the names of private body parts and that their body is their own. No sexual detail.',
    '5-7': '“Some clothes and touches are only for private, and you can always tell a parent.” Keep it calm.',
    '8-11': 'Modesty is about dignity, not shame (CCC 2521–2524). Answer the question they asked, not a future one.',
    '12-14': 'Speak of chastity as a virtue that protects friendship and their future (CCC 2337–2347). No surveillance disguised as trust.',
    '15-18': 'Be direct about pornography, consent, and the Church’s teaching on sex inside marriage (CCC 2351–2359). Offer a way back through confession without a speech.',
  },
  'social-teaching': {
    '2-4': 'Share a snack on purpose. Name it as kindness.',
    '5-7': 'Choose one can for a food collection they can carry.',
    '8-11': 'The works of mercy are concrete. Pick one corporal work this month (CCC 2447).',
    '12-14': 'The Church’s social teaching begins with the dignity of the person (CCC 1928–1933). Argue a news story from that, not from a party.',
    '15-18': 'Read CCC 2401–2463 on the human vocation and economic life if they are ready. Ask where your own household spends money.',
  },
  'faith-hard': {
    '2-4': 'If they are frightened, hold them. Do not solve God in the dark.',
    '5-7': '“I do not know” is allowed. Then pray one line and leave a light on if they need it.',
    '8-11': 'Write the question down. Find a Catechism paragraph later. Do not invent an answer tonight.',
    '12-14': 'Doubt is not treason. Stay at Mass with them while the question is open.',
    '15-18': 'Offer a serious book, a priest, or a campus minister. Your calm matters more than a winning argument (CCC 153–165).',
  },
  sacramentals: {
    '2-4': 'A cross in the room and holy water on the forehead, if they like the water. No scary explanations.',
    '5-7': 'Bless their bed with the Sign of the Cross. A medal is a reminder, not a charm.',
    '8-11': 'Sacramentals prepare us for the sacraments (CCC 1667–1673). They are not magic.',
    '12-14': 'If friends mock a medal, talk about witness without daring them to be conspicuous.',
    '15-18': 'Distinguish popular devotion from superstition (CCC 2111). Keep what leads to the liturgy; drop what replaces it.',
  },
  'ordinary-time': {
    '2-4': 'Green means “growing.” A plant on the table is the lesson.',
    '5-7': 'One Gospel story a week from the app, the same night each week.',
    '8-11': 'Ordinary Time is the longer school of Jesus’ words. Do not fill it with extra programs if Sunday is already hard.',
    '12-14': 'Holiness is mostly Tuesdays (CCC 2013–2015). Ask what a hidden duty looks like this month.',
    '15-18': 'Use Ordinary Time for a slow read of one Gospel, beside the Sunday citations, rather than a burst before a feast.',
  },
  'daily-plan': {
    '2-4': 'Do only the prayer line. The rest can wait until they are older.',
    '5-7': 'Prayer plus one activity. Ten minutes is a full success.',
    '8-11': 'Use the four marks (prayer, learning, virtue, talk) as a menu, not a score.',
    '12-14': 'Let them lead one of the four. There is no streak to protect.',
    '15-18': 'Show them the plan and ask which part they will own. A short honest day beats a performed long one.',
  },
};

const GUIDE_FILE_KEY = {
  '01-why-family-prayer.md': 'prayer',
  '02-sunday-mass-with-children.md': 'sunday-mass',
  '03-examination-of-conscience-kids.md': 'reconciliation',
  '04-advent-wreath-home.md': 'advent',
  '05-lent-with-family.md': 'lent',
  '06-easter-joy-home.md': 'easter',
  '07-teaching-sign-of-cross.md': 'sign-of-cross',
  '08-first-reconciliation-prep.md': 'first-reconciliation',
  '09-first-communion-prep.md': 'first-communion',
  '10-confirmation-family.md': 'confirmation',
  '11-mary-in-family-life.md': 'mary',
  '12-saint-of-the-week.md': 'saint-week',
  '13-screen-time-and-sabbath.md': 'screens',
  '14-talking-about-death.md': 'death',
  '15-forgiveness-at-home.md': 'forgiveness',
  '16-bible-at-home.md': 'bible',
  '17-holy-days-of-obligation.md': 'holy-days',
  '18-vocations-conversation.md': 'vocations',
  '19-purity-and-modesty.md': 'purity',
  '20-social-teaching-kids.md': 'social-teaching',
  '21-when-faith-is-hard.md': 'faith-hard',
  '22-sacramentals-home.md': 'sacramentals',
  '23-ordinary-time-growth.md': 'ordinary-time',
  '24-daily-plan-how-to.md': 'daily-plan',
};

function writeGuides() {
  const dir = path.join(content, 'parent-guidance');
  const files = fs.readdirSync(dir).filter((name) => name.endsWith('.md'));
  let count = 0;
  for (const name of files) {
    const parsed = parseMd(path.join(dir, name));
    const key = GUIDE_FILE_KEY[name];
    if (!key || !GUIDE_COACHING[key]) {
      throw new Error(`No age coaching mapped for parent guide ${name}`);
    }
    const coaching = GUIDE_COACHING[key];
    for (const age of AGES) {
      const practice = AGE_PRACTICE[age];
      write(
        path.join(dir, age, name),
        fm(
          {
            id: `${parsed.data.id}-${age}`,
            title: `${parsed.data.title} (${practice.label})`,
            topic: parsed.data.topic,
            age_group: age,
            ages: [age],
            season_tags: parsed.data.season_tags || ['all'],
            ccc_refs: parsed.data.ccc_refs || [],
            sources: [...(parsed.data.sources || []), 'Age-specific parent coaching; approved_draft'],
            review_status: 'approved_draft',
          },
          `# ${parsed.data.title}\n\nFor parents of ${practice.label}. The shared article remains in the library. This page changes the coaching, not the doctrine.\n\n## What to do at this age\n${coaching[age]}\n\n## How to sit with them\n${practice.steps.map((step, index) => `${index + 1}. ${step}`).join('\n')}\n\n## Stay inside the Church’s teaching\nThe Catechism numbers on the shared article still govern this page: ${(parsed.data.ccc_refs || []).join(', ') || 'see the shared article'}. If a question goes past them, say so and ask a priest or catechist. This app does not replace them.\n`,
        ),
      );
      count += 1;
    }
  }
  return count;
}

function writeFeasts() {
  const dir = path.join(content, 'feast-days');
  const files = fs.readdirSync(dir).filter((name) => name.endsWith('.md'));
  const movable = {
    'ash-wednesday': ['2026-02-18', '2027-02-10', '2028-03-01'],
    easter: ['2026-04-05', '2027-03-28', '2028-04-16'],
    'ascension-thu': ['2026-05-14', '2027-05-06', '2028-05-25'],
    'ascension-sun': ['2026-05-17', '2027-05-09', '2028-05-28'],
    pentecost: ['2026-05-24', '2027-05-16', '2028-06-04'],
    'corpus-christi': ['2026-06-07', '2027-05-30', '2028-06-18'],
    'sacred-heart': ['2026-06-12', '2027-06-04', '2028-06-23'],
    'divine-mercy': ['2026-04-12', '2027-04-04', '2028-04-23'],
  };
  let count = 0;
  for (const name of files) {
    const parsed = parseMd(path.join(dir, name));
    const feastId = parsed.data.feast_id;
    const dates = movable[feastId];
    const dateLine = dates
      ? `USCCB dates: Year A ${dates[0]}; Year B ${dates[1]}; Year C ${dates[2]}.`
      : `This celebration’s sample date in the Year B file is ${parsed.data.feast_date}. Fixed dates follow the General Roman Calendar; confirm transfers in the year you have open.`;
    for (const age of AGES) {
      const practice = AGE_PRACTICE[age];
      write(
        path.join(dir, age, name),
        fm(
          {
            id: `${parsed.data.id}-${age}`,
            feast_id: feastId,
            feast_date: dates ? dates[0] : parsed.data.feast_date,
            title: `${parsed.data.title} (${practice.label})`,
            age_group: age,
            ages: [age],
            scripture_refs: parsed.data.scripture_refs || [],
            ccc_refs: parsed.data.ccc_refs || [],
            sources: [...(parsed.data.sources || []), 'USCCB calendars 2026, 2027, and 2028 where the date moves'],
            review_status: 'approved_draft',
          },
          `# ${parsed.data.title}\n\n${dateLine}\n\n## For ${practice.label}\n${practice.steps.map((step, index) => `${index + 1}. ${step}`).join('\n')}\n\n## Keep\nUse the prayer texts already in the library. If this feast remembers a martyr, say that they died for Christ and omit wounds and blood, especially under age 12.\n\nEngland & Wales may keep a different obligation or transfer. The dates above are the U.S. calendar.\n`,
        ),
      );
      count += 1;
    }
  }
  return count;
}

function writeSeasonProgrammes() {
  const base = [
    ['advent', 'Advent', 'Watch and prepare', '2026-11-29', '2026-12-24', '2025-11-30 to 2025-12-24', '2026-11-29 to 2026-12-24', '2027-11-28 to 2027-12-24'],
    ['christmas', 'Christmas', 'The Word made flesh', '2026-12-25', '2027-01-10', '2025-12-25 to 2026-01-11', '2026-12-25 to 2027-01-10', '2027-12-25 to 2028-01-09'],
    ['ordinary-1', 'Ordinary Time', 'The teaching of the Lord', '2027-01-11', '2027-02-09', '2026-01-12 to 2026-02-17', '2027-01-11 to 2027-02-09', '2028-01-10 to 2028-02-29'],
    ['lent', 'Lent', 'Turn back to the Lord', '2027-02-10', '2027-03-27', '2026-02-18 to 2026-04-04', '2027-02-10 to 2027-03-27', '2028-03-01 to 2028-04-15'],
    ['easter', 'Easter', 'The Lord is risen', '2027-03-28', '2027-05-16', '2026-04-05 to 2026-05-24', '2027-03-28 to 2027-05-16', '2028-04-16 to 2028-06-04'],
    ['ordinary-2', 'Ordinary Time', 'The teaching of the Lord', '2027-05-17', '2027-11-27', '2026-05-25 to 2026-11-28', '2027-05-17 to 2027-11-27', '2028-06-05 to 2028-12-02'],
  ];
  let count = 0;
  for (const [slug, season, theme, start, end, a, b, c] of base) {
    for (const age of AGES) {
      const practice = AGE_PRACTICE[age];
      write(
        path.join(content, 'liturgical-seasons', age, `${slug}.md`),
        fm(
          {
            id: `season-${slug}-${age}`,
            season,
            title: `${season} with ${practice.label}`,
            theme,
            age_group: age,
            ages: [age],
            ccc_refs: ['1163-1173'],
            sources: ['Universal Norms on the Liturgical Year and the Calendar', 'USCCB calendars 2026, 2027, 2028'],
            review_status: 'approved_draft',
          },
          `# ${season} — ${practice.label}\n\n**Theme:** ${theme}\n\nDates from the USCCB calendars in this library:\n- Year A: ${a}\n- Year B: ${b}\n- Year C: ${c}\n\nThe sample dates on the shared season file (${start} → ${end}) are Year B. Open the year in Settings to follow another cycle.\n\n## Household practice\n${practice.steps.map((step, index) => `${index + 1}. ${step}`).join('\n')}\n\n## Each week\nGo to Sunday Mass. Read that Sunday’s Mass companion for this age. One virtue act. One traditional prayer from the library.\n\nEngland & Wales may observe different obligations. These spans are the U.S. calendar.\n`,
        ),
      );
      count += 1;
    }
  }
  return count;
}

function monthTheme(isoMonth) {
  const month = Number(isoMonth.slice(5, 7));
  if (month === 12) return ['Advent and Christmas', 'Prepare the way of the Lord', 'Is 40:3'];
  if (month === 1) return ['Christmas and the hidden life', 'God has come near', 'Lk 2:16'];
  if (month === 2 || month === 3) return ['Lent’s turn', 'Return to the Lord', 'Jl 2:12'];
  if (month === 4) return ['The Passion and Easter', 'Christ is risen', 'Lk 24:6'];
  if (month === 5 || month === 6) return ['Easter and the Spirit', 'The Church is sent', 'Acts 2:1-4'];
  return ['Ordinary Time', 'Grow in the Lord’s teaching', 'Mk 1:15'];
}

function writeMonthly() {
  const spans = [
    ['A', '2025-12', '2026-11'],
    ['B', '2026-12', '2027-11'],
    ['C', '2027-12', '2028-11'],
  ];
  let count = 0;
  for (const [cycle, from, to] of spans) {
    let cursor = `${from}-01`;
    const end = `${to}-01`;
    while (cursor <= end) {
      const year = Number(cursor.slice(0, 4));
      const month = Number(cursor.slice(5, 7));
      const [title, theme, scripture] = monthTheme(cursor);
      for (const age of AGES) {
        const practice = AGE_PRACTICE[age];
        const id = `monthly-${cursor.slice(0, 7)}-${age}`;
        write(
          path.join(content, 'monthly-challenges', age, `${cursor.slice(0, 7)}.md`),
          fm(
            {
              id,
              title: `Monthly Challenge: ${title}`,
              theme,
              month,
              year,
              year_cycle: cycle,
              age_group: age,
              ages: [age],
              scripture_refs: [scripture],
              ccc_refs: ['2221-2231'],
              sources: [`USCCB liturgical year ${cycle}`],
              review_status: 'approved_draft',
            },
            `# ${title} (${cursor.slice(0, 7)}, Year ${cycle})\n\n**Theme:** ${theme}\n**Citation:** ${scripture}\n\n## For ${practice.label}\n${practice.steps.map((step, index) => `${index + 1}. ${step}`).join('\n')}\n\n## This month’s challenge\n${
              age === '2-4'
                ? 'One repeated gesture at the same time each day: the Sign of the Cross, a candle, or a shared snack offered to God.'
                : age === '5-7'
                  ? 'A jar or a paper chain. Add one link only on days you really prayed or were kind.'
                  : age === '8-11'
                    ? 'Four Sundays, four sentences in a notebook, each tied to that Sunday’s Gospel citation.'
                    : age === '12-14'
                      ? 'One hidden work of mercy each week, chosen by the young person and not posted anywhere.'
                      : 'A monthly examen using CCC 2221–2231: how this house taught the faith, and what should change.'
            }\n\n## Check-in\n1. What did we actually do?\n2. Where did we meet Christ?\n3. What will we carry into next month?\n`,
          ),
        );
        count += 1;
      }
      const nextMonth = month === 12 ? 1 : month + 1;
      const nextYear = month === 12 ? year + 1 : year;
      cursor = `${nextYear}-${String(nextMonth).padStart(2, '0')}-01`;
    }
  }
  return count;
}

const companions = writeCalendarsAndMass();
const printables = writePrintables();
const guides = writeGuides();
const feasts = writeFeasts();
const seasons = writeSeasonProgrammes();
const monthly = writeMonthly();
console.log({ companions, printables, guides, feasts, seasons, monthly });
