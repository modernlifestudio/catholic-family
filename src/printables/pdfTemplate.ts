import { colouringSvg, packModel, type PackKind } from '../logic/sheets';
import type { ColouringPage } from '../colouring/pages';

/** Designed, print-ready A4/Letter HTML for every printable kind. Pure, so it is tested without the app. */
export type PdfKind = PackKind | 'parent-guide';
export type PdfInput = {
  title: string;
  theme: string;
  age: string;
  kind?: PdfKind;
  scripture?: string | null;
  ccc?: string | null;
  materials?: string[];
  body?: string | null;
  plate?: ColouringPage | null;
};

const esc = (v: string) => v.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] || c);

const AGE_LABEL: Record<string, string> = { '2-4': 'Ages 2–4', '5-7': 'Ages 5–7', '8-11': 'Ages 8–11', '12-14': 'Ages 12–14', '15-18': 'Ages 15–18', shared: 'For parents' };
const KIND_LABEL: Record<PdfKind, string> = { colouring: 'Colouring sheet', trace: 'Trace and draw', puzzle: 'Activity worksheet', exam: 'Study worksheet', journal: 'Prayer journal', 'parent-guide': 'Parent guide' };

/** A colouring page as an SVG string, outlines only, ready for crayons. */
export function plateSvg(page: ColouringPage): string {
  const paths = page.regions
    .map((r) => '<path d="' + esc(r.d) + '" fill="#ffffff" fill-rule="' + (r.evenOdd ? 'evenodd' : 'nonzero') + '" stroke="#2E2A3A" stroke-width="' + (r.id === 'background' ? 0 : page.big ? 3 : 1.4) + '" stroke-linejoin="round"/>')
    .join('');
  const lines = (page.lines ?? []).map((d) => '<path d="' + esc(d) + '" fill="none" stroke="#2E2A3A" stroke-width="1.4" stroke-linecap="round"/>').join('');
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="100%" height="100%">' + paths + lines + '</svg>';
}

function writingLines(n: number): string {
  return Array.from({ length: n }, () => '<div class="wl"></div>').join('');
}

