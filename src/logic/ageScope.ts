import { AGE_BANDS, type AgeBand } from '../content/types';
import { itemMatchesAge } from './age';

/** Who may open a route: listed bands only, or a parent behind the Parent Gate. */
export type RouteRule = { kind: 'bands'; bands: readonly AgeBand[] } | { kind: 'parent' };

const TEENS: readonly AgeBand[] = ['12-14', '15-18'];

/** Screens that are not for every age band. Item detail routes are checked per item instead. */
export const ROUTE_RULES: Record<string, RouteRule> = {
  compass: { kind: 'bands', bands: TEENS },
  sparring: { kind: 'bands', bands: TEENS },
  decoder: { kind: 'bands', bands: ['5-7', '8-11', '12-14', '15-18'] },
  examen: { kind: 'bands', bands: ['8-11', '12-14', '15-18'] },
  'quiet-room': { kind: 'bands', bands: TEENS },
  coach: { kind: 'parent' },
  milestones: { kind: 'parent' },
  assistant: { kind: 'parent' },
  progress: { kind: 'parent' },
};

/** Detail routes whose item carries an age group. */
export const ITEM_ROUTES = [
  'gospel',
  'guide',
  'feast',
  'monthly',
  'discussion',
  'prayer',
  'quiz',
  'story',
  'printable',
  'programme',
  'saint',
  'prayer-book',
] as const;
export type ItemRoute = (typeof ITEM_ROUTES)[number];

export function routeSegments(pathname: string): string[] {
  return pathname.split('?')[0].split('/').filter(Boolean).filter((part) => !part.startsWith('('));
}

export function ruleFor(pathname: string): RouteRule | null {
  const [first] = routeSegments(pathname);
  return first ? ROUTE_RULES[first] ?? null : null;
}

export type ScopeItem = { ageGroup?: string | null; ages?: string[] | null };

export type ScopeDecision = 'allow' | 'out-of-band' | 'parent-only';

/**
 * The single age-lock decision used by every guarded screen.
 * 'all-ages' is a gated parent setting, so it opens band routes and items; parent tools always need the gate.
 */
export function decideScope(input: {
  rule: RouteRule | null;
  item: ScopeItem | null;
  band: AgeBand;
  access: 'age-matched' | 'all-ages';
  parentOpen: boolean;
}): ScopeDecision {
  const { rule, item, band, access, parentOpen } = input;
  if (rule?.kind === 'parent') return parentOpen ? 'allow' : 'parent-only';
  if (parentOpen) return 'allow';
  if (rule?.kind === 'bands' && access === 'age-matched' && !rule.bands.includes(band)) return 'out-of-band';
  if (item && !itemMatchesAge(item, band, access)) return 'out-of-band';
  return 'allow';
}

/** Changing whose app it is (another child, or Everyone) needs the Parent Gate; re-selecting the current one does not. */
export function switchNeedsParent(currentId: string | null, nextId: string): boolean {
  return currentId !== nextId;
}

/** Age chips on Games and Parent Tips only preview a band; the child's saved band never changes there. */
export function previewNeedsParent(savedBand: AgeBand, previewBand: AgeBand): boolean {
  return savedBand !== previewBand;
}

export function bandsBelowOrEqual(band: AgeBand): AgeBand[] {
  return AGE_BANDS.slice(0, AGE_BANDS.indexOf(band) + 1);
}
