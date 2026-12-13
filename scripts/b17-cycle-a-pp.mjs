// Build 17: Cycle A (Year of Matthew) printables (52 shared outlines + 260 age packs) and daily prayer prompts
// (365 days x 5 bands). Source: content/b17/m2/gospels-a.mjs, content/b17/m3/printables-a.mjs. Idempotent.
import fs from 'node:fs';
import path from 'node:path';
import WEEKS from '../content/b17/m2/gospels-a.mjs';
import acts from '../content/b17/m3/printables-a.mjs';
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
const ROOT = 'content/content/printables/cycle-a';
fs.rmSync(ROOT, { recursive: true, force: true });
for (const age of AGES) fs.mkdirSync(path.join(ROOT, age), { recursive: true });
let outlines = 0, packs = 0;
const yaml = (o) => ['---', ...Object.entries(o).map(([k, v]) => k + ': ' + JSON.stringify(v)), '---', ''].join('\n');
WEEKS.forEach(([slug, title, ref, simple, full, why, wonder], i) => {
  const week = i + 1; const d = byWeek.get(week); const nn = String(week).padStart(2, '0');
  const scr = [ref, ...(d.scripture_refs || []).filter((r) => r !== ref)];
  const ccc = d.ccc_refs || [];
  const fm = { id: 'printable-a-' + slug, title: 'Printable: ' + title, theme: d.title, week_number: week, year_cycle: 'A', ages: AGES, materials: ['paper', 'crayons or pencils', 'scissors and glue', 'a Bible or children\'s Bible', 'the Catechism'], scripture_refs: scr, ccc_refs: ccc, sources: ['Lectionary for Mass, Sunday Year A', 'shared/virtues.json'], review_status: 'approved_draft' };
  const body = '# Printable outline: Week ' + week + ', ' + title + '\n\n**Sunday Gospel (Year A):** ' + ref + '  \n**Virtue of the week:** ' + d.title + '\n\n## Parent instructions (before you print)\n1. **Pray first:** Read ' + ref + ' and ask the Holy Spirit to plant ' + d.title.toLowerCase() + ' in your home.\n2. **Set up:** Clear a table, put the materials out and keep phones away for fifteen to twenty minutes.\n3. **Age routing:** Give each child the pack for their age band below.\n4. **Close:** Each person names one way to live this Gospel before next Sunday. End with a Glory Be.\n\n## Age activities\n' + AGES.map((age, j) => (j + 1) + '. ' + LABEL[age] + ' (' + KIND[age].toLowerCase() + '): ' + acts[i][j]).join('\n') + '\n\n## Production note\nText outline only. Keep imagery reverent and age-safe. Cite Scripture by reference; do not paste the text.\n';
  fs.writeFileSync(path.join(ROOT, nn + '-' + slug + '.md'), yaml(fm) + '\n' + body); outlines++;
  AGES.forEach((age, j) => {
    const pfm = { id: 'printable-a-' + slug + '-' + age, title: 'Printable: ' + title, theme: d.title, week_number: week, year_cycle: 'A', age_group: age, ages: [age], materials: MAT[age], scripture_refs: scr, ccc_refs: ccc, sources: ['Lectionary for Mass, Sunday Year A', 'shared/virtues.json', 'Age adaptation of the Cycle A outline'], review_status: 'approved_draft' };
    const young = j < 2;
    const pbody = '# ' + title + ': ' + LABEL[age] + '\n\nYear A, week ' + week + '. Gospel to read in a Bible: ' + ref + '. Catechism: ' + (ccc.join(', ') || 'see the virtue of the week') + '. Virtue of the week: ' + d.title + '.\n\n## The story in a sentence\n' + (young ? wonder : why.split(/(?<=\.)\s/)[0]) + '\n\n## The sheet (' + KIND[age].toLowerCase() + ')\n' + acts[i][j] + '\n\n## How to use it\n' + USE[age] + '\n\n## Close\n' + CLOSE[age] + '\n';
    fs.writeFileSync(path.join(ROOT, age, nn + '-' + slug + '.md'), yaml(pfm) + '\n' + pbody); packs++;
  });
});

