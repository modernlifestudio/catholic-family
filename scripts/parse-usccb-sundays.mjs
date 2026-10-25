/**
 * Extract Sunday citations from a local text rendering of the USCCB liturgical calendar.
 * Stores dates, ranks, colours, Lectionary numbers, and scripture references only.
 * Does not copy the calendar's prose or full Scripture text.
 *
 * Usage: node scripts/parse-usccb-sundays.mjs <text-file> <start> <end> <cycle> <out.json>
 */
import fs from 'node:fs';

const [file, start, end, cycle, outPath] = process.argv.slice(2);
if (!file || !start || !end || !cycle || !outPath) {
  console.error('Usage: node scripts/parse-usccb-sundays.mjs <text> <start> <end> <A|C> <out.json>');
  process.exit(1);
}

const MONTHS = {
  JANUARY: 1,
  FEBRUARY: 2,
  MARCH: 3,
  APRIL: 4,
  MAY: 5,
  JUNE: 6,
  JULY: 7,
  AUGUST: 8,
  SEPTEMBER: 9,
  OCTOBER: 10,
  NOVEMBER: 11,
  DECEMBER: 12,
};

const text = fs.readFileSync(file, 'utf8');
const lines = text.split(/\n/);

let year = null;
let month = null;
let lastDay = 0;
const blocks = [];

function seeMonth(name, y) {
  month = MONTHS[name];
  year = Number(y);
  lastDay = 0;
}

for (let i = 0; i < lines.length; i += 1) {
  const line = lines[i];
  const range = line.match(/NOVEMBER[–-]DECEMBER\s+(\d{4})/);
  const dual = line.match(
    /(?:^|\s)(JANUARY|FEBRUARY|MARCH|APRIL|MAY|JUNE|JULY|AUGUST|SEPTEMBER|OCTOBER|NOVEMBER|DECEMBER)\s+(\d{4})\b/,
  );
  if (range) {
    seeMonth('NOVEMBER', range[1]);
  } else if (dual && line.trim().startsWith(dual[1])) {
    seeMonth(dual[1], dual[2]);
  }

  const sun = line.match(/(?:^|\s)(\d{1,2})\s+SUN\s+(.+)$/);
  if (!sun || !year || !month) continue;
  const day = Number(sun[1]);
  if (month === 11 && day < lastDay) {
    month = 12;
  }
  lastDay = day;
  const iso = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  const chunk = [line.trim()];
  for (let j = i + 1; j < lines.length && j < i + 12; j += 1) {
    const next = lines[j];
    if (/^\d{1,2}\s+(Mon|Tue|Wed|Thu|Fri|Sat|SUN)\b/.test(next.trim())) break;
    if (/^(JANUARY|FEBRUARY|MARCH|APRIL|MAY|JUNE|JULY|AUGUST|SEPTEMBER|OCTOBER|NOVEMBER|DECEMBER)\b/.test(next.trim())) break;
    if (next.trim()) chunk.push(next.trim());
  }
  blocks.push({ iso, heading: sun[2].replace(/\s+/g, ' ').trim(), block: chunk.join(' ') });
}

function cleanTitle(heading) {
  return heading
    .replace(/\b(violet or rose|violet|white|green|red)\b.*$/i, '')
    .replace(/^USA:\s*/i, '')
    .replace(/OPRDINARY/g, 'ORDINARY')
    .replace(/\s+/g, ' ')
    .trim();
}

function colourOf(block) {
  if (/violet or rose/i.test(block)) return 'violet or rose';
  if (/\bred\b/i.test(block)) return 'red';
  if (/\bviolet\b/i.test(block)) return 'violet';
  if (/\bwhite\b/i.test(block)) return 'white';
  if (/\bgreen\b/i.test(block)) return 'green';
  return '';
}

function rankOf(block, title) {
  if (/Solemnity/i.test(block) || /CHRIST, KING|EPIPHANY|PENTECOST|TRINITY|BODY AND BLOOD|EASTER SUNDAY|ALL SAINTS|ASCENSION/i.test(title)) {
    if (/PALM SUNDAY/i.test(title)) return 'Sunday';
    if (/EASTER SUNDAY|EPIPHANY|PENTECOST|TRINITY|BODY AND BLOOD|ALL SAINTS|ASCENSION|CHRIST, KING/i.test(title)) return 'Solemnity';
  }
  if (/^\s*Feast\b/m.test(block) || /\bFeast\b/.test(block)) {
    if (/HOLY FAMILY|BAPTISM|TRANSFIGURATION/i.test(title)) return 'Feast';
  }
  return 'Sunday';
}

function seasonOf(title) {
  const t = title.toUpperCase();
  if (t.includes('ADVENT')) return 'Advent';
  if (t.includes('HOLY FAMILY') || t.includes('EPIPHANY') || t.includes('BAPTISM')) return 'Christmas';
  if (t.includes('LENT') || t.includes('PALM')) return 'Lent';
  if (t.includes('EASTER') || t.includes('ASCENSION') || t.includes('PENTECOST')) return 'Easter';
  return 'Ordinary Time';
}

