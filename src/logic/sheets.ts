import type { AgeBand } from '../content/types';

export type PackKind = 'colouring' | 'trace' | 'puzzle' | 'exam' | 'journal';
export type SacredSymbol = 'cross' | 'heart' | 'dove' | 'candle' | 'rose' | 'fish' | 'star' | 'church';

export function packKind(age: AgeBand | string | null | undefined): PackKind {
  if (age === '2-4') return 'colouring';
  if (age === '5-7') return 'trace';
  if (age === '8-11') return 'puzzle';
  if (age === '12-14') return 'exam';
  return 'journal';
}

export function packSymbol(theme: string): SacredSymbol {
  const symbols: SacredSymbol[] = ['cross', 'heart', 'dove', 'candle', 'rose', 'fish', 'star', 'church'];
  let hash = 0;
  for (const char of theme) hash = (hash + char.charCodeAt(0)) % symbols.length;
  return symbols[hash] ?? 'cross';
}

export function colouringSvg(symbol: SacredSymbol, word: string): string {
  const plate = plates[symbol] ?? plates.cross;
  const safe = word.replace(/[&<>]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[char] || char);
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 420" width="320" height="420">
  <rect x="8" y="8" width="304" height="404" rx="24" fill="#fffdf8" stroke="#1B2A4A" stroke-width="3"/>
  ${plate}
  <text x="160" y="390" text-anchor="middle" font-family="Georgia, serif" font-size="28" fill="#1B2A4A">${safe}</text>
</svg>`;
}

const plates: Record<SacredSymbol, string> = {
  cross: `<rect x="138" y="70" width="44" height="250" rx="8" fill="none" stroke="#1B2A4A" stroke-width="6"/>
    <rect x="70" y="130" width="180" height="44" rx="8" fill="none" stroke="#1B2A4A" stroke-width="6"/>`,
  heart: `<path d="M160 290 C40 190 40 110 100 100 C140 92 160 120 160 120 C160 120 180 92 220 100 C280 110 280 190 160 290 Z" fill="none" stroke="#1B2A4A" stroke-width="6"/>`,
  dove: `<path d="M70 200 C120 120 200 120 250 170 C270 150 290 160 280 190 C250 210 180 230 90 210 Z" fill="none" stroke="#1B2A4A" stroke-width="6"/>
    <circle cx="230" cy="168" r="4" fill="#1B2A4A"/>`,
  candle: `<rect x="140" y="150" width="40" height="160" rx="6" fill="none" stroke="#1B2A4A" stroke-width="6"/>
    <path d="M160 150 C150 120 155 90 160 70 C165 90 170 120 160 150 Z" fill="none" stroke="#1B2A4A" stroke-width="6"/>`,
  rose: `<circle cx="160" cy="180" r="28" fill="none" stroke="#1B2A4A" stroke-width="6"/>
    <circle cx="160" cy="180" r="58" fill="none" stroke="#1B2A4A" stroke-width="6"/>
    <path d="M160 238 L160 330" fill="none" stroke="#1B2A4A" stroke-width="6"/>`,
  fish: `<path d="M70 190 C140 120 220 120 270 190 C220 250 140 250 70 190 Z" fill="none" stroke="#1B2A4A" stroke-width="6"/>
    <path d="M270 190 L310 150 L310 230 Z" fill="none" stroke="#1B2A4A" stroke-width="6"/>`,
  star: `<path d="M160 70 L184 150 L268 150 L200 198 L226 280 L160 230 L94 280 L120 198 L52 150 L136 150 Z" fill="none" stroke="#1B2A4A" stroke-width="6"/>`,
  church: `<path d="M70 300 L70 170 L160 90 L250 170 L250 300 Z" fill="none" stroke="#1B2A4A" stroke-width="6"/>
    <rect x="140" y="210" width="40" height="90" fill="none" stroke="#1B2A4A" stroke-width="6"/>
    <path d="M160 90 L160 50 M145 65 L175 65" fill="none" stroke="#1B2A4A" stroke-width="6"/>`,
};

export type PackModel = {
  kind: PackKind;
  symbol: SacredSymbol;
  kicker: string;
  prompts: string[];
  parentNote: string;
};

export function packModel(input: {
  age: AgeBand | string;
  theme: string;
  scripture?: string | null;
  ccc?: string | null;
}): PackModel {
  const age = input.age as AgeBand;
  const kind = packKind(age);
  const symbol = packSymbol(input.theme);
  const cite = input.scripture || 'the citation on this page';
  const ccc = input.ccc || 'the Catechism numbers on this page';
  if (kind === 'colouring') {
    return {
      kind,
      symbol,
      kicker: 'Colouring plate',
      prompts: [`Colour the shape.`, `A parent writes one word the child says about ${input.theme}.`],
      parentNote: 'Two crayons are enough. Stop while they are still willing. This plate is not the teen worksheet.',
    };
  }
  if (kind === 'trace') {
    return {
      kind,
      symbol,
      kicker: 'Trace and one picture',
      prompts: [`Trace the word ${input.theme}.`, 'Draw one way to live it today in the box.', 'Colouring is optional after the drawing.'],
      parentNote: 'The child marks the page. You hold the teaching and ask only one question.',
    };
  }
  if (kind === 'puzzle') {
    return {
      kind,
      symbol,
      kicker: 'Puzzle worksheet',
      prompts: [
        `What ${input.theme} is, in one sentence of your own.`,
        'Where you saw it this week.',
        'What you will do before Sunday.',
        `Reference line, not a copied verse: ${cite}.`,
      ],
      parentNote: 'Five minutes. Read the citation from a Bible. This is not a colouring page.',
    };
  }
  if (kind === 'exam') {
    return {
      kind,
      symbol,
      kicker: 'Worksheet',
      prompts: [
        `What does CCC ${ccc} protect in ${input.theme}?`,
        'Where is this costly for you?',
        'What next step will you choose yourself?',
        `Which citation will you look up? Start from ${cite}. Do not paste the verse.`,
      ],
      parentNote: 'A conversation, not a grade. One act can stay private from siblings.',
    };
  }
  return {
    kind,
    symbol,
    kicker: 'Prayer journal',
    prompts: [
      `Gratitude connected to ${input.theme}.`,
      'A failure I will not hide.',
      'A request for mercy.',
      'A resolution I could tell a confessor.',
      `Discussion: what objection do we actually have, and which Catechism number (${ccc}) will we read before we answer it?`,
    ],
    parentNote: 'Give them the citation and the Catechism numbers. Do not force a share. This is not a colouring page.',
  };
}

export function packHtml(input: { title: string; theme: string; age: string; scripture?: string | null; ccc?: string | null }): string {
  const model = packModel(input);
  const svg = colouringSvg(model.symbol, input.theme);
  const lines = model.prompts
    .map(
      (prompt, index) =>
        `<section><h2>${index + 1}. ${escapeHtml(prompt)}</h2><div class="line"></div><div class="line"></div></section>`,
    )
    .join('');
  const art =
    model.kind === 'colouring' || model.kind === 'trace'
      ? `<div class="plate">${svg}</div>`
      : '';
  return `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(input.title)}</title>
    <style>
      body { font-family: Georgia, serif; color: #1B2A4A; margin: 28px; background: #fffdf8; }
      h1 { font-weight: normal; margin-bottom: 0; }
      .kicker { letter-spacing: .08em; text-transform: uppercase; font-family: sans-serif; font-size: 12px; color: #8C6A32; }
      .line { border-bottom: 1px solid #1B2A4A; height: 36px; }
      .note { font-family: sans-serif; color: #3E4C68; }
      .plate svg { width: 260px; height: auto; }
    </style></head><body>
    <p class="kicker">${escapeHtml(model.kicker)} · ages ${escapeHtml(input.age)}</p>
    <h1>${escapeHtml(input.theme)}</h1>
    <p class="note">${escapeHtml(model.parentNote)}</p>
    ${art}
    ${lines}
    <p class="note">Catholic Family. Made for your family. Look up each Scripture reference together in your Bible.</p>
    </body></html>`;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[char] || char);
}
