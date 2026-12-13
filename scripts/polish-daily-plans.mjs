/**
 * Rewrites daily-plan prose for families. Keeps the front matter and the
 * lines the catalog parser reads: Virtue, Action, Prayer day index, Virtue week.
 * Does not invent a Gospel citation. Skips a file if the week or prayer day
 * cannot be read from what is already there.
 */
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const dir = path.join(root, 'content', 'content', 'daily-plan');

function frontMatter(text) {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return null;
  const data = {};
  for (const line of match[1].split('\n')) {
    const pair = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (!pair) continue;
    data[pair[1]] = pair[2].replace(/^"|"$/g, '').trim();
  }
  return { raw: match[0].endsWith('\n') ? match[0] : `${match[0]}\n`, data, body: text.slice(match[0].length) };
}

function prettyDate(iso) {
  const [year, month, day] = iso.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date);
}

function cycleFor(data) {
  if (data.year_cycle) return data.year_cycle;
  const date = data.date;
  if (date >= '2025-11-30' && date <= '2026-11-28') return 'A';
  if (date >= '2026-11-29' && date <= '2027-11-27') return 'B';
  if (date >= '2027-11-28' && date <= '2028-12-02') return 'C';
  return 'outside';
}

let written = 0;
let skipped = 0;
for (const name of fs.readdirSync(dir).filter((item) => item.endsWith('.md'))) {
  const full = path.join(dir, name);
  const text = fs.readFileSync(full, 'utf8');
  const parsed = frontMatter(text);
  if (!parsed) {
    skipped += 1;
    continue;
  }
  if (parsed.data.review_status === 'verified') {
    skipped += 1;
    continue;
  }
  const { body } = parsed;
  const virtueRaw = body.match(/\*\*Virtue:\*\*\s*(.+)/)?.[1]?.trim() ?? '';
  const virtue = virtueRaw.replace(/\s*\(week\s+\d+\)\s*$/i, '').trim();
  const action = body.match(/\*\*Action:\*\*\s*(.+)/)?.[1]?.trim() || (virtue ? `One concrete act of ${virtue} in the household today.` : '');
  const week =
    body.match(/Virtue week:\s*(\d+)/)?.[1] ||
    body.match(/\(week\s+(\d+)\)/i)?.[1] ||
    body.match(/virtue week\s+(\d+)/i)?.[1] ||
    body.match(/printable week\s+(\d+)/i)?.[1] ||
    '';
  const prayer =
    body.match(/Prayer day index:\s*(\d+)/)?.[1] ||
    body.match(/day index\s+(\d+)/i)?.[1] ||
    body.match(/\bday\s+(\d+)/i)?.[1] ||
    parsed.data.day_index ||
    '';
  let original = '';
  try {
    original = execSync(`git show HEAD:content/content/daily-plan/${name}`, { encoding: 'utf8' });
  } catch {
    original = '';
  }
  const fact = `${original}\n${body}`;
  const gospel = fact.match(/Gospel citation:?\s+([^.)\n]+)/)?.[1]?.trim() ?? '';
  const namedMass = fact.match(/Sunday Mass companion\s+([^(\n]+?)\s*(?:\(|,|\n|$)/)?.[1]?.trim() ?? '';
  const alreadyMass = body.match(/Today’s Mass in this library:\s+([^\n.]+)/)?.[1]?.trim() ?? '';
  const mass = namedMass || (/child|for the/i.test(alreadyMass) ? '' : alreadyMass);
  const weekday = fact
    .split(/\n\n/)
    .map((part) => part.replace(/\s+/g, ' ').trim())
    .find((part) => part.includes('Weekday Cycle') && !part.startsWith('#'));
  const cycle = cycleFor(parsed.data);
  if (!virtue || !action || !week || !prayer || !cycle || !parsed.data.date) {
    skipped += 1;
    console.log('skip', name, { virtue, week, prayer, cycle });
    continue;
  }
  const massLine = mass && !/^[a-z0-9-]+$/.test(mass)
    ? `Today’s Mass in this library: ${mass}.`
    : 'If this date is a Sunday in the open cycle, open that Sunday’s Mass companion for the child’s age.';
  const gospelLine = gospel
    ? `Gospel citation: ${gospel}. The verse is not printed in this app.`
    : 'Where the Mass companion names a reading, it is a citation. The text stays in a Bible you own.';
  const next = `${parsed.raw}
# ${prettyDate(parsed.data.date)}

${cycle === 'outside' ? 'This date sits outside the Sunday cycles stored in this library. Saints with this month and day are still on the roster. If you open a plan here, still use the child’s age for the prayer and the sheet.' : `This is the household plan for Sunday cycle ${cycle}. Open the prayer, the Mass companion, the quiz, and the sheet for the child’s age. The Church’s teaching does not change with the age. The activity does.`}

${weekday ? `${weekday}\n\n` : ''}## Parents: do this today

Pray the prompt already written for this child’s age. The prompts cover days 1–365 and restart at Advent.

${massLine}
${gospelLine}

**Virtue:** ${virtue}
**Action:** ${action}

Then use this week’s quiz and sheet at the child’s age. Ages 2–4 colour a simple plate. Ages 5–7 trace a word and draw one picture. Ages 8–11 finish a puzzle sheet. Ages 12–14 answer a worksheet. Ages 15–18 write in a prayer journal. A teen does not receive a colouring page for this week.

## Links
- Prayer day index: ${prayer}
- Virtue week: ${week}
- Sunday cycle: ${cycle === 'outside' ? 'none — this date is between cycles' : cycle}
`;
  fs.writeFileSync(full, next);
  written += 1;
}
console.log({ written, skipped });