function bodyToHtml(md: string): string {
  const out: string[] = [];
  let list: string[] = [];
  let ordered = false;
  const flush = () => {
    const tag = ordered ? 'ol' : 'ul';
    if (list.length) out.push('<' + tag + '>' + list.map((li) => '<li>' + inline(li) + '</li>').join('') + '</' + tag + '>');
    list = [];
  };
  for (const raw of md.split('\n')) {
    const line = raw.trim();
    if (!line) { flush(); continue; }
    if (/^#\s/.test(line)) continue;
    const h = line.match(/^#{2,3}\s+(.*)/);
    if (h) { flush(); out.push('<h3>' + inline(h[1]) + '</h3>'); continue; }
    const li = line.match(/^([-*]|\d+\.)\s+(.*)/);
    if (li) {
      const isOrdered = /\d/.test(li[1]);
      if (list.length && isOrdered !== ordered) flush();
      ordered = isOrdered;
      list.push(li[2]);
      continue;
    }
    flush();
    out.push('<p>' + inline(line) + '</p>');
  }
  flush();
  return out.join('');
}

function inline(s: string): string {
  return esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>');
}

const STYLE = '@page { size: A4; margin: 14mm; } * { box-sizing: border-box; } ' +
  'body { margin: 0; font-family: Georgia, "Times New Roman", serif; color: #1B2A4A; background: #FFFDF8; } ' +
  '.page { border: 3px double #B08D4A; border-radius: 6px; padding: 18px 22px 14px; min-height: 260mm; position: relative; } ' +
  '.bar { height: 10px; margin: -18px -22px 14px; background: linear-gradient(90deg, #1B2A4A 0 70%, #B08D4A 70% 85%, #7A1F2B 85%); border-radius: 3px 3px 0 0; } ' +
  '.kicker { font-family: "Helvetica Neue", Arial, sans-serif; font-size: 10px; letter-spacing: .14em; text-transform: uppercase; color: #8C6A32; margin: 0 0 4px; } ' +
  'h1 { font-weight: normal; font-size: 30px; margin: 0 0 4px; } ' +
  '.rule { border: 0; border-top: 1px solid #B08D4A; margin: 10px 0 12px; } ' +
  '.meta { display: flex; gap: 14px; flex-wrap: wrap; font-family: "Helvetica Neue", Arial, sans-serif; font-size: 11px; color: #3E4C68; } ' +
  '.meta span { border: 1px solid #E3D6BC; border-radius: 12px; padding: 2px 10px; background: #FBF6EC; } ' +
  '.plate { border: 1.5px solid #1B2A4A; border-radius: 10px; margin: 12px auto; width: 118mm; height: 118mm; padding: 5mm; background: #fff; } ' +
  '.plate.small { width: 72mm; height: 72mm; margin: 6px auto; padding: 4mm; } ' +
  '.task { border: 1px solid #E3D6BC; border-radius: 8px; padding: 10px 12px; margin: 10px 0; page-break-inside: avoid; background: #fff; } ' +
  '.task h2 { font-size: 15px; font-weight: normal; margin: 0 0 6px; } .task h2 b { color: #8C6A32; font-weight: normal; margin-right: 6px; } ' +
  '.wl { border-bottom: 1px solid #9AA3B5; height: 30px; } .compact .wl { height: 25px; } .compact .task { margin: 7px 0; padding: 8px 12px; } ' +
  '.box { border: 1.5px dashed #9AA3B5; border-radius: 8px; height: 32mm; margin-top: 6px; } ' +
  '.check { display: flex; align-items: center; gap: 10px; margin: 6px 0; font-size: 14px; } .check i { width: 14px; height: 14px; border: 1.5px solid #1B2A4A; border-radius: 3px; display: inline-block; } ' +
  '.trace { font-size: 40px; letter-spacing: .08em; color: transparent; -webkit-text-stroke: 1.2px #9AA3B5; text-align: center; margin: 2px 0; } ' +
  '.note { font-family: "Helvetica Neue", Arial, sans-serif; font-size: 11.5px; color: #3E4C68; background: #FBF6EC; border-left: 3px solid #B08D4A; padding: 8px 10px; margin: 10px 0; } ' +
  '.guide p, .guide li { font-size: 13px; line-height: 1.55; } .guide h3 { font-size: 16px; font-weight: normal; color: #7A1F2B; margin: 14px 0 4px; } ' +
  '.foot { position: absolute; left: 22px; right: 22px; bottom: 8px; display: flex; justify-content: space-between; font-family: "Helvetica Neue", Arial, sans-serif; font-size: 9px; color: #8A93A6; border-top: 1px solid #E3D6BC; padding-top: 4px; }';

/** Builds the full HTML document handed to expo-print. Never a plain-text dump. */
export function printableHtml(input: PdfInput): string {
  const model = packModel({ age: input.age, theme: input.theme, scripture: input.scripture, ccc: input.ccc });
  const kind: PdfKind = input.kind ?? model.kind;
  const age = AGE_LABEL[input.age] ?? 'All ages';
  const meta = [
    '<span>' + esc(age) + '</span>',
    input.scripture ? '<span>Read: ' + esc(input.scripture) + '</span>' : '',
    input.ccc ? '<span>Catechism ' + esc(input.ccc) + '</span>' : '',
    input.materials && input.materials.length ? '<span>You need: ' + esc(input.materials.join(', ')) + '</span>' : '',
  ].join('');
  let main = '';
  if (kind === 'parent-guide') {
    main = '<div class="guide">' + bodyToHtml(input.body ?? '') + '</div>';
  } else {
    const art = input.plate ? plateSvg(input.plate) : colouringSvg(model.symbol, input.theme).replace(/^<\?xml[^>]*>\s*/, '');
    const plate = kind === 'colouring' || kind === 'trace' ? '<div class="plate' + (kind === 'trace' ? ' small' : '') + '">' + art + '</div>' : '';
    const trace = kind === 'trace' ? '<div class="trace">' + esc(input.theme) + '</div>' : '';
    // Writing space shrinks as prompts grow so every sheet stays on one A4 page.
    const linesPer = kind === 'colouring' ? 1 : kind === 'trace' ? 1 : kind === 'puzzle' ? 3 : model.prompts.length >= 5 ? 3 : 4;
    const tasks = model.prompts
      .map((p, i) => '<div class="task"><h2><b>' + (i + 1) + '</b>' + esc(p) + '</h2>' + (kind === 'trace' && i === 1 ? '<div class="box"></div>' : writingLines(linesPer)) + '</div>')
      .join('');
    const checks = '<div class="task"><h2><b>✓</b>This week</h2>' + ['We read the citation together', 'We prayed together', 'We chose one act of love'].map((c) => '<div class="check"><i></i>' + esc(c) + '</div>').join('') + '</div>';
    main = '<div class="' + (model.prompts.length >= 5 ? 'compact' : 'roomy') + '">' + plate + trace + tasks + checks + '<div class="note">' + esc(model.parentNote) + '</div></div>';
  }
  return '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>' + esc(input.title) + '</title><style>' + STYLE + '</style></head><body><div class="page"><div class="bar"></div>' +
    '<p class="kicker">' + esc(KIND_LABEL[kind]) + ' · Catholic Family</p><h1>' + esc(input.theme || input.title) + '</h1><div class="meta">' + meta + '</div><hr class="rule"/>' + main +
    '<div class="foot"><span>Catholic Family · ' + esc(age) + '</span><span>Scripture is cited, not reprinted. Read it from your family Bible.</span></div></div></body></html>';
}

/** Several designed sheets in one document, one A4 page each (for the seasonal bundles). */
export function printableBundleHtml(title: string, inputs: PdfInput[]): string {
  const pages = inputs.map((input) => {
    const html = printableHtml(input);
    return html.slice(html.indexOf('<body>') + 6, html.lastIndexOf('</body>'));
  });
  return '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>' + esc(title) + '</title><style>' + STYLE + ' .sheet { page-break-after: always; } .sheet:last-child { page-break-after: auto; }</style></head><body>' +
    pages.map((p) => '<div class="sheet">' + p + '</div>').join('') + '</body></html>';
}
