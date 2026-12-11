import { plainMarkdown } from './markdown';

export { familyBody, firstParagraph, plainInline, previewText, plainMarkdown } from './markdown';

export function extractQuotations(text: string): string[] {
  const curly = text.match(/“[^”]{6,}”/g) ?? [];
  const straight = text.match(/"[^"\n]{8,}"/g) ?? [];
  return [...curly, ...straight];
}

export function extractLabeled(text: string, label: string): string | null {
  const pattern = new RegExp(`\\*\\*${label}[^*]*:\\*\\*\\s*(.+)`, 'i');
  const match = text.match(pattern);
  return match?.[1]?.replace(/`/g, '').trim() ?? null;
}

export function extractQuestions(text: string): string[] {
  const found: string[] = [];
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    const numbered = line.match(/^\d+\.\s+(.+)/);
    const bullet = line.match(/^[-*]\s+(.+)/);
    const item = (numbered?.[1] || bullet?.[1] || '').replace(/`/g, '').trim();
    if (!item) continue;
    const plain = item.replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
    if (plain.includes('?') || /^(who|what|how|where|why|when|can|which)\b/i.test(plain)) found.push(plain);
  }
  return found;
}

export function reviewLabel(status: string): string {
  if (status === 'verified') return 'Marked verified in this library';
  if (status === 'DRAFT_NEEDS_REVIEW') return 'Draft — needs review';
  return 'Approved draft — pending human theological review';
}

export function stripMarkup(text: string): string {
  return plainMarkdown(text).replace(/\s+/g, ' ').trim();
}


function normaliseHeading(value: string): string {
  return value
    .toLowerCase()
    .replace(/[*_#]/g, '')
    .replace(/[\u2018\u2019']/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Saint "Learn more" body without what the screen already shows (BUG_CF_011):
 * a heading that repeats the saint's name, and the Feast / Role / Patronage lines.
 */
export function saintMoreMarkdown(markdown: string, name: string): string {
  const target = normaliseHeading(name);
  const lines = markdown.replace(/\r\n?/g, '\n').split('\n');
  const kept = lines.filter((line) => {
    const heading = line.match(/^\s{0,3}#{1,6}\s+(.*)$/);
    if (heading && normaliseHeading(heading[1]) === target) return false;
    if (/^\s*\*\*(Feast|Role|Patronage[^*]*):?\*\*:?/i.test(line)) return false;
    return true;
  });
  return kept.join('\n').replace(/^\s*\n+/, '').replace(/\n{3,}/g, '\n\n');
}
