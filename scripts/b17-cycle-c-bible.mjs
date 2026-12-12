// Build 17: Cycle C (Year of Luke) Sunday Bible stories for all five age bands, tagged year_cycle: C.
// Source text: content/b17/m2/bible-c-*.mjs (week order from Advent I 2027). Idempotent.
import fs from 'node:fs';
import path from 'node:path';
import a from '../content/b17/m2/bible-c-1.mjs';
import b from '../content/b17/m2/bible-c-2.mjs';
import c from '../content/b17/m2/bible-c-3.mjs';
const WEEKS = [...a, ...b, ...c];
if (WEEKS.length !== 52) throw new Error('expected 52 Cycle C weeks, got ' + WEEKS.length);
// Drafts only: not yet at the Build 14 depth minimums, so kept out of the catalogue.
const OUT = 'content/b17/m2/bible-c-drafts';
const ACT = {
  '2-4': ['Act the story out with teddies or toy figures.', 'Draw one picture from the story together and stick it by the prayer corner.', 'Retell the story at bath time with your child filling in the words.', 'Find something in the house that reminds you of the story and hold it while you pray.', 'Make the sounds of the story together, then end with a whisper of thanks to Jesus.', 'Look at a picture Bible page of this story and point to Jesus.', 'Tell Granny or a friend one thing that happened in the story.'],
  '5-7': ['Draw the story as a three-box comic: beginning, middle and end.', 'Act it out as a family, swapping parts so everyone has a go at being someone different.', 'Find the story in a children\'s Bible and read it again at bedtime.', 'Make a little card with one line from the story and put it on the fridge.', 'Tell the story back in your own words while a grown-up listens.', 'Hunt for this story in the readings at Mass and give a thumbs-up when you hear it.', 'Choose one person in the story and talk about how they felt.'],
  '8-11': ['Find the passage in a family Bible and read it aloud, taking turns verse by verse.', 'Listen for this Gospel at Sunday Mass and notice one detail this retelling leaves out.', 'Write one sentence about what this story shows about Jesus and share it at tea.', 'Draw a map of where the story happens and mark the places.', 'Pick one character and retell the story from their point of view.', 'Choose a practical action inspired by the story and do it before next Sunday.', 'Learn the reference by heart so you can find it again.'],
};
const TALK = ['Which person in the story do you relate to most, and why?', 'What would this story look like if it happened at your school or in your town?', 'What surprises you about how Jesus acts here?', 'Is there a line you find hard to accept? Talk about it honestly.', 'What would change this week if you took this Gospel seriously?', 'What does this passage reveal about who God is?', 'Where do you see this story happening in the world today?'];
const LIVE = ['Read the full passage slowly once, then once more, and stay with the line that holds you.', 'Write a short prayer in response, as honest as you can make it.', 'Talk with a parent, friend or priest about one question the passage raises for you.', 'Choose one concrete act this week that this Gospel asks of you, and do it.', 'Bring the passage to Sunday Mass and listen for how the homily opens it up.', 'Compare this passage with a parallel in another Gospel and notice what Luke alone includes.', 'Spend ten minutes imagining yourself in the scene, in the manner of St Ignatius.'];
const AGES = ['2-4', '5-7', '8-11', '12-14', '15-18'];
let n = 0;
for (const age of AGES) fs.mkdirSync(path.join(OUT, age), { recursive: true });
WEEKS.forEach(([slug, title, ref, simple, full, why, wonder], i) => {
  const week = i + 1; const k = i % 7;
  for (const age of AGES) {
    let body;
    if (age === '2-4') body = '# ' + title + '\n\n' + simple + '\n\n## Wonder together\n- ' + wonder + '\n- ' + ACT['2-4'][k] + '\n\n**Pray:** Jesus, thank You for this story. Stay close to me today. Amen.\n';
    else if (age === '5-7') body = '# ' + title + '\n\n**Read with a grown-up:** ' + ref + '\n\n' + simple + '\n\n## Wonder together\n- ' + wonder + '\n- ' + ACT['5-7'][k] + '\n\n**Pray:** Jesus, help me to listen to Your story and live it this week. Amen.\n';
    else if (age === '8-11') body = '# ' + title + '\n\n**Read:** ' + ref + '  \n**Year C, week ' + week + '**\n\n## The story\n' + full + '\n\n## Why it matters\n' + why + '\n\n## Family reflection\n1. ' + wonder + '\n2. ' + ACT['8-11'][k] + '\n\n**Pray:** Lord Jesus, open our hearts to Your word, and help us to live it. Amen.\n';
    else if (age === '12-14') body = '# ' + title + '\n\n**Scripture:** ' + ref + '\n\n## The story\n' + full + '\n\n## What it means\n' + why + '\n\n## Talk it through\n1. ' + TALK[k] + '\n2. ' + TALK[(k + 3) % 7] + '\n3. ' + wonder + '\n\n**Pray:** Lord, let Your word take root in me and bear fruit this week. Amen.\n';
    else body = '# ' + title + '\n\n**Scripture:** ' + ref + ' (Year C, week ' + week + ')\n\n## The passage\n' + full + '\n\n## What the Church sees here\n' + why + '\n\n## Living it\n' + LIVE[k] + ' ' + TALK[(k + 5) % 7] + '\n\n**Pray:** Speak, Lord, your servant is listening. Make me a hearer and a doer of your word. Amen.\n';
    const fm = ['---', 'id: bible-story-c-' + slug + '-' + age, 'story_id: c-' + slug, 'age_group: "' + age + '"', 'title: ' + JSON.stringify(title), 'testament: NT', 'week_number: ' + week, 'year_cycle: C', 'scripture_refs: ' + JSON.stringify([ref]), 'ccc_refs: []', 'sources: ["Sacred Scripture ' + ref + '", "Lectionary for Mass, Sunday Year C", "CCC"]', 'review_status: approved_draft', '---', ''].join('\n');
    fs.writeFileSync(path.join(OUT, age, String(week).padStart(2, '0') + '-' + slug + '.md'), fm + '\n' + body);
    n++;
  }
});
console.log('cycle C bible stories', n);
