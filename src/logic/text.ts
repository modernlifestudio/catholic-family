const HIDDEN_HEADING = /^##\s+(Master notes for adapters|For illustrators|Production note)\b/i;

/** Drop production notes that are not for families. */
export function familyBody(markdown: string): string {
  const parts = markdown.split(/\n(?=## )/);
  return parts
    .filter((part) => !HIDDEN_HEADING.test(part))
    .join('\n')
    .trim();
}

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

export function firstParagraph(markdown: string): string {
  const body = familyBody(markdown)
    .replace(/^#.+$/gm, '')
    .replace(/\*\*/g, '')
    .replace(/`/g, '');
  const paragraph = body
    .split(/\n\s*\n/)
    .map((part) => part.replace(/\s+/g, ' ').trim())
    .find((part) => part.length > 40 && !part.startsWith('-') && !part.startsWith('**'));
  return (paragraph ?? body.replace(/\s+/g, ' ').trim()).slice(0, 280);
}

export function reviewLabel(status: string): string {
  if (status === 'verified') return 'Marked verified in this library';
  if (status === 'DRAFT_NEEDS_REVIEW') return 'Draft — needs review';
  return 'Approved draft — pending human theological review';
}

export function stripMarkup(text: string): string {
  return text.replace(/[#*_`>]/g, '').replace(/\s+/g, ' ').trim();
}
