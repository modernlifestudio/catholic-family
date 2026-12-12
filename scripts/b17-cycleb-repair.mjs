// Build 17 Cycle B pool repair: rich virtue lessons for every age band and varied daily prompts
// for ages 2-4, 5-7, 12-14 and 15-18. Source text lives in content/b17/m1/. Idempotent.
import fs from 'node:fs';
import path from 'node:path';
import v1 from '../content/b17/m1/virtues-1.mjs';
import v2 from '../content/b17/m1/virtues-2.mjs';
import v3 from '../content/b17/m1/virtues-3.mjs';
import v4 from '../content/b17/m1/virtues-4.mjs';
const V = { ...v1, ...v2, ...v3, ...v4 };
const ROOT = 'content/content';
const AGES = ['2-4', '5-7', '8-11', '12-14', '15-18'];
const defs = JSON.parse(fs.readFileSync('content/shared/virtues.json', 'utf8')).virtues;
const byId = new Map(defs.map((d) => [d.id, d]));
const byWeek = new Map(defs.map((d) => [d.week_number, d]));
const missing = defs.filter((d) => !V[d.id]).map((d) => d.id);
if (missing.length) throw new Error('virtue text missing for ' + missing.join(', '));

// 1. Virtue lessons
let lessons = 0;
for (const age of AGES) {
  const dir = path.join(ROOT, 'virtue-lessons', 'adaptations', age);
  for (const name of fs.readdirSync(dir).filter((n) => n.endsWith('.md'))) {
    const file = path.join(dir, name);
    const src = fs.readFileSync(file, 'utf8');
    const m = src.match(/^---\n([\s\S]*?)\n---\n/);
    const id = (m[1].match(/virtue_id:\s*"?([\w-]+)"?/) || [])[1];
    const d = byId.get(id); const entry = V[id];
    if (!d || !entry) throw new Error('no virtue for ' + file);
    const scr = (m[1].match(/scripture_refs:\s*\[(.*)\]/) || [])[1]?.replace(/"/g, '') || (d.scripture_refs || []).join(', ');
    const ccc = (m[1].match(/ccc_refs:\s*\[(.*)\]/) || [])[1]?.replace(/"/g, '') || (d.ccc_refs || []).join(', ');
    const text = entry[0][AGES.indexOf(age)];
    const body = '# ' + d.title + '\n\n' + d.definition + '\n\n**Scripture:** ' + scr + '  \n**Catechism:** ' + ccc + '\n\n## In our family\n' + text + '\n';
    fs.writeFileSync(file, m[0] + '\n' + body);
    lessons++;
  }
}

// 2. Daily prompts for the four repaired bands
const PRAYER_NAMES = { 'sign-of-cross': 'Sign of the Cross', 'our-father': 'Our Father', 'hail-mary': 'Hail Mary', 'glory-be': 'Glory Be', 'apostles-creed': 'Creed', 'act-of-contrition': 'Act of Contrition', 'guardian-angel': 'Guardian Angel prayer', angelus: 'Angelus', 'regina-caeli': 'Regina Caeli', memorare: 'Memorare', 'hail-holy-queen': 'Hail Holy Queen', 'st-michael': 'St Michael prayer', 'morning-offering': 'Morning Offering', 'grace-before-meals': 'grace before meals', 'grace-after-meals': 'grace after meals', 'act-of-love': 'Act of Love', 'come-holy-spirit': 'Come, Holy Spirit', 'jesus-prayer': 'Jesus Prayer', 'fatima-decade': 'decade with the Fatima prayer', 'divine-mercy': 'Divine Mercy prayer', 'st-joseph': 'prayer to St Joseph', 'rosary-howto': 'Rosary decade' };
const OPEN = {
  '2-4': [
    (p) => 'Sit close together and say the ' + p + ' line by line, letting your little one echo each phrase.',
    (p) => 'No candle needed: fold hands and whisper the ' + p + ' as softly as a sleeping lamb.',
    (p) => 'Hold your child on your lap for the ' + p + ' and finish with a big Amen and a hug.',
    (p) => 'Say the ' + p + ' with actions: hands together, head bowed, then arms up for Amen.',
    (p) => 'Kneel by the bed for the ' + p + ' and let your child choose who to bless at the end.',
    (p) => 'Point to the cross or a picture of Mary, then pray the ' + p + ' slowly together.',
    (p) => 'Sing or chant the ' + p + ' if you can; little ones remember a tune.',
  ],
  '5-7': [
    (p) => 'Let your child lead the first line of the ' + p + ' today, with everyone joining in.',
    (p) => 'Before the ' + p + ', take three slow breaths and remember Jesus is right here.',
    (p) => 'Pray the ' + p + ', then ask: which word did you like best, and why?',
    (p) => 'Say the ' + p + ' facing the prayer corner and finish by tracing a cross on each forehead.',
    (p) => 'After the ' + p + ', each person names one person they want God to bless.',
    (p) => 'Pray the ' + p + ' a little slower than usual, so every word gets its turn.',
    (p) => 'Hold hands in a circle for the ' + p + ' and squeeze when you reach Amen.',
  ],
  '12-14': [
    (p) => 'Pray the ' + p + ' once aloud and once silently, and notice which line you meant most.',
    (p) => 'Before the ' + p + ', put your phone in another room for these few minutes.',
    (p) => 'Pray the ' + p + ' and then sit in silence for one minute before moving on.',
    (p) => 'Choose one phrase of the ' + p + ' to carry with you through school today.',
    (p) => 'Pray the ' + p + ' for someone who is having a hard week, naming them first.',
    (p) => 'After the ' + p + ', look back over yesterday: one gift, one regret, one hope.',
    (p) => 'Say the ' + p + ' slowly enough that it is a conversation, not a recital.',
  ],
  '15-18': [
    (p) => 'Pray the ' + p + ' deliberately, pausing on any word that catches your attention.',
    (p) => 'Begin with a moment of silence, then pray the ' + p + ' as an act of attention, not habit.',
    (p) => 'Pray the ' + p + ' and then end with a brief examen of the past day.',
    (p) => 'Link the ' + p + ' to this Sunday\'s Gospel: what does one line ask of you?',
    (p) => 'Offer the ' + p + ' for an intention in the news today, bringing the world to God.',
    (p) => 'Pray the ' + p + ' and write one honest sentence to God in a journal afterwards.',
    (p) => 'Pray the ' + p + ' slowly, then stay for two minutes of silent prayer.',
  ],
};
const FRAME = { '2-4': 'This week we practise ', '5-7': 'Our virtue this week is ', '12-14': 'This week\'s virtue: ', '15-18': 'Virtue of the week: ' };
const INTENT = ['our family', 'the Holy Father', 'our parish priest', 'people who are poorly', 'peace in the world', 'people who are hungry', 'grandparents', 'children who are lonely', 'people who have died', 'missionaries far from home', 'babies waiting to be born', 'teachers and school staff', 'the grace to forgive', 'courage to tell the truth', 'hearts that listen to God', 'joy in helping others', 'the Church throughout the world', 'people preparing for Baptism', 'new priests and religious sisters and brothers', 'our bishop', 'doctors and nurses', 'people who have no home', 'families who are struggling', 'refugees looking for safety', 'farmers and all who grow our food', 'people who feel sad', 'our friends', 'people who are old and alone', 'soldiers and peacemakers', 'people who do not know Jesus', 'children in hospital', 'people who care for the sick', 'our neighbours', 'people looking for work', 'Christians who are persecuted', 'mums and dads', 'people who are afraid', 'carers and hospice workers', 'those who will die today', 'the souls in Purgatory', 'our godparents', 'young people choosing their path', 'the King and those who govern us', 'creation and those who protect it', 'people who have hurt us', 'prisoners and their families', 'people who are travelling', 'students sitting exams', 'those who work through the night', 'our school', 'married couples', 'people who are grieving'];
const INTENT_FORM = {
  '2-4': (s) => 'Jesus, please bless ' + s + '.',
  '5-7': (s) => 'Today we ask Jesus to look after ' + s + '.',
  '12-14': (s) => 'Today we pray for ' + s + '.',
  '15-18': (s) => 'Today I offer this prayer for ' + s + '.',
};
const OFFSET = { '2-4': 0, '5-7': 13, '12-14': 26, '15-18': 39 };
const TIP = { '2-4': 0, '5-7': 1, '12-14': 2, '15-18': 3 };
let prompts = 0;
for (const age of ['2-4', '5-7', '12-14', '15-18']) {
  const file = path.join(ROOT, 'prayer-prompts', age, '_all-365.json');
  const rows = JSON.parse(fs.readFileSync(file, 'utf8'));
  for (const row of rows) {
    const day = row.day_index;
    const week = Math.min(52, Math.ceil(day / 7));
    const d = byWeek.get(week);
    const pname = PRAYER_NAMES[row.traditional_prayer] || 'prayer';
    const open = OPEN[age][(day - 1) % 7](pname);
    const tip = V[d.id][1][TIP[age]];
    row.reflection = open + ' ' + FRAME[age] + d.title.toLowerCase() + ': ' + tip;
    row.intention = INTENT_FORM[age](INTENT[(day - 1 + OFFSET[age]) % INTENT.length]);
    row.body = '## Prayer\n' + row.prayer_text + '\n\n## Intention\n' + row.intention + '\n\n## Reflection\n' + row.reflection + '\n';
    prompts++;
  }
  fs.writeFileSync(file, JSON.stringify(rows, null, 2) + '\n');
}
console.log('cycle B repair ok', { lessons, prompts });
