// Build 17: Cycle A/B/C tagging. A source item is tagged by front matter / JSON field (year_cycle, cycle or sunday_cycle)
// or by a path segment such as "cycle-a/" or a file suffix ".cycle-c.md". Untagged items stay shared (no yearCycle key),
// so existing Cycle B fallback content is emitted exactly as before.
export function cycleTag(data, file) {
  const raw = (data && (data.year_cycle ?? data.cycle ?? data.sunday_cycle)) ?? null;
  let tag = raw == null ? null : String(raw).trim().toUpperCase().replace(/^(YEAR|CYCLE)\s*/, '');
  if (!tag && file) { const m = String(file).match(/(?:^|[\/._-])cycle-?([abc])(?=[\/._-]|$)/i); if (m) tag = m[1].toUpperCase(); }
  if (!tag) return null;
  if (!['A', 'B', 'C'].includes(tag)) throw new Error('bad cycle tag ' + JSON.stringify(raw) + ' in ' + file);
  return tag;
}
export const withCycle = (item, data, file) => { const tag = cycleTag(data, file); return tag ? { ...item, yearCycle: tag } : item; };
