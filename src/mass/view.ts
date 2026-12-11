import type { AgeBand } from '../content/types';
import type { Celebration, Season } from '../calendar/litCal';
import { massSteps, type MassDay, type MassStep } from './outline';
import { RESPONSES, STEP_DECODER } from './responses';

export type MassMode = 'tracker' | 'order' | 'full';
export type QuietActivity = 'colouring' | 'reflection';

export const SEASON_NAMES: Record<Season, string> = {
  advent: 'Advent',
  christmas: 'Christmas',
  lent: 'Lent',
  triduum: 'Easter Triduum',
  easter: 'Easter',
  ordinary: 'Ordinary Time',
};

export const SEASON_MEANING: Record<Season, string> = {
  advent: 'Advent is the time of waiting and getting ready for Jesus at Christmas and when he comes again.',
  christmas: 'Christmas celebrates God becoming one of us in Jesus, born in Bethlehem.',
  lent: 'Lent is forty days of prayer, fasting and giving, getting our hearts ready for Easter.',
  triduum: 'The Triduum is the three holiest days: the Last Supper, the Cross and the Resurrection.',
  easter: 'Easter celebrates Jesus rising from the dead. It lasts fifty days, until Pentecost.',
  ordinary: 'Ordinary Time is the season of growing: we follow Jesus’ life and teaching week by week.',
};

export const COLOUR_HEX: Record<string, string> = {
  white: '#E9E2CF',
  red: '#B23A3A',
  green: '#3E7A52',
  purple: '#6B4C8A',
  rose: '#D58AA6',
  black: '#2A2A2A',
};

export function modeFor(band: AgeBand): MassMode {
  if (band === '2-4' || band === '5-7') return 'tracker';
  if (band === '8-11') return 'order';
  return 'full';
}

export function quietActivityFor(band: AgeBand): QuietActivity {
  return band === '12-14' || band === '15-18' ? 'reflection' : 'colouring';
}

export type RubricNote = { label: string; on: boolean };

/** The day's rules in plain words: Gloria, Creed, Alleluia. */
export function rubricNotes(day: MassDay): RubricNote[] {
  const ids = massSteps(day, '8-11').map((s) => s.id);
  return [
    { label: ids.includes('gloria') ? 'Gloria today' : 'No Gloria today', on: ids.includes('gloria') },
    { label: ids.includes('creed') ? 'Creed today' : 'No Creed today', on: ids.includes('creed') },
    { label: day.season === 'lent' ? 'No Alleluia in Lent' : 'Alleluia before the Gospel', on: day.season !== 'lent' },
  ];
}

export type MassStepView = MassStep & { responses: string[]; decoderIds: string[]; next: string | null; showGirm: boolean };

/** Everything one step of Mass mode shows for a band. Pure, so it is tested without the app. */
export function stepView(day: MassDay, band: AgeBand, index: number): MassStepView | null {
  const steps = massSteps(day, band);
  const step = steps[index];
  if (!step) return null;
  const mode = modeFor(band);
  return {
    ...step,
    responses: mode === 'tracker' ? [] : RESPONSES[step.id] ?? [],
    decoderIds: mode === 'full' ? STEP_DECODER[step.id] ?? [] : [],
    next: steps[index + 1]?.title ?? null,
    showGirm: mode === 'full' && step.girm !== null,
  };
}

export function headerLine(main: Celebration | null, season: Season, cycle: string): string {
  return (main?.name ?? 'Sunday') + ' · ' + SEASON_NAMES[season] + ' · Year ' + cycle;
}

/** A short car-ride chat after Mass, by age. No scores, nothing to complete. */
export function afterMassQuestions(band: AgeBand): string[] {
  switch (band) {
    case '2-4':
      return ['What colour did the priest wear?', 'Did you see the candles?'];
    case '5-7':
      return ['Which Bible story did we hear?', 'What did you pray for?'];
    case '8-11':
      return ['What was one thing Jesus said or did in the Gospel?', 'Which response do you know by heart now?'];
    case '12-14':
      return ['Which line from the readings stuck with you?', 'What is one thing you could do this week because of it?'];
    case '15-18':
      return ['What was the homily really asking of us?', 'Where in your week does today’s Gospel meet real life?'];
  }
}

export const REFLECTION_PROMPTS = [
  'Sit quietly. Tell Jesus one thing you are grateful for.',
  'Think of someone who needs prayer and hold them in your heart.',
  'Read the Gospel line again in your head. What word stays with you?',
];
