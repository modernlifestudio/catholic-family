export type SearchDoc = {
  kind: string;
  id: string;
  title: string;
  text: string;
  ageGroup?: string | null;
};

export function searchDocs(docs: SearchDoc[], query: string, limit = 30): SearchDoc[] {
  const tokens = query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length > 1);
  if (!tokens.length) return [];
  const scored: { doc: SearchDoc; score: number }[] = [];
  for (const doc of docs) {
    const haystack = `${doc.title} ${doc.text}`.toLowerCase();
    if (!tokens.every((token) => haystack.includes(token))) continue;
    const title = doc.title.toLowerCase();
    const score = tokens.reduce((total, token) => total + (title.includes(token) ? 3 : 1), 0);
    scored.push({ doc, score });
  }
  scored.sort((a, b) => b.score - a.score || a.doc.title.localeCompare(b.doc.title));
  return scored.slice(0, limit).map((row) => row.doc);
}
