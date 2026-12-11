import { AppText } from '../components/ui';
import type { Roots } from './content';

export function rootsLine(roots: Roots): string {
  const parts: string[] = [];
  if (roots.scripture.length) parts.push(roots.scripture.join('; '));
  if (roots.ccc.length) parts.push('CCC ' + roots.ccc.join(', '));
  if (roots.other?.length) parts.push(roots.other.join('; '));
  return parts.join(' · ');
}

export function RootsText({ roots }: { roots: Roots }) {
  return <AppText variant="small">{rootsLine(roots)}</AppText>;
}
