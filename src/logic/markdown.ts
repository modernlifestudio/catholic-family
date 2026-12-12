const HIDDEN_HEADING = /^##\s+(Master notes for adapters|For illustrators|Production note)\b/i;
const FRONTMATTER = /^---\r?\n[\s\S]*?\r?\n---\r?\n?/;
const INTERNAL_LINE =
  /^(review_status|review status|slug|sunday_id|year_cycle|age_group|agegroup|lectionary_number)\s*[:=]/i;

/** Drop production notes that are not for families. */
export function familyBody(markdown: string): string {
  const parts = stripFrontmatter(markdown).split(/\n(?=## )/);
  return parts
    .filter((part) => !HIDDEN_HEADING.test(part))
    .join('\n')
    .trim();
}

export function stripFrontmatter(markdown: string): string {
  return markdown.replace(FRONTMATTER, '');
}

export type MdBlock =
  | { type: 'heading'; level: 1 | 2 | 3; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'list'; ordered: boolean; items: string[] }
  | { type: 'quote'; text: string }
  | { type: 'rule' };

function tidyInline(text: string): string {
  return text
    .replace(/`([^`]*)`/g, (_match, inner: string) => (INTERNAL_LINE.test(String(inner).trim()) ? '' : String(inner)))
    .replace(/`/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\\([\\`*_{}[\]()#+\-.!])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

export function plainInline(text: string): string {
  return tidyInline(text)
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/(^|[\s])\*([^*]+)\*(?=[\s]|$)/g, '$1$2')
    .replace(/#{1,6}/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function parseMarkdown(markdown: string): MdBlock[] {
  const source = familyBody(markdown).replace(/\r\n/g, '\n');
  const lines = source.split('\n');
  const blocks: MdBlock[] = [];
  let paragraph: string[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;
  let quote: string[] = [];

  const flushParagraph = () => {
    if (!paragraph.length) return;
    const text = tidyInline(paragraph.join(' '));
    paragraph = [];
    if (text && !INTERNAL_LINE.test(plainInline(text))) blocks.push({ type: 'paragraph', text });
  };
  const flushList = () => {
    if (!list?.items.length) {
      list = null;
      return;
    }
    blocks.push({ type: 'list', ordered: list.ordered, items: list.items });
    list = null;
  };
  const flushQuote = () => {
    if (!quote.length) return;
    const text = tidyInline(quote.join(' '));
    quote = [];
    if (text) blocks.push({ type: 'quote', text });
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      flushParagraph();
      flushList();
      flushQuote();
      continue;
    }
    if (INTERNAL_LINE.test(line.replace(/`/g, ''))) continue;
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(line)) {
      flushParagraph();
      flushList();
      flushQuote();
      blocks.push({ type: 'rule' });
      continue;
    }
    const heading = line.match(/^(#{1,6})\s+(.*?)\s*#*$/);
    if (heading) {
      flushParagraph();
      flushList();
      flushQuote();
      const text = plainInline(heading[2] ?? '');
      if (!text) continue;
      const level = Math.min(3, heading[1].length) as 1 | 2 | 3;
      blocks.push({ type: 'heading', level, text });
      continue;
    }
    const quoted = line.match(/^>\s?(.*)/);
    if (quoted) {
      flushParagraph();
      flushList();
      quote.push(quoted[1] ?? '');
      continue;
    }
    const bullet = line.match(/^[-*+]\s+(.*)/);
    const numbered = line.match(/^\d+[.)]\s+(.*)/);
    if (bullet || numbered) {
      flushParagraph();
      flushQuote();
      const ordered = Boolean(numbered);
      if (!list || list.ordered !== ordered) {
        flushList();
        list = { ordered, items: [] };
      }
      const item = tidyInline((bullet ?? numbered)?.[1] ?? '');
      if (item) list.items.push(item);
      continue;
    }
    flushList();
    flushQuote();
    // A bold label line ("**Theme:** ...") starts its own line, and a hard break (two trailing spaces or a backslash) ends one.
    if (paragraph.length && /^\*\*[^*]+:\*\*/.test(line)) flushParagraph();
    paragraph.push(line.replace(/\\$/, ''));
    if (/( {2,}|\\)$/.test(raw.replace(/\r$/, ''))) flushParagraph();
  }
  flushParagraph();
  flushList();
  flushQuote();
  return blocks;
}

export function plainMarkdown(markdown: string): string {
  return parseMarkdown(markdown)
    .filter((block) => block.type !== 'rule')
    .map((block) => {
      if (block.type === 'list') return block.items.map((item) => plainInline(item)).join('\n');
      if (block.type === 'heading' || block.type === 'quote') return block.text;
      if (block.type === 'paragraph') return plainInline(block.text);
      return '';
    })
    .filter(Boolean)
    .join('\n')
    .trim();
}

export function firstParagraph(markdown: string): string {
  const blocks = parseMarkdown(markdown);
  const paragraph = blocks.find((block) => block.type === 'paragraph' && plainInline(block.text).length > 40);
  const text = paragraph && paragraph.type === 'paragraph' ? plainInline(paragraph.text) : plainMarkdown(markdown);
  return text.replace(/\s+/g, ' ').trim().slice(0, 280);
}

export function previewText(markdown: string, limit = 140): string {
  const plain = plainMarkdown(markdown).replace(/\s+/g, ' ').trim();
  if (plain.length <= limit) return plain;
  return `${plain.slice(0, limit - 1).trim()}…`;
}
