import type { AgeBand } from '../content/types';
import type { FamilyData } from './family';

/** Build 20: friendly colours and faces for the Who's Playing? cards, stable per child. */
export const KID_FACES = ['🦁', '🐑', '🕊️', '🐟', '🌟', '🌻', '🐻', '🦋'] as const;
export const KID_COLOURS = ['#F6C453', '#8FD3C1', '#F4A6A0', '#9DB8F2', '#C7A6F2', '#F2B880', '#A8D88A', '#F29CC0'] as const;

export function kidLook(index: number): { face: string; colour: string } {
  return { face: KID_FACES[index % KID_FACES.length], colour: KID_COLOURS[index % KID_COLOURS.length] };
}

/** Kids Space opens the Who's Playing? layer only on a device with more than one child. */
export function needsKidPicker(family: FamilyData | null): boolean {
  return !!family && family.children.length > 1;
}

export const PICKER_TITLE = 'Who’s playing?';

export function kidSpaceTitle(name: string | null, band: AgeBand): string {
  return name ? name + '’s space' : 'Ages ' + band.replace('-', '–');
}
