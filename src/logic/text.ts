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
