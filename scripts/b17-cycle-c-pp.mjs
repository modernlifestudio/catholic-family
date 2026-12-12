// Build 17: Cycle C (Year of Luke) printables (52 shared outlines + 260 age packs) and daily prayer prompts
// (365 days x 5 bands), plus the 8-11 shared intention repair. Source: content/b17/m2/bible-c-*.mjs, content/b17/m3/printables-c.mjs. Idempotent.
import fs from 'node:fs';
import path from 'node:path';
import a from '../content/b17/m2/bible-c-1.mjs';
import b from '../content/b17/m2/bible-c-2.mjs';
import c from '../content/b17/m2/bible-c-3.mjs';
import acts from '../content/b17/m3/printables-c.mjs';
const WEEKS = [...a, ...b, ...c];
if (WEEKS.length !== 52 || acts.length !== 52) throw new Error('expected 52 weeks');
const defs = JSON.parse(fs.readFileSync('content/shared/virtues.json', 'utf8')).virtues;
const byWeek = new Map(defs.map((d) => [d.week_number, d]));
const AGES = ['2-4', '5-7', '8-11', '12-14', '15-18'];
const LABEL = { '2-4': 'Ages 2–4', '5-7': 'Ages 5–7', '8-11': 'Ages 8–11', '12-14': 'Ages 12–14', '15-18': 'Ages 15–18' };
const KIND = { '2-4': 'Colouring plate', '5-7': 'Activity and craft', '8-11': 'Puzzle worksheet', '12-14': 'Reflection challenge', '15-18': 'Lectio divina and study' };
const MAT = { '2-4': ['paper', 'crayons'], '5-7': ['paper', 'crayons', 'scissors', 'glue'], '8-11': ['paper', 'a Bible', 'a pen'], '12-14': ['paper', 'a Bible', 'a pen'], '15-18': ['a journal', 'a Bible', 'a pen', 'the Catechism'] };
const USE = {
  '2-4': 'Tell the Gospel in two or three sentences first. Offer two crayons and colour together. Stop while your child is still happy; a calm page matters more than a finished one.',
  '5-7': 'Read the Gospel from a children\'s Bible, then make the craft together. Let your child do the cutting and colouring, and keep the finished piece in the prayer corner all week.',
  '8-11': 'Give ten minutes. Look up the reference in a family Bible before starting, and check the answers together at tea or after Sunday Mass.',
  '12-14': 'Offer it as an invitation, not homework. They may keep their answers private. Agree one action and check in kindly at the end of the week.',
  '15-18': 'Hand over the references and trust them to read. Twenty quiet minutes is enough. Offer a conversation afterwards with you, a priest or a catechist.',
};
const CLOSE = {
  '2-4': 'Close with the Sign of the Cross, hand over hand, and a whispered "Thank You, Jesus".',
  '5-7': 'Close with the Hail Mary from the prayer library, said slowly so your child can join in.',
  '8-11': 'Close with the Glory Be, then each person names one intention in a single sentence.',
  '12-14': 'Close with the Our Father, then a minute of silence before anyone speaks.',
  '15-18': 'Close with a short examen in your own words: thanks, honesty, a request for mercy, a resolution. Then the Our Father.',
};
const ROOT = 'content/content/printables/cycle-c';
fs.rmSync(ROOT, { recursive: true, force: true });
for (const age of AGES) fs.mkdirSync(path.join(ROOT, age), { recursive: true });
let outlines = 0, packs = 0;
const yaml = (o) => ['---', ...Object.entries(o).map(([k, v]) => k + ': ' + JSON.stringify(v)), '---', ''].join('\n');
WEEKS.forEach(([slug, title, ref, simple, full, why, wonder], i) => {
  const week = i + 1; const d = byWeek.get(week); const nn = String(week).padStart(2, '0');
  const scr = [ref, ...(d.scripture_refs || []).filter((r) => r !== ref)];
  const ccc = d.ccc_refs || [];
  const fm = { id: 'printable-c-' + slug, title: 'Printable: ' + title, theme: d.title, week_number: week, year_cycle: 'C', ages: AGES, materials: ['paper', 'crayons or pencils', 'scissors and glue', 'a Bible or children\'s Bible', 'the Catechism'], scripture_refs: scr, ccc_refs: ccc, sources: ['Lectionary for Mass, Sunday Year C', 'shared/virtues.json'], review_status: 'approved_draft' };
  const body = '# Printable outline: Week ' + week + ', ' + title + '\n\n**Sunday Gospel (Year C):** ' + ref + '  \n**Virtue of the week:** ' + d.title + '\n\n## Parent instructions (before you print)\n1. **Pray first:** Read ' + ref + ' and ask the Holy Spirit to plant ' + d.title.toLowerCase() + ' in your home.\n2. **Set up:** Clear a table, put the materials out and keep phones away for fifteen to twenty minutes.\n3. **Age routing:** Give each child the pack for their age band below.\n4. **Close:** Each person names one way to live this Gospel before next Sunday. End with a Glory Be.\n\n## Age activities\n' + AGES.map((age, j) => (j + 1) + '. ' + LABEL[age] + ' (' + KIND[age].toLowerCase() + '): ' + acts[i][j]).join('\n') + '\n\n## Production note\nText outline only. Keep imagery reverent and age-safe. Cite Scripture by reference; do not paste the text.\n';
  fs.writeFileSync(path.join(ROOT, nn + '-' + slug + '.md'), yaml(fm) + '\n' + body); outlines++;
  AGES.forEach((age, j) => {
    const pfm = { id: 'printable-c-' + slug + '-' + age, title: 'Printable: ' + title, theme: d.title, week_number: week, year_cycle: 'C', age_group: age, ages: [age], materials: MAT[age], scripture_refs: scr, ccc_refs: ccc, sources: ['Lectionary for Mass, Sunday Year C', 'shared/virtues.json', 'Age adaptation of the Cycle C outline'], review_status: 'approved_draft' };
    const young = j < 2;
    const pbody = '# ' + title + ': ' + LABEL[age] + '\n\nYear C, week ' + week + '. Gospel to read in a Bible: ' + ref + '. Catechism: ' + (ccc.join(', ') || 'see the virtue of the week') + '. Virtue of the week: ' + d.title + '.\n\n## The story in a sentence\n' + (young ? wonder : why.split(/(?<=\.)\s/)[0]) + '\n\n## The sheet (' + KIND[age].toLowerCase() + ')\n' + acts[i][j] + '\n\n## How to use it\n' + USE[age] + '\n\n## Close\n' + CLOSE[age] + '\n';
    fs.writeFileSync(path.join(ROOT, age, nn + '-' + slug + '.md'), yaml(pfm) + '\n' + pbody); packs++;
  });
});

