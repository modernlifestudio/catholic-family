import metaJson from '../generated/romcal/meta.json';
import { requireRegion } from '../generated/romcal/regions';
import type { CalMeta, DayData } from './litCal';

const cache = new Map<string, DayData | null>();

export function calendarMeta(): CalMeta {
  return metaJson as unknown as CalMeta;
}

/** Loads a region's days on first use; 'general' is the General Roman Calendar. */
export function regionDays(region: string): DayData | null {
  if (!cache.has(region)) cache.set(region, (requireRegion(region) as DayData | null) ?? null);
  return cache.get(region) ?? null;
}
