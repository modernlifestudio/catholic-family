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
  return text
    .split('\n')
    .map((line) => line.match(/^\d+\.\s+(.+)/)?.[1]?.trim())
    .filter((line): line is string => Boolean(line));
}

export function reviewLabel(status: string): string {
  if (status === 'verified') return 'Marked verified in this library';
  if (status === 'DRAFT_NEEDS_REVIEW') return 'Draft — needs review';
  return 'Approved draft — pending human theological review';
}

export function stripMarkup(text: string): string {
  return plainMarkdown(text).replace(/\s+/g, ' ').trim();
}
