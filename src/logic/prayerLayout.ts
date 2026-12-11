/**
 * Lay out a prayer for reading (BUG_CF_007).
 * Litany-style prayers such as the Angelus mix versicles (V.), responses (R.), short refrains
 * and a closing collect. Rendering them as one run of text made the unlocked Angelus look uneven.
 */
export type PrayerLine =
  | { kind: 'versicle'; text: string }
  | { kind: 'response'; text: string }
  | { kind: 'refrain'; text: string }
  | { kind: 'heading'; text: string }
  | { kind: 'paragraph'; text: string };

const VERSICLE = /^(?:V\.|℣\.?|V:)\s*/;
const RESPONSE = /^(?:R\.|℟\.?|R:)\s*/;
const LET_US_PRAY = /^(Let us pray\.)\s*(.*)$/i;

export function prayerLayout(text: string): PrayerLine[] {
  const lines = text
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
  const out: PrayerLine[] = [];
  for (const line of lines) {
    if (VERSICLE.test(line)) {
      out.push({ kind: 'versicle', text: line.replace(VERSICLE, '') });
      continue;
    }
    if (RESPONSE.test(line)) {
      out.push({ kind: 'response', text: line.replace(RESPONSE, '') });
      continue;
    }
    const pray = line.match(LET_US_PRAY);
    if (pray) {
      out.push({ kind: 'heading', text: pray[1] });
      if (pray[2]) out.push({ kind: 'paragraph', text: pray[2] });
      continue;
    }
    // "Hail Mary..." between versicles is a short refrain, not a paragraph.
    if (line.length <= 40 && /(\.\.\.|…)$/.test(line)) {
      out.push({ kind: 'refrain', text: line.replace(/(\.\.\.|…)$/, '…') });
      continue;
    }
    out.push({ kind: 'paragraph', text: line });
  }
  return out;
}

/** True when the prayer has versicles or responses and needs the structured layout. */
export function isStructuredPrayer(text: string): boolean {
  return prayerLayout(text).some((line) => line.kind === 'versicle' || line.kind === 'response');
}
