// Build 17: Cycle A (Year of Matthew) virtue lessons and family discussions for all five bands, tagged year_cycle: A.
// Each week pairs the shared virtue of the week with that week's Year A Sunday Gospel (content/b17/m2/gospels-a.mjs).
import fs from 'node:fs';
import path from 'node:path';
import WEEKS from '../content/b17/m2/gospels-a.mjs';
const defs = JSON.parse(fs.readFileSync('content/shared/virtues.json', 'utf8')).virtues;
const byWeek = new Map(defs.map((d) => [d.week_number, d]));
const AGES = ['2-4', '5-7', '8-11', '12-14', '15-18'];
const HOME = {
  '2-4': ['Tell the Gospel with teddies or toy figures, then say the virtue word together with a smile.', 'Colour a picture of the Gospel scene and say the virtue word as you colour.', 'When you see your little one living the virtue, say, "That is like Jesus!" and give a hug.', 'Whisper the virtue word at bedtime and trace a little cross on your child\'s forehead.', 'Act out the Gospel together and clap for the happy ending.', 'Find Jesus in a picture of this Gospel and say, "Jesus, You are with us."', 'Sing a short Alleluia after the Gospel, then do one small kind thing together.'],
  '5-7': ['Talk about who in this Gospel shows the virtue, then choose one way to copy them.', 'Put a paper flower in a jar each time someone in the family lives the virtue this week.', 'Draw the Gospel as a comic strip and add a speech bubble showing the virtue.', 'At tea, everyone shares one moment they saw the virtue today.', 'Make a little card with the virtue word and the Gospel reference for the prayer corner.', 'Act out the Gospel and pause halfway to ask what the virtue would do next.', 'Say a one-line prayer each night asking Jesus, Emmanuel, for this virtue.'],
  '8-11': ['Read the Gospel aloud before Sunday Mass and find the moment the virtue shows.', 'Write the virtue and the Gospel reference on a card and keep it in your school bag.', 'Choose one practical way to live the virtue at school and share how it went on Sunday.', 'Each evening, name one time you lived the virtue and one moment you would like another go at.', 'Find a saint who lived this virtue and tell their story at tea.', 'Plan one family act of service that puts the virtue and this Gospel into practice.', 'Learn one verse of this Gospel by heart and say it together at grace.'],
  '12-14': ['Read the passage slowly twice and notice where the virtue is tested in it.', 'Think of one situation this week where the virtue will cost you something, and plan for it.', 'Talk with a parent about where you find this virtue hardest at school or online.', 'Keep a one-line note each night of where you met this virtue, in yourself or in someone else.', 'Ask a friend or sibling how you could live this virtue better, and really listen.', 'Put the Gospel reference as your phone lock-screen note for the week.', 'Pray for someone who models this virtue and thank God for them by name.'],
  '15-18': ['Pray with the passage in lectio divina and ask where the virtue is being asked of you.', 'Read the Catechism references on this virtue and connect them to Matthew\'s Gospel.', 'Identify one habit that undermines this virtue and choose a concrete counter-habit.', 'Journal each night for a week: where did I meet Christ, Emmanuel, in this virtue today?', 'Discuss with someone you trust how this Gospel challenges the culture around you.', 'Make one costly choice this week that only makes sense in the light of the Sermon on the Mount.', 'End each day with a short examen focused on this virtue alone.'],
};
const Q = {
  '2-4': (w, v) => ['Who is in the story?', 'Can we be ' + v.toLowerCase() + ' like Jesus today?'],
  '5-7': (w, v) => [w, 'What does ' + v.toLowerCase() + ' look like at home?', 'What is one kind thing our family will do before next Sunday?'],
  '8-11': (w, v) => [w, 'Where do you see ' + v.toLowerCase() + ' in this Gospel?', 'What would make it hard to live this at school?', 'What is one thing our family will do before next Sunday?'],
  '12-14': (w, v) => [w, 'Which character would you most likely be, honestly?', 'How does this Gospel challenge the way people usually think?', 'Where is ' + v.toLowerCase() + ' most tested in your life right now?'],
  '15-18': (w, v) => [w, 'What does this passage reveal about who Jesus is?', 'Where does the culture around you push against this Gospel?', 'How would ' + v.toLowerCase() + ', lived fully, change one relationship of yours?'],
};
let lessons = 0, talks = 0;
for (const age of AGES) {
  fs.mkdirSync('content/content/virtue-lessons/cycle-a/' + age, { recursive: true });
  fs.mkdirSync('content/content/discussion-guides/cycle-a/' + age, { recursive: true });
}
if (WEEKS.length !== 52) throw new Error('expected 52 weeks');
WEEKS.forEach(([slug, title, ref, simple, full, why, wonder], i) => {
  const week = i + 1; const k = i % 7; const d = byWeek.get(week);
  for (const age of AGES) {
    const scr = JSON.stringify([ref, ...(d.scripture_refs || [])]); const ccc = JSON.stringify(d.ccc_refs || []);
    const vfm = ['---', 'id: virtue-a-' + d.id + '-' + age, 'virtue_id: ' + d.id, 'age_group: "' + age + '"', 'title: ' + JSON.stringify(d.title), 'week_number: ' + week, 'year_cycle: A', 'scripture_refs: ' + scr, 'ccc_refs: ' + ccc, 'sources: ["shared/virtues.json", "Lectionary for Mass, Sunday Year A", "CCC"]', 'review_status: approved_draft', '---', ''].join('\n');
    const young = age === '2-4' || age === '5-7';
    const gospel = young ? simple : why;
    const vbody = '# ' + d.title + '\n\n' + d.definition + '\n\n**This week\'s Gospel (Year A):** ' + title + ', ' + ref + '\n\n## The Gospel and the virtue\n' + gospel + '\n\n## In our family\n' + HOME[age][k] + (young ? ' ' + wonder : '') + '\n';
    fs.writeFileSync(path.join('content/content/virtue-lessons/cycle-a', age, String(week).padStart(2, '0') + '-' + d.id + '.md'), vfm + '\n' + vbody);
    lessons++;
    const dfm = ['---', 'id: discuss-a-' + d.id + '-' + age, 'age_group: "' + age + '"', 'title: ' + JSON.stringify('Family Discussion: ' + title), 'theme: ' + JSON.stringify(d.title), 'week_number: ' + week, 'year_cycle: A', 'scripture_refs: ' + JSON.stringify([ref]), 'ccc_refs: ' + ccc, 'sources: ["Lectionary for Mass, Sunday Year A", "shared/virtues.json"]', 'review_status: approved_draft', '---', ''].join('\n');
    const qs = Q[age](wonder, d.title);
    const dbody = '# Discussion: ' + title + '\n\n**Sunday Gospel (Year A):** ' + ref + '  \n**Virtue of the week:** ' + d.title + '\n\n## Open\n' + (young ? simple : 'Read ' + ref + ' together, one voice at a time.') + '\n\n## Questions\n' + qs.map((q, j) => (j + 1) + '. ' + q).join('\n') + '\n\n## Closing prayer\nLord Jesus, thank You for speaking to our family in this Gospel. Help us to grow in ' + d.title.toLowerCase() + ' this week. Amen.\n';
    fs.writeFileSync(path.join('content/content/discussion-guides/cycle-a', age, String(week).padStart(2, '0') + '-' + slug + '.md'), dfm + '\n' + dbody);
    talks++;
  }
});
console.log('cycle A formation', { lessons, talks });
