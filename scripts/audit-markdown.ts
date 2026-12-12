/** QA: renders every long-form body through the app's markdown parser and inline splitter, and reports leftover syntax. */
import fs from 'node:fs';
import { parseMarkdown } from '../src/logic/markdown';

const read = (f: string) => JSON.parse(fs.readFileSync('src/generated/' + f, 'utf8'));
const stories = read('bible-stories.json') as { id: string; title: string; body: string }[];
const formation = read('formation.json');
const sets: [string, { id: string; title: string; body: string }[]][] = [
  ['story', stories],
  ['guide', formation.guides],
  ['discussion', formation.discussions],
  ['monthly', formation.monthly],
  ['printable', formation.printables],
];
function inlineOut(text: string): string {
  const cleaned = text.replace(/\x60/g, '').replace(/#/g, '');
  return cleaned
    .split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g)
    .filter(Boolean)
    .map((p) => (p.startsWith('**') && p.endsWith('**') && p.length > 4 ? p.slice(2, -2) : p.startsWith('*') && p.endsWith('*') && p.length > 2 ? p.slice(1, -1) : p))
    .join('');
}
const issues: Record<string, string[]> = {};
const add = (k: string, v: string) => (issues[k] ??= []).push(v);
for (const [kind, list] of sets) {
  for (const item of list ?? []) {
    if (!item.body) continue;
    const blocks = parseMarkdown(item.body);
    const first = blocks[0];
    if (first && first.type === 'heading' && first.level === 1) add(kind + ':leading-h1-duplicates-title', item.id);
    for (const b of blocks) {
      const texts = b.type === 'list' ? b.items : b.type === 'paragraph' || b.type === 'quote' ? [b.text] : b.type === 'heading' ? [b.text] : [];
      for (const t of texts) {
        const out = b.type === 'heading' ? t : inlineOut(t);
        if (/\*|(^|\s)_\w|\x60|\]\(|<\/?[a-z]/i.test(out)) add(kind + ':leftover-syntax', item.id + ' :: ' + out.slice(0, 120));
        if (/undefined|NaN|\[object/.test(out)) add(kind + ':undefined', item.id);
        if (b.type === 'paragraph' && (t.match(/\*\*[^*]+:\*\*/g) ?? []).length >= 2) add(kind + ':run-together-labels', item.id + ' :: ' + out.slice(0, 100));
      }
    }
  }
}
for (const [k, v] of Object.entries(issues)) console.log(k, v.length, '\n   ' + v.slice(0, 4).join('\n   '));
console.log('done');
