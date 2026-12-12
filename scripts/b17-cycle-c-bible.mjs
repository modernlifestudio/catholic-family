// Build 17: Cycle C (Year of Luke) Sunday Bible stories for all five age bands, tagged year_cycle: C.
// Week skeleton: content/b17/m2/bible-c-*.mjs. Full-depth text: content/b17/m4/bible-c-full-*.mjs.
// Only weeks with full-depth text that meet every band minimum are written to content/content/bible-stories/cycle-c. Idempotent.
import fs from 'node:fs';
import path from 'node:path';
import a from '../content/b17/m2/bible-c-1.mjs';
import b from '../content/b17/m2/bible-c-2.mjs';
import c from '../content/b17/m2/bible-c-3.mjs';
const WEEKS = [...a, ...b, ...c];
if (WEEKS.length !== 52) throw new Error('expected 52 Cycle C weeks, got ' + WEEKS.length);
const FULL = {};
for (const f of fs.readdirSync('content/b17/m4').filter((n) => /^bible-c-full-\d+\.mjs$/.test(n)).sort()) Object.assign(FULL, (await import('../content/b17/m4/' + f)).default);
const OUT = 'content/content/bible-stories/cycle-c';
const MIN = { '2-4': 160, '5-7': 260, '8-11': 400, '12-14': 600, '15-18': 600 };
const ACT = {
  '2-4': ['Act the story out with teddies or toy figures.', 'Draw one picture from the story together and stick it by the prayer corner.', 'Retell the story at bath time with your child filling in the words.', 'Find something in the house that reminds you of the story and hold it while you pray.', 'Make the sounds of the story together, then whisper thank you to Jesus.', 'Look at a picture Bible page of this story and point to Jesus.', 'Tell Granny or a friend one thing that happened in the story.'],
  '5-7': ['Draw the story as a three-box comic: beginning, middle and end.', 'Act it out as a family, swapping parts so everyone has a go.', 'Find the story in a children\'s Bible and read it again at bedtime.', 'Make a little card with one line from the story and put it on the fridge.', 'Tell the story back in your own words while a grown-up listens.', 'Listen for this story at Mass and give a thumbs-up when you hear it.', 'Choose one person in the story and talk about how they felt.'],
  '8-11': ['Find the passage in a family Bible and read it aloud, taking turns verse by verse.', 'Listen for this Gospel at Sunday Mass and notice one detail this retelling leaves out.', 'Write one sentence about what this story shows about Jesus and share it at tea.', 'Draw a map of where the story happens and mark the places.', 'Pick one character and retell the story from their point of view.', 'Choose a practical action inspired by the story and do it before next Sunday.', 'Learn the reference by heart so you can find it again.'],
};
const TALK = ['Which person in the story do you relate to most, and why?', 'What would this story look like if it happened at your school or in your town?', 'What surprises you about how Jesus acts here?', 'Is there a line you find hard to accept? Talk about it honestly.', 'What would change this week if you took this Gospel seriously?', 'What does this passage reveal about who God is?', 'Where do you see this story happening in the world today?'];
const LIVE = ['Read the full passage slowly once, then once more, and stay with the line that holds you.', 'Write a short prayer in response, as honest as you can make it.', 'Talk with a parent, friend or priest about one question the passage raises for you.', 'Choose one concrete act this week that this Gospel asks of you, and do it.', 'Bring the passage to Sunday Mass and listen for how the homily opens it up.', 'Compare this passage with a parallel in another Gospel and notice what is unique here.', 'Spend ten minutes imagining yourself in the scene, in the manner of St Ignatius.'];
const AGES = ['2-4', '5-7', '8-11', '12-14', '15-18'];
export const words = (s) => s.replace(/^# .*$/m, '').replace(/^\*\*(Scripture|Theme|Catechism|Read|Bible|Testament)[^*]*:\*\*.*$/gim, '').split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w)).length;
fs.rmSync(OUT, { recursive: true, force: true });
fs.rmSync('content/b17/m2/bible-c-drafts', { recursive: true, force: true });
let n = 0; const weeksDone = []; const short = [];
WEEKS.forEach(([slug, title, ref, simple, full, why, wonder], i) => {
  const F = FULL[slug]; if (!F) return;
  const week = i + 1; const k = i % 7; const bodies = {};
  bodies['2-4'] = '# ' + title + '\n\n' + F.young + '\n\n## Wonder together\n- ' + wonder + '\n- ' + ACT['2-4'][k] + '\n\n**Pray:** Jesus, thank You for this story. Stay close to me today. Amen.\n';
  bodies['5-7'] = '# ' + title + '\n\n**Read with a grown-up:** ' + ref + '\n\n' + F.young + '\n\n## What it means\n' + F.more + '\n\n## Wonder together\n- ' + wonder + '\n- ' + ACT['5-7'][k] + '\n\n**Pray:** Jesus, help me to listen to Your story and live it this week. Amen.\n';
  bodies['8-11'] = '# ' + title + '\n\n**Read:** ' + ref + '  \n**Year C, week ' + week + '**\n\n## The story\n' + F.story + '\n\n## What it means for us\n' + F.more + '\n\n## Why it matters\n' + why + '\n\n## Family reflection\n1. ' + wonder + '\n2. ' + ACT['8-11'][k] + '\n\n**Pray:** Lord Jesus, open our hearts to Your word, and help us to live it. Amen.\n';
  bodies['12-14'] = '# ' + title + '\n\n**Scripture:** ' + ref + '\n\n## The story\n' + F.story + '\n\n## The world of the story\n' + F.world + '\n\n## What it means\n' + why + '\n\n## Think it through\n' + F.deeper + '\n\n## Talk it through\n1. ' + F.qs[0] + '\n2. ' + TALK[k] + '\n3. ' + wonder + '\n\n**Pray:** Lord, let Your word take root in me and bear fruit this week. Amen.\n';
  bodies['15-18'] = '# ' + title + '\n\n**Scripture:** ' + ref + ' (Year C, week ' + week + ')\n\n## The passage\n' + F.story + '\n\n## Background\n' + F.world + '\n\n## What the Church sees here\n' + why + '\n\n## Going deeper\n' + F.deeper + '\n\n## Living it\n' + LIVE[k] + ' ' + F.qs[1] + '\n\n**Pray:** Speak, Lord, your servant is listening. Make me a hearer and a doer of your word. Amen.\n';
  const fails = AGES.filter((age) => words(bodies[age]) < MIN[age]).map((age) => age + ':' + words(bodies[age]));
  if (fails.length) { short.push(slug + ' ' + fails.join(' ')); return; }
  const ccc = [...why.matchAll(/CCC ([\d, \u2013-]+)/g)].flatMap((m) => m[1].split(',').map((x) => x.trim()).filter(Boolean));
  for (const age of AGES) {
    fs.mkdirSync(path.join(OUT, age), { recursive: true });
    const fm = ['---', 'id: bible-story-c-' + slug + '-' + age, 'story_id: c-' + slug, 'age_group: "' + age + '"', 'title: ' + JSON.stringify(title), 'testament: NT', 'week_number: ' + week, 'year_cycle: C', 'scripture_refs: ' + JSON.stringify([ref]), 'ccc_refs: ' + JSON.stringify(ccc), 'sources: ' + JSON.stringify(['Sacred Scripture ' + ref, 'Lectionary for Mass, Sunday Year C', 'CCC']), 'review_status: approved_draft', '---', ''].join('\n');
    fs.writeFileSync(path.join(OUT, age, String(week).padStart(2, '0') + '-' + slug + '.md'), fm + '\n' + bodies[age]);
    n++;
  }
  weeksDone.push(week);
});
console.log('cycle C bible stories', { stories: n, weeks: weeksDone.length, short });