// Daily prayer prompts for Cycle A
const OPEN = {
  '2-4': ['Cuddle up close and say today\'s prayer slowly, because Jesus is Emmanuel, God with us.', 'Fold hands and pray softly, like Joseph who listened to God.', 'Say today\'s prayer, then give a gentle hug, because Jesus says blessed are the gentle.', 'Pray with a bright smile, because Jesus says we are the light of the world.', 'Say the prayer together, then look out of the window for a bird that God looks after.', 'After the prayer, say the name of someone who needs Jesus\' help today.', 'Pray quietly, then wave to Jesus and say, "Thank You for being with us."'],
  '5-7': ['Let your child begin today\'s prayer and everyone joins in, because Jesus is with us when we pray together.', 'Before praying, take three slow breaths and remember the name Emmanuel: God is with us.', 'Pray, then each person names one way to be a peacemaker today.', 'Pray with joy, like the Wise Men who were overjoyed to see the star.', 'After the prayer, think of a small kindness, like a cup of cold water, to give someone today.', 'Pray slowly, then sit as still as a seed in good soil for ten seconds.', 'Hold hands in a circle and squeeze at the Amen, remembering the King who says, "You did it for me."'],
  '8-11': ['Pray today\'s prayer, then name one person who needs God\'s help, because Jesus is God with us.', 'Before you pray, be still for a moment, like Jesus who went up the mountain to pray.', 'Pray, then think of someone at school who needs a friend, and ask Jesus to help you welcome them.', 'Pray with thanks, remembering Jesus\' words: seek the Kingdom first.', 'After the prayer, choose one way to let your light shine at school today.', 'Pray slowly, and listen afterwards, letting God\'s word fall on good soil.', 'Pray, then ask God to help you forgive one person, as Jesus taught Peter.'],
  '12-14': ['Pray today\'s prayer, then sit for one minute in silence, as Jesus taught: pray to your Father in secret.', 'Before you pray, put your phone away and remember that where your treasure is, there your heart will be.', 'Pray for someone you find difficult, naming them first, because Jesus asks us to pray for those who are unkind to us.', 'Pray with gratitude, and name three gifts from yesterday before you start.', 'Pray, then choose one hidden act of service for today that no one will notice except God.', 'Pray slowly enough that it becomes a conversation, then listen, like someone building on rock.', 'Pray Peter\'s words in your heart: Lord, save me.'],
  '15-18': ['Pray deliberately, pausing on the word that catches you, remembering that your Father knows what you need before you ask.', 'Begin in silence, in your room with the door closed, then pray as an act of attention, not habit.', 'Pray, then offer a brief examen: where did I live the Beatitudes today, and where did I resist them?', 'Pray with joy, recalling that the Kingdom of Heaven is like treasure worth everything.', 'Offer this prayer for someone hungry, a stranger, ill or in prison, because Christ hides in the least of these.', 'Pray, then write one honest sentence to God in a journal.', 'Pray slowly and stay for two minutes in silence, trusting the promise: I am with you always.'],
};
const WEEKLINE = {
  '2-4': (t, r, w) => 'This week\'s Bible story: ' + t + '. ' + w,
  '5-7': (t, r, w) => 'Sunday\'s Gospel this week is ' + t + ' (' + r + '). ' + w,
  '8-11': (t, r, w) => 'This week\'s Gospel, ' + t + ' (' + r + '), asks: ' + w,
  '12-14': (t, r, w, y) => 'This week: ' + t + ' (' + r + '). ' + y,
  '15-18': (t, r, w, y) => 'Gospel of the week: ' + t + ', ' + r + '. ' + y,
};
const MATT_INTENT = ["the poor in spirit and all who feel empty","those who mourn","the gentle and the humble","people who hunger and thirst for what is right","all who show mercy","the pure in heart","peacemakers everywhere","Christians who suffer for their faith","people who are hungry tonight","people without clean water","strangers and newcomers in our town","people who have no warm clothes","the sick and those who care for them","prisoners and their families","children who are frightened","people who are worried about tomorrow","our family, that we seek God's Kingdom first","the Holy Father, the successor of St Peter","our bishop and our priests","people preparing for Baptism","children preparing for First Holy Communion","people preparing for Confirmation","young people discerning a vocation","missionaries who make disciples of all nations","refugees and families far from home","people who find it hard to forgive","people we have hurt","those we find hard to love","people who are lonely","grandparents and older people","those who are grieving","the dying","the souls of the faithful departed","people who have lost their way","people who are struggling to believe","those who have stopped praying","families who are struggling","married couples","single parents","children in care","teachers and all who work in schools","doctors, nurses and carers","people looking for work","workers who are paid unfairly","farmers and all who grow our food","fishermen and all who work at sea","those who govern our country","peace between nations","people in places of war","creation and all who protect it","our friends and neighbours","people we will meet today","our parish community","those who are rich, that they may be generous","people who do not yet know Jesus","people who feel unworthy of God's love"];
const IFORM = { '2-4': (s) => 'Jesus, please look after ' + s + '.', '5-7': (s) => 'Today we ask Jesus to bless ' + s + '.', '8-11': (s) => 'Today we pray for ' + s + '.', '12-14': (s) => 'Today I pray for ' + s + '.', '15-18': (s) => 'Today I offer this prayer for ' + s + '.' };
const OFF = { '2-4': 0, '5-7': 11, '8-11': 22, '12-14': 33, '15-18': 44 };
const START = Date.UTC(2025, 10, 30);
let prompts = 0;
for (const age of AGES) {
  const dir = path.join('content/content/prayer-prompts', age);
  const shared = JSON.parse(fs.readFileSync(path.join(dir, '_all-365.json'), 'utf8'));
  const out = shared.map((row) => {
    const day = row.day_index; const wk = Math.min(52, Math.ceil(day / 7)); const [, t, r, , , y, w] = WEEKS[wk - 1];
    let reflection = OPEN[age][(day - 1) % 7] + ' ' + WEEKLINE[age](t, r, w, y.split(/(?<=\.)\s/)[0]);
    if (day > 364) reflection = 'The Year of Matthew ends today. ' + reflection;
    const intention = IFORM[age](MATT_INTENT[(day - 1 + OFF[age]) % MATT_INTENT.length]);
    const date = new Date(START + (day - 1) * 86400000).toISOString().slice(0, 10);
    const res = { ...row, id: 'prayer-a-' + age + '-day-' + String(day).padStart(3, '0'), date, year_cycle: 'A', intention, reflection, scripture_refs: [...new Set([r, ...(row.scripture_refs || [])])], sources: ['shared/prayers-library.json', 'Lectionary for Mass, Sunday Year A'] };
    res.body = '## Prayer\n' + row.prayer_text + '\n\n## Intention\n' + intention + '\n\n## Reflection\n' + reflection + '\n';
    prompts++;
    return res;
  });
  fs.writeFileSync(path.join(dir, '_all-365.cycle-a.json'), JSON.stringify(out, null, 2) + '\n');
}
console.log('cycle A printables and prompts', { outlines, packs, prompts });
