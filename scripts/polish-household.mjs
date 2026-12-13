/**
 * Rewrites age-specific household pages in place.
 * Front matter, including review_status, is kept byte-for-byte.
 * Files marked verified (Year B Mass companions) are skipped.
 */
import fs from 'node:fs';
import path from 'node:path';
import { load as yamlLoad } from 'js-yaml';
import { feastBody, guideBody, massBody, monthlyBody, printableBody, seasonBody } from './household-copy.mjs';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const content = path.join(root, 'content', 'content');
const AGES = ['2-4', '5-7', '8-11', '12-14', '15-18'];

function read(file) {
  return fs.readFileSync(file, 'utf8');
}

function split(raw) {
  const match = raw.match(/^(---\n[\s\S]*?\n---\n)([\s\S]*)$/);
  if (!match) throw new Error('missing front matter');
  return { head: match[1], body: match[2], data: yamlLoad(match[1].replace(/^---\n|\n---\n$/g, '')) ?? {} };
}

function writeBody(file, head, body) {
  fs.writeFileSync(file, `${head}${body.endsWith('\n') ? body : `${body}\n`}`);
}

function polishMass() {
  let changed = 0;
  let skipped = 0;
  for (const age of AGES) {
    const dir = path.join(content, 'mass-companions', age);
    if (!fs.existsSync(dir)) continue;
    for (const name of fs.readdirSync(dir).filter((item) => item.endsWith('.md'))) {
      const file = path.join(dir, name);
      const parsed = split(read(file));
      if (String(parsed.data.review_status) === 'verified') {
        skipped += 1;
        continue;
      }
      const note = parsed.body.match(/\*\*Calendar note:\*\*\s*(.+)/);
      const procession = parsed.body.match(/Procession Gospel:\s*(.+)/);
      writeBody(
        file,
        parsed.head,
        massBody({
          ...parsed.data,
          note: note ? note[1].trim() : '',
          procession: procession ? procession[1].trim() : '',
        }),
      );
      changed += 1;
    }
  }
  return { changed, skipped };
}

function polishPrintables() {
  let changed = 0;
  for (const age of AGES) {
    const dir = path.join(content, 'printables', age);
    for (const name of fs.readdirSync(dir).filter((item) => item.endsWith('.md'))) {
      const file = path.join(dir, name);
      const parsed = split(read(file));
      const scripture = (parsed.data.scripture_refs || [])[0] || '';
      const ccc = (parsed.data.ccc_refs || [])[0] || '';
      writeBody(
        file,
        parsed.head,
        printableBody({
          theme: parsed.data.theme || 'Faith',
          week: parsed.data.week_number,
          scripture,
          ccc,
          age,
        }),
      );
      changed += 1;
    }
  }
  return changed;
}

function polishGuides() {
  let changed = 0;
  for (const age of AGES) {
    const dir = path.join(content, 'parent-guidance', age);
    for (const name of fs.readdirSync(dir).filter((item) => item.endsWith('.md'))) {
      const file = path.join(dir, name);
      const parsed = split(read(file));
      const coaching = parsed.body.match(/## What to do at this age\n+([\s\S]*?)\n+## /);
      if (!coaching) throw new Error(`no coaching paragraph in ${file}`);
      const title = String(parsed.data.title || '').replace(/\s*\(Ages[^)]*\)\s*$/i, '');
      writeBody(
        file,
        parsed.head,
        guideBody({
          title,
          age,
          coaching: coaching[1].trim(),
          ccc: parsed.data.ccc_refs || [],
        }),
      );
      changed += 1;
    }
  }
  return changed;
}

function dateLineFrom(body, data) {
  const usccb = body.match(/USCCB dates:[^\n]+/);
  if (usccb) return usccb[0];
  const sample = body.match(/sample date in the Year B file is ([0-9-]+)/);
  if (sample) {
    return `This celebration’s sample date in the Year B file is ${sample[1]}. Fixed dates follow the General Roman Calendar; confirm a transfer in the year you have open.`;
  }
  return `Sample date in the library: ${data.feast_date}. Confirm a transfer in the year you have open.`;
}

function polishFeasts() {
  let changed = 0;
  for (const age of AGES) {
    const dir = path.join(content, 'feast-days', age);
    for (const name of fs.readdirSync(dir).filter((item) => item.endsWith('.md'))) {
      const file = path.join(dir, name);
      const parsed = split(read(file));
      writeBody(
        file,
        parsed.head,
        feastBody({
          feastId: parsed.data.feast_id,
          dateLine: dateLineFrom(parsed.body, parsed.data),
          age,
        }),
      );
      changed += 1;
    }
  }
  return changed;
}

function polishSeasons() {
  let changed = 0;
  const spans = {
    advent: ['2025-11-30 to 2025-12-24', '2026-11-29 to 2026-12-24', '2027-11-28 to 2027-12-24'],
    christmas: ['2025-12-25 to 2026-01-11', '2026-12-25 to 2027-01-10', '2027-12-25 to 2028-01-09'],
    'ordinary-1': ['2026-01-12 to 2026-02-17', '2027-01-11 to 2027-02-09', '2028-01-10 to 2028-02-29'],
    lent: ['2026-02-18 to 2026-04-04', '2027-02-10 to 2027-03-27', '2028-03-01 to 2028-04-15'],
    easter: ['2026-04-05 to 2026-05-24', '2027-03-28 to 2027-05-16', '2028-04-16 to 2028-06-04'],
    'ordinary-2': ['2026-05-25 to 2026-11-28', '2027-05-17 to 2027-11-27', '2028-06-05 to 2028-12-02'],
  };
  for (const age of AGES) {
    const dir = path.join(content, 'liturgical-seasons', age);
    for (const name of fs.readdirSync(dir).filter((item) => item.endsWith('.md'))) {
      const slug = name.replace(/\.md$/, '');
      const file = path.join(dir, name);
      const parsed = split(read(file));
      const [a, b, c] = spans[slug] || ['see the year file', 'see the year file', 'see the year file'];
      writeBody(
        file,
        parsed.head,
        seasonBody({
          slug,
          season: parsed.data.season,
          theme: parsed.data.theme,
          age,
          spans: { a, b, c },
        }),
      );
      changed += 1;
    }
  }
  return changed;
}

function polishMonthly() {
  let changed = 0;
  for (const age of AGES) {
    const dir = path.join(content, 'monthly-challenges', age);
    for (const name of fs.readdirSync(dir).filter((item) => item.endsWith('.md'))) {
      const file = path.join(dir, name);
      const parsed = split(read(file));
      const scripture = (parsed.data.scripture_refs || [])[0] || '';
      const ym = name.replace(/\.md$/, '');
      writeBody(
        file,
        parsed.head,
        monthlyBody({
          title: String(parsed.data.title || '').replace(/^Monthly Challenge:\s*/, ''),
          theme: parsed.data.theme,
          scripture,
          ym,
          cycle: parsed.data.year_cycle,
          age,
        }),
      );
      changed += 1;
    }
  }
  return changed;
}

const report = {
  mass: polishMass(),
  printables: polishPrintables(),
  guides: polishGuides(),
  feasts: polishFeasts(),
  seasons: polishSeasons(),
  monthly: polishMonthly(),
};
console.log(report);
