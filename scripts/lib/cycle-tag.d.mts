export function cycleTag(data: Record<string, unknown> | null | undefined, file?: string): 'A' | 'B' | 'C' | null;
export function withCycle<T extends object>(item: T, data: Record<string, unknown> | null | undefined, file?: string): T & { yearCycle?: 'A' | 'B' | 'C' };