const ORDINALS = {
  FIRST: 1,
  SECOND: 2,
  THIRD: 3,
  FOURTH: 4,
  FIFTH: 5,
  SIXTH: 6,
  SEVENTH: 7,
  EIGHTH: 8,
  NINTH: 9,
  TENTH: 10,
  ELEVENTH: 11,
  TWELFTH: 12,
  THIRTEENTH: 13,
  FOURTEENTH: 14,
  FIFTEENTH: 15,
  SIXTEENTH: 16,
  SEVENTEENTH: 17,
  EIGHTEENTH: 18,
  NINETEENTH: 19,
  TWENTIETH: 20,
  'TWENTY-FIRST': 21,
  'TWENTY-SECOND': 22,
  'TWENTY-THIRD': 23,
  'TWENTY-FOURTH': 24,
  'TWENTY-FIFTH': 25,
  'TWENTY-SIXTH': 26,
  'TWENTY-SEVENTH': 27,
  'TWENTY-EIGHTH': 28,
  'TWENTY-NINTH': 29,
  THIRTIETH: 30,
  'THIRTY-FIRST': 31,
  'THIRTY-SECOND': 32,
  'THIRTY-THIRD': 33,
  'THIRTY-FOURTH': 34,
};

function sundayId(title, iso) {
  const y = iso.slice(0, 4);
  const t = title.toUpperCase();
  const ord = (label) => {
    const key = Object.keys(ORDINALS)
      .sort((a, b) => b.length - a.length)
      .find((name) => t.includes(`${name} ${label}`));
    return key ? ORDINALS[key] : null;
  };
  if (t.includes('ADVENT')) return `advent-${ord('SUNDAY OF ADVENT')}-${y}`;
  if (t.includes('LENT')) return `lent-${ord('SUNDAY OF LENT')}-${y}`;
  if (t.includes('PALM')) return `palm-sunday-${y}`;
  if (t.includes('EASTER SUNDAY OF THE RESURRECTION')) return `easter-${y}`;
  if (t.includes('SUNDAY OF EASTER')) return `easter-${ord('SUNDAY OF EASTER')}-${y}`;
  if (t.includes('ASCENSION')) return `ascension-sun-${y}`;
  if (t.includes('PENTECOST')) return `pentecost-${y}`;
  if (t.includes('TRINITY')) return `trinity-${y}`;
  if (t.includes('BODY AND BLOOD')) return `corpus-christi-${y}`;
  if (t.includes('HOLY FAMILY')) return `holy-family-${y}`;
  if (t.includes('EPIPHANY')) return `epiphany-${y}`;
  if (t.includes('BAPTISM')) return `baptism-lord-${y}`;
  if (t.includes('ALL SAINTS')) return `all-saints-${y}`;
  if (t.includes('TRANSFIGURATION')) return `transfiguration-${y}`;
  if (t.includes('CHRIST')) return `christ-king-${y}`;
  if (t.includes('ORDINARY')) return `ot-${ord('SUNDAY')}-${y}`;
  return `sunday-${iso}`;
}

