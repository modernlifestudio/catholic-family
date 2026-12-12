import type { AgeBand } from '../content/types';
import type { Season } from '../calendar/litCal';

/**
 * Sunday Readings family prep. Built from the Sunday's Gospel theme and its "listen for" words,
 * in our own words. No liturgical texts are reproduced.
 */
export type PrepInput = { theme: string; words: string[]; gospel: string | null; season: Season };
export type SundayPrep = { before: string; listenFor: string[]; drive: string[]; season: string };

const SEASON_TIE: Record<string, string> = {
  advent: 'Advent: we are getting ready for Jesus. Notice the purple and the Advent wreath.',
  christmas: 'Christmas: God has come close to us. Notice the crib and the white and gold.',
  lent: 'Lent: forty days of praying, sharing and saying sorry. Notice the purple and the quiet.',
  easter: 'Easter: Jesus is risen! Notice the Easter candle and the Alleluias.',
  ordinary: 'Ordinary Time: the growing season. Notice the green, and how Jesus teaches us to grow.',
};

export function seasonTie(season: Season): string {
  const key = String(season).toLowerCase();
  const hit = Object.keys(SEASON_TIE).find((k) => key.includes(k));
  return SEASON_TIE[hit ?? 'ordinary'];
}

export function sundayPrep(input: PrepInput, band: AgeBand): SundayPrep {
  const words = input.words.slice(0, 3);
  const t = input.theme;
  const g = input.gospel ? ' (' + input.gospel + ')' : '';
  const young = band === '2-4' || band === '5-7';
  const teen = band === '12-14' || band === '15-18';
  const before = young
    ? 'This Sunday’s Gospel story: ' + t + '. Tell it simply in the car or at breakfast, then ask your child to listen for one word.'
    : teen
      ? 'This Sunday’s Gospel' + g + ': ' + t + '. If you can, read it together the night before and each pick one line to listen out for.'
      : 'This Sunday’s Gospel' + g + ': ' + t + '. Read it together beforehand, and give everyone one word to listen for.';
  const drive = young
    ? ['Did you hear one of our words? Which one?', 'What did Jesus do in the story?', 'What colour was the priest wearing?']
    : teen
      ? ['What line from the Gospel stayed with you, and why?', 'What would it look like to live “' + t + '” this week, at school or with friends?', 'Was there anything in the homily you agreed or disagreed with?']
      : ['Which of our words did you hear first?', 'Why do you think Jesus said or did that?', 'What is one thing our family could do this week because of this Gospel?'];
  return { before, listenFor: words, drive, season: seasonTie(input.season) };
}
