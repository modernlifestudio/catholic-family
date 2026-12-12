/** QA: writes sample designed PDFs (HTML) and a Quiet Page SVG for a visual check in headless Chrome. */
import fs from 'node:fs';
import { PAGES } from '../src/colouring/pages';
import { PAGES_SAINTS } from '../src/colouring/pages3';
import { printableHtml, plateSvg } from '../src/printables/pdfTemplate';
const out = process.argv[2] ?? '/tmp/cf-samples';
fs.mkdirSync(out, { recursive: true });
const samples = [
  { title: 'Hope', theme: 'Hope', age: '2-4', scripture: 'Rom 15:13', ccc: 'CCC 1817', plate: PAGES_SAINTS[0] },
  { title: 'Watchfulness', theme: 'Watchfulness', age: '5-7', scripture: 'Mk 13:33', plate: PAGES_SAINTS[2] },
  { title: 'Forgiveness', theme: 'Forgiveness', age: '12-14', scripture: 'Mt 18:21-22', ccc: 'CCC 2843', plate: null },
];
samples.forEach((s, i) => fs.writeFileSync(out + '/pdf' + i + '.html', printableHtml(s)));
fs.writeFileSync(out + '/saint.svg', plateSvg(PAGES_SAINTS[4]));
console.log('wrote', samples.length, 'pdf samples; pages', PAGES.length);