function tidyRef(ref) {
  return ref
    .replace(/^(Day:|Solemnity|Feast|or rose|or, in Year [ABC],?|Year [ABC],)\s+/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function readingsOf(block) {
  let source = block;
  if (block.includes('Day:')) source = block.slice(block.indexOf('Day:'));
  else if (cycle === 'C' && /or,\s*in Year C/i.test(block)) source = block.slice(block.search(/or,\s*in Year C/i));
  else source = block.split(/or,\s*in Year [ABC]/i)[0];
  const primary = source.split(/or,\s*for Year A/i)[0];
  const sets = [];
  const re = /([0-9]?\s?[A-Z][^()]{4,}?)\s*\((\d+[A-Z]?)\)/g;
  let match;
  while ((match = re.exec(primary))) {
    const parts = match[1]
      .split('/')
      .map((part) => part.replace(/\s+/g, ' ').replace(/^.*\b(?:green|white|violet|red)\b\s*/i, '').trim())
      .filter((part) => /[A-Za-z]/.test(part) && /\d/.test(part));
    if (parts.length >= 3) {
      sets.push({ parts, lectionary: match[2] });
    } else if (parts.length === 1) {
      sets.push({ parts, lectionary: match[2], partial: true });
    }
  }
  const full = sets.filter((set) => !set.partial);
  const chosen = full[0];
  if (!chosen) return { first: '', second: '', gospel: '', lectionary: null, extra: '' };
  const parts = chosen.parts.map(tidyRef);
  // Palm Sunday lists the procession gospel (Lectionary 37) before the Mass readings (38).
  const processionSet = sets.find(
    (set) => set.partial && set.parts.length === 1 && String(Number(chosen.lectionary) - 1) === String(set.lectionary),
  );
  if (processionSet && /PALM|PASSION/i.test(block)) {
    return {
      procession: tidyRef(processionSet.parts[0]),
      first: parts[0],
      second: parts[1],
      gospel: parts.slice(2).join(' / '),
      lectionary: chosen.lectionary,
      extra: `Procession Gospel is Lectionary ${processionSet.lectionary}.`,
    };
  }
  if (parts.length >= 4) {
    return {
      procession: parts[0],
      first: parts[1],
      second: parts[2],
      gospel: parts.slice(3).join(' / '),
      lectionary: chosen.lectionary,
      extra: sets[1] ? `Earlier citation in the same entry: (${sets[0].lectionary}).` : '',
    };
  }
  return {
    first: tidyRef(parts[0]),
    second: tidyRef(parts[1]),
    gospel: tidyRef(parts.slice(2).join(' / ')),
    lectionary: chosen.lectionary,
    extra: '',
  };
}

const sundays = [];
const skipped = [];
for (const item of blocks) {
  if (item.iso < start || item.iso > end) continue;
  const title = cleanTitle(item.heading);
  const readings = readingsOf(item.block);
  const row = {
    id: sundayId(title, item.iso),
    date: item.iso,
    title: title.replace(/\bOPRDINARY\b/, 'ORDINARY').replace(/\s+/g, ' '),
    season: seasonOf(title),
    rank: rankOf(item.block, title),
    color: colourOf(item.block),
    lectionary: readings.lectionary,
    readings: {
      first: readings.first,
      second: readings.second,
      gospel: readings.gospel,
      ...(readings.procession ? { procession: readings.procession } : {}),
    },
    notes: readings.extra,
    sources: [
      cycle === 'A' ? 'USCCB Liturgical Calendar 2026' : 'USCCB Liturgical Calendar 2028',
      cycle === 'A' ? 'https://www.usccb.org/resources/2026cal.pdf' : 'https://www.usccb.org/resources/2028cal.pdf',
    ],
  };
  if (!row.readings.first || !row.readings.gospel) skipped.push({ ...row, block: item.block });
  sundays.push(row);
}

// USCCB prints the transferred Ascension / Easter 7 Sunday as a table row, not "17 SUN".
const ascensionTable = text.match(
  /All Other U\.S\. Ecclesiastical Provinces:\s*(\d{1,2})\s+Solemnity\s+(Acts 1:1-11\/Eph 1:17-23\/Mt 28:16-20)\s*\((\d+)\)\s*\|\s*SUN SUN/i,
);
if (ascensionTable) {
  const day = ascensionTable[1];
  const may = sundays.find((row) => row.date.endsWith('-05-10'));
  const yearNum = may ? may.date.slice(0, 4) : start.slice(0, 4);
  const iso = `${yearNum}-05-${day.padStart(2, '0')}`;
  if (!sundays.some((row) => row.date === iso)) {
    sundays.push({
      id: `ascension-sun-${yearNum}`,
      date: iso,
      title: 'The Ascension of the Lord',
      season: 'Easter',
      rank: 'Solemnity',
      color: 'white',
      lectionary: Number(ascensionTable[3]),
      readings: { first: 'Acts 1:1-11', second: 'Eph 1:17-23', gospel: 'Mt 28:16-20' },
      notes:
        'Most U.S. provinces transfer the Ascension to this Sunday. The ecclesiastical provinces of Boston, Hartford, New York, Omaha, and Philadelphia keep the Ascension on Thursday and use the Seventh Sunday of Easter on this date (see the same USCCB calendar row).',
      sources: [
        cycle === 'A' ? 'USCCB Liturgical Calendar 2026' : 'USCCB Liturgical Calendar 2028',
        cycle === 'A' ? 'https://www.usccb.org/resources/2026cal.pdf' : 'https://www.usccb.org/resources/2028cal.pdf',
      ],
    });
  }
}

sundays.sort((a, b) => (a.date < b.date ? -1 : 1));
const byDate = new Map();
for (const row of sundays) {
  const prev = byDate.get(row.date);
  if (!prev) {
    byDate.set(row.date, row);
    continue;
  }
  const ascension = /ASCENSION/i.test(row.title) ? row : /ASCENSION/i.test(prev.title) ? prev : null;
  const other = ascension === row ? prev : row;
  if (!ascension) continue;
  ascension.notes = [
    ascension.notes,
    `Where the Ascension is kept on Thursday, this Sunday is ${other.title} (Lectionary ${other.lectionary}): ${other.readings.first} / ${other.readings.second} / ${other.readings.gospel}. Provinces of Boston, Hartford, New York, Omaha, and Philadelphia.`,
  ]
    .filter(Boolean)
    .join(' ');
  byDate.set(row.date, ascension);
}
sundays.length = 0;
sundays.push(...byDate.values());
sundays.sort((a, b) => (a.date < b.date ? -1 : 1));
const ids = new Set();
for (const row of sundays) {
  if (ids.has(row.id)) row.id = `${row.id}-b`;
  ids.add(row.id);
}

fs.mkdirSync(new URL('../content/shared/', import.meta.url), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify({ cycle, start, end, count: sundays.length, sundays }, null, 2));
console.log(cycle, sundays.length, 'sundays', skipped.length, 'missing readings');
for (const row of skipped) {
  console.log('\nMISSING', row.date, row.title);
  console.log(row.block.slice(0, 500));
}
if (sundays.length < 52 || skipped.length) process.exit(1);
