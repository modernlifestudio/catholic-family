// Build 17: Cycle C (Year of Luke) virtue lessons and family discussions for all five bands, tagged year_cycle: C.
// Each week pairs the shared virtue of the week with that week's Year C Sunday Gospel (content/b17/m2/bible-c-*.mjs).
import fs from 'node:fs';
import path from 'node:path';
import a from '../content/b17/m2/bible-c-1.mjs';
import b from '../content/b17/m2/bible-c-2.mjs';
import c from '../content/b17/m2/bible-c-3.mjs';
const WEEKS = [...a, ...b, ...c];
const defs = JSON.parse(fs.readFileSync('content/shared/virtues.json', 'utf8')).virtues;
const byWeek = new Map(defs.map((d) => [d.week_number, d]));
const AGES = ['2-4', '5-7', '8-11', '12-14', '15-18'];
const HOME = {
  '2-4': ['Retell the Gospel with toys, then name the virtue in one happy word.', 'Draw the Gospel scene together and say the virtue word as you colour.', 'Catch your little one living the virtue and say, "That is like Jesus!"', 'Whisper the virtue word at bedtime with a hug and a Sign of the Cross.', 'Act out the Gospel with your child and cheer the kind ending.', 'Point to Jesus in a picture of this Gospel and thank Him together.', 'Sing a short Alleluia after telling the Gospel, then do one small kind act.'],
  '5-7': ['Talk about how someone in this Gospel shows the virtue, then choose one way to copy them.', 'Put a sticker on the fridge chart each time someone lives the virtue this week.', 'Draw the Gospel as a comic and add a speech bubble showing the virtue.', 'At tea, everyone shares one moment they saw the virtue today.', 'Make a small card with the virtue word and the Gospel reference for the prayer corner.', 'Act out the Gospel and stop halfway to ask what the virtue would do next.', 'Say a one-line prayer each night asking Jesus for this virtue.'],
  '8-11': ['Read the Gospel aloud before Sunday Mass and find the moment the virtue shows.', 'Write the virtue and the reference on a card and keep it in your school bag.', 'Choose one practical way to live the virtue at school and report back on Sunday.', 'Each evening, name one time you lived the virtue and one time the chance slipped past.', 'Find a saint who lived this virtue and share their story at tea.', 'Plan one family act of service that puts the virtue and the Gospel into practice.', 'Learn one verse of this Gospel by heart and say it together at grace.'],
  '12-14': ['Read the passage slowly twice and notice where the virtue is tested in it.', 'Think of one situation this week where the virtue will cost you something, and plan for it.', 'Talk with a parent about where you find this virtue hardest at school or online.', 'Keep a one-line note each night of where the virtue showed up, or did not.', 'Ask a friend or sibling how you could live this virtue better, and listen.', 'Put the reference as your phone lock-screen note for the week.', 'Pray for someone who models this virtue and thank God for them by name.'],
  '15-18': ['Pray with the passage in lectio divina and ask where the virtue is being asked of you.', 'Read the Catechism references on this virtue and connect them to the Gospel.', 'Identify one habit that undermines this virtue and choose a concrete counter-habit.', 'Journal each night for a week: where did I meet Christ in this virtue today?', 'Discuss with someone you trust how this Gospel challenges the culture around you.', 'Make one costly choice this week that only makes sense in the light of this Gospel.', 'End each day with a short examen focused on this virtue alone.'],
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
  fs.mkdirSync('content/content/virtue-lessons/cycle-c/' + age, { recursive: true });
  fs.mkdirSync('content/content/discussion-guides/cycle-c/' + age, { recursive: true });
}
WEEKS.forEach(([slug, title, ref, simple, full, why, wonder], i) => {
  const week = i + 1; const k = i % 7; const d = byWeek.get(week);
  for (const age of AGES) {
    const scr = JSON.stringify([ref, ...(d.scripture_refs || [])]); const ccc = JSON.stringify(d.ccc_refs || []);
    const vfm = ['---', 'id: virtue-c-' + d.id + '-' + age, 'virtue_id: ' + d.id, 'age_group: "' + age + '"', 'title: ' + JSON.stringify(d.title), 'week_number: ' + week, 'year_cycle: C', 'scripture_refs: ' + scr, 'ccc_refs: ' + ccc, 'sources: ["shared/virtues.json", "Lectionary for Mass, Sunday Year C", "CCC"]', 'review_status: approved_draft', '---', ''].join('\n');
    const young = age === '2-4' || age === '5-7';
    const gospel = young ? simple : why;
    const vbody = '# ' + d.title + '\n\n' + d.definition + '\n\n**This week\'s Gospel (Year C):** ' + title + ', ' + ref + '\n\n## The Gospel and the virtue\n' + gospel + '\n\n## In our family\n' + HOME[age][k] + (young ? ' ' + wonder : '') + '\n';
    fs.writeFileSync(path.join('content/content/virtue-lessons/cycle-c', age, String(week).padStart(2, '0') + '-' + d.id + '.md'), vfm + '\n' + vbody);
    lessons++;
    const dfm = ['---', 'id: discuss-c-' + d.id + '-' + age, 'age_group: "' + age + '"', 'title: ' + JSON.stringify('Family Discussion: ' + title), 'theme: ' + JSON.stringify(d.title), 'week_number: ' + week, 'year_cycle: C', 'scripture_refs: ' + JSON.stringify([ref]), 'ccc_refs: ' + ccc, 'sources: ["Lectionary for Mass, Sunday Year C", "shared/virtues.json"]', 'review_status: approved_draft', '---', ''].join('\n');
    const qs = Q[age](wonder, d.title);
    const dbody = '# Discussion: ' + title + '\n\n**Sunday Gospel (Year C):** ' + ref + '  \n**Virtue of the week:** ' + d.title + '\n\n## Open\n' + (young ? simple : 'Read ' + ref + ' together, one voice at a time.') + '\n\n## Questions\n' + qs.map((q, j) => (j + 1) + '. ' + q).join('\n') + '\n\n## Closing prayer\nLord Jesus, thank You for speaking to our family in this Gospel. Help us to grow in ' + d.title.toLowerCase() + ' this week. Amen.\n';
    fs.writeFileSync(path.join('content/content/discussion-guides/cycle-c', age, String(week).padStart(2, '0') + '-' + slug + '.md'), dfm + '\n' + dbody);
    talks++;
  }
});
console.log('cycle C formation', { lessons, talks });
