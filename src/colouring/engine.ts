/** Tap-to-fill colouring state: fill, undo, clear. Pure, so it is tested without the app. */
export type Fills = Record<string, string>;
export type ColouringState = { fills: Fills; history: Fills[] };

export const MAX_UNDO = 50;

export function startState(fills: Fills = {}): ColouringState {
  return { fills, history: [] };
}

export function fillRegion(state: ColouringState, regionId: string, colour: string): ColouringState {
  if (state.fills[regionId] === colour) return state;
  return { fills: { ...state.fills, [regionId]: colour }, history: [...state.history, state.fills].slice(-MAX_UNDO) };
}

export function undo(state: ColouringState): ColouringState {
  if (state.history.length === 0) return state;
  return { fills: state.history[state.history.length - 1], history: state.history.slice(0, -1) };
}

export function clearAll(state: ColouringState): ColouringState {
  if (Object.keys(state.fills).length === 0) return state;
  return { fills: {}, history: [...state.history, state.fills].slice(-MAX_UNDO) };
}

/** Saved progress: child id → page id → fills. Unknown regions are dropped when a page changes. */
export type SavedColouring = Record<string, Record<string, Fills>>;

export function saveFills(saved: SavedColouring, childId: string, pageId: string, fills: Fills): SavedColouring {
  return { ...saved, [childId]: { ...(saved[childId] ?? {}), [pageId]: fills } };
}

export function loadFills(saved: SavedColouring, childId: string, pageId: string, regionIds: string[]): Fills {
  const fills = saved[childId]?.[pageId] ?? {};
  return Object.fromEntries(Object.entries(fills).filter(([id]) => regionIds.includes(id)));
}
