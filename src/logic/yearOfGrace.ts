import { addDays, adventStart } from '../calendar/litCal';

/** Solemnity of Christ the King: the last Sunday before Advent. */
export function christTheKing(year: number): string {
  return addDays(adventStart(year), -7);
}

/** True on Christ the King and on 31 December, when the Year of Grace card appears on Home. */
export function yearOfGraceDay(date: string): boolean {
  return date === christTheKing(Number(date.slice(0, 4))) || date.endsWith('-12-31');
}