// Daily prayer prompts for Cycle C
const OPEN = {
  '2-4': ['Snuggle up and say today\'s prayer slowly, one line at a time.', 'Fold hands, take a quiet breath, and pray together like Mary who listened.', 'Say today\'s prayer, then give a big hug, because Jesus loves to forgive.', 'Pray with a happy voice today, because Luke\'s Gospel is full of joy.', 'Light no candle, just smile at the cross, and pray the words together.', 'After the prayer, name one friend or neighbour who needs Jesus\' help.', 'Pray softly, then wave to Jesus and say "Thank You" with arms up high.'],
  '5-7': ['Let your child lead the first line of today\'s prayer, with everyone joining in.', 'Before praying, take three slow breaths and remember Jesus loves to pray with us.', 'Pray, then each person names someone who needs mercy today.', 'Pray with joy, like the shepherds who ran to see Jesus.', 'After the prayer, name one way to share with someone who has less.', 'Pray slowly, then sit still for ten seconds like Mary at Jesus\' feet.', 'Hold hands in a circle and squeeze at the Amen, thanking God like the healed leper.'],
  '8-11': ['Pray today\'s prayer, then name one person who needs God\'s mercy.', 'Before you pray, be still for a moment, as Jesus often went away to pray.', 'Pray, then think of someone at school who is left out, and ask Jesus to help you include them.', 'Pray with thanks, like the one healed leper who came back to Jesus.', 'After the prayer, choose one way to share something you have today.', 'Pray slowly, and listen for a moment afterwards, like Mary of Bethany.', 'Pray, then say sorry to God for one thing, trusting the Father who runs to meet us.'],
  '12-14': ['Pray today\'s prayer, then sit for one minute in silence, as Jesus did before every big decision in Luke.', 'Before you pray, put your phone in another room and give God your full attention.', 'Pray for someone you find difficult, naming them first, as Jesus asks us to love our enemies.', 'Pray with gratitude, and name three gifts from yesterday before you start.', 'Pray, then choose one concrete way to notice someone in need today, like the Samaritan.', 'Pray slowly enough that it is a conversation, then listen for a moment.', 'Pray the tax collector\'s line in your heart: God, be merciful to me, a sinner.'],
  '15-18': ['Pray deliberately, pausing on the word that catches you, as Luke shows Jesus praying at every turning point.', 'Begin with silence, then pray as an act of attention, not habit.', 'Pray, then offer a brief examen: where did I receive mercy, where did I withhold it?', 'Pray with joy, recalling the Magnificat: God lifts up the lowly.', 'Offer this prayer for someone poor or forgotten, bringing them before God by name.', 'Pray, then write one honest sentence to God in a journal.', 'Pray slowly and stay for two minutes in silence, as Mary kept all these things in her heart.'],
};
const WEEKLINE = {
  '2-4': (t, r, w) => 'This week\'s Bible story: ' + t + '. ' + w,
  '5-7': (t, r, w) => 'Sunday\'s Gospel this week is ' + t + ' (' + r + '). ' + w,
  '8-11': (t, r, w) => 'This week\'s Gospel, ' + t + ' (' + r + '), asks: ' + w,
  '12-14': (t, r, w, y) => 'This week: ' + t + ' (' + r + '). ' + y,
  '15-18': (t, r, w, y) => 'Gospel of the week: ' + t + ', ' + r + '. ' + y,
};
const LUKE_INTENT = ['the poor and all who feel forgotten', 'people who are hungry tonight', 'those who need God\'s mercy', 'our family, that we pray more together', 'people who are lonely', 'the sick and those who care for them', 'people who have no home', 'mothers who are expecting a baby', 'people who are waiting for good news', 'grandparents and older people', 'those who are grieving', 'people who have lost their way', 'prisoners and their families', 'refugees and people far from home', 'people who are afraid', 'children who are not safe', 'the Holy Father', 'our bishop and our priests', 'people preparing for Baptism', 'people preparing for Confirmation', 'young people discerning a vocation', 'missionaries', 'Christians who are persecuted', 'peace between nations', 'people who have hurt us', 'those we find hard to love', 'people who are disabled', 'carers who are tired', 'doctors, nurses and hospice staff', 'teachers and all who work in schools', 'people looking for work', 'farmers and fishermen', 'those who work through the night', 'people who are ill in hospital', 'the dying', 'the souls of the faithful departed', 'people who do not yet know Jesus', 'those who have stopped praying', 'people with addictions', 'families who are struggling', 'married couples', 'those preparing for marriage', 'single parents', 'children in care', 'people who are stressed by exams', 'our friends and neighbours', 'people we will meet today', 'those who govern our country', 'creation and all who protect it', 'people in places of war', 'those who are rich, that they may be generous', 'the humble and the lowly', 'people who are unable to forgive', 'travellers and pilgrims', 'our parish community', 'people who feel unworthy of God\'s love'];
const IFORM = { '2-4': (s) => 'Jesus, please look after ' + s + '.', '5-7': (s) => 'Today we ask Jesus to bless ' + s + '.', '8-11': (s) => 'Today we pray for ' + s + '.', '12-14': (s) => 'Today I pray for ' + s + '.', '15-18': (s) => 'Today I offer this prayer for ' + s + '.' };
const OFF = { '2-4': 0, '5-7': 11, '8-11': 22, '12-14': 33, '15-18': 44 };
const START = Date.UTC(2027, 10, 28);
let prompts = 0;
for (const age of AGES) {
  const dir = path.join('content/content/prayer-prompts', age);
  const shared = JSON.parse(fs.readFileSync(path.join(dir, '_all-365.json'), 'utf8'));
  const out = shared.map((row) => {
    const day = row.day_index; const wk = Math.min(52, Math.ceil(day / 7)); const [, t, r, , , y, w] = WEEKS[wk - 1];
    let reflection = OPEN[age][(day - 1) % 7] + ' ' + WEEKLINE[age](t, r, w, y.split(/(?<=\.)\s/)[0]);
    if (day > 364) reflection = 'The Year of Luke ends today. ' + reflection;
    const intention = IFORM[age](LUKE_INTENT[(day - 1 + OFF[age]) % LUKE_INTENT.length]);
    const date = new Date(START + (day - 1) * 86400000).toISOString().slice(0, 10);
    const res = { ...row, id: 'prayer-c-' + age + '-day-' + String(day).padStart(3, '0'), date, year_cycle: 'C', intention, reflection, scripture_refs: [...new Set([r, ...(row.scripture_refs || [])])], sources: ['shared/prayers-library.json', 'Lectionary for Mass, Sunday Year C'] };
    res.body = '## Prayer\n' + row.prayer_text + '\n\n## Intention\n' + intention + '\n\n## Reflection\n' + reflection + '\n';
    prompts++;
    return res;
  });
  fs.writeFileSync(path.join(dir, '_all-365.cycle-c.json'), JSON.stringify(out, null, 2) + '\n');
}
// 8-11 shared intentions: 20 -> 52 distinct, same wording as the band already uses.
const INTENT = ['our family', 'the Holy Father', 'our parish priest', 'people who are poorly', 'peace in the world', 'people who are hungry', 'grandparents', 'children who are lonely', 'people who have died', 'missionaries far from home', 'babies waiting to be born', 'teachers and school staff', 'the grace to forgive', 'courage to tell the truth', 'hearts that listen to God', 'joy in helping others', 'the Church throughout the world', 'people preparing for Baptism', 'new priests and religious sisters and brothers', 'our bishop', 'doctors and nurses', 'people who have no home', 'families who are struggling', 'refugees looking for safety', 'farmers and all who grow our food', 'people who feel sad', 'our friends', 'people who are old and alone', 'soldiers and peacemakers', 'people who do not know Jesus', 'children in hospital', 'people who care for the sick', 'our neighbours', 'people looking for work', 'Christians who are persecuted', 'mums and dads', 'people who are afraid', 'carers and hospice workers', 'those who will die today', 'the souls in Purgatory', 'our godparents', 'young people choosing their path', 'the King and those who govern us', 'creation and those who protect it', 'people who have hurt us', 'prisoners and their families', 'people who are travelling', 'students sitting exams', 'those who work through the night', 'our school', 'married couples', 'people who are grieving'];
const f811 = 'content/content/prayer-prompts/8-11/_all-365.json';
const rows = JSON.parse(fs.readFileSync(f811, 'utf8'));
for (const row of rows) {
  const old = row.intention;
  row.intention = 'Today we pray for ' + INTENT[(row.day_index - 1 + 7) % INTENT.length] + '.';
  if (row.body) row.body = row.body.split(old).join(row.intention);
}
fs.writeFileSync(f811, JSON.stringify(rows, null, 2) + '\n');
console.log('cycle C printables and prompts', { outlines, packs, prompts, repaired811: rows.length });
