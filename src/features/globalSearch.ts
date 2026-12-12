import { bibleStories, prayers, quizzes, saints } from '../content/catalog';
import { PAGES } from '../colouring/pages';
import type { GlobalDoc } from '../logic/uxWave3';
import { BIG_QUESTIONS } from './bigQuestions';
import { LECTIO_PATHS } from './lectio';
import { PARENT_QA } from './parentCoachQA';
import { SACRAMENT_PATHS } from './sacramentPaths';
import { STATIONS } from './stations';
import { HOME_CUSTOMS } from './ukCustoms';
import { UK_IRISH_SAINTS } from './ukSaints';

let cache: GlobalDoc[] | null = null;

/** One on-device index across every section. Built once, then reused. */
export function globalIndex(): GlobalDoc[] {
  if (cache) return cache;
  const docs: GlobalDoc[] = [];
  for (const p of prayers) docs.push({ kind: 'prayer', id: p.id, title: p.title, text: p.shelf + ' ' + p.text.slice(0, 400) });
  for (const s of bibleStories) if (s.kind === 'bible-story') docs.push({ kind: 'story', id: s.id, title: s.title, text: (s.theme ?? '') + ' ' + (s.testament ?? ''), ageGroup: s.ageGroup });
  for (const s of saints) docs.push({ kind: 'saint', id: s.id, title: s.name, text: s.role + ' ' + s.patronage.join(' ') });
  for (const s of UK_IRISH_SAINTS) if (!s.catalogId) docs.push({ kind: 'saint', id: 'uk:' + s.id, title: s.name, text: s.nation + ' ' + s.patronage.join(' ') + ' ' + s.young });
  for (const q of quizzes) docs.push({ kind: 'quiz', id: q.id, title: q.title.replace(/^Quiz:\s*/i, ''), text: q.theme, ageGroup: q.ageGroup });
  for (const p of SACRAMENT_PATHS) docs.push({ kind: 'sacrament', id: p.id, title: p.title + ' preparation', text: p.intro + ' ' + p.steps.map((s) => s.title).join(' ') });
  for (const q of PARENT_QA) docs.push({ kind: 'coach', id: q.id, title: q.question, text: q.answer });
  for (const s of STATIONS) docs.push({ kind: 'station', id: String(s.n), title: 'Station ' + s.n + ': ' + s.title, text: 'stations of the cross way of the cross ' + s.older });
  for (const p of PAGES) docs.push({ kind: 'quiet', id: p.id, title: p.title, text: 'colouring quiet page ' + (p.big ? 'big shapes toddler' : '') });
  for (const q of BIG_QUESTIONS) docs.push({ kind: 'question', id: q.id, title: q.question, text: q.answer, ageGroup: '12-14' });
  for (const l of LECTIO_PATHS) docs.push({ kind: 'lectio', id: l.id, title: l.title, text: 'lectio divina gospel ' + l.ref + ' ' + l.focus });
  for (const c of HOME_CUSTOMS) docs.push({ kind: 'custom', id: c.id, title: c.title, text: c.when + ' ' + c.about + ' ' + c.nations.join(' ') });
  cache = docs;
  return docs;
}
