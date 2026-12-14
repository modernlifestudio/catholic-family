import { useSyncExternalStore } from 'react';

/**
 * Build 22: which side of the app the family is in. Kids Space screens never show a buy button;
 * they say "Ask a grown-up" instead. Set from the route: Kids Space and the kid picker switch to
 * 'kids'; the Entry Hub and Parents Space switch back to 'parents'. Other screens keep the last side,
 * so a story or game opened from Kids Space still counts as a child screen.
 */
export type Space = 'kids' | 'parents';

let current: Space = 'parents';
const listeners = new Set<() => void>();

export function spaceForPath(path: string, previous: Space): Space {
  if (path === '/kids' || path.startsWith('/kids/') || path === '/kid-space' || path.startsWith('/kid-space/')) return 'kids';
  if (path === '/' || path === '/parents' || path.startsWith('/parents/') || path === '/paywall' || path === '/trial') return 'parents';
  return previous;
}

export function setSpaceFromPath(path: string): void {
  const next = spaceForPath(path, current);
  if (next === current) return;
  current = next;
  for (const listener of listeners) listener();
}

export function currentSpace(): Space {
  return current;
}

export function useSpace(): Space {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => current,
    () => current,
  );
}
