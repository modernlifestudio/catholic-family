import { AppText, Screen, SectionHeader } from '../components/ui';
import { HOLY_DAY_NOTE } from '../calendar/litCal';
import { GIRM_SOURCE } from '../mass/outline';
import { prayerBookMeta } from '../prayerbook/library';

export default function AcknowledgementsScreen() {
  const source = prayerBookMeta().source;
  return (
    <Screen back title="Sources">
      <SectionHeader title="Prayer book" />
      <AppText>
        {source.title}, by {source.author}. Some prayers use public-domain translations or our own wording; each prayer shows its source where it differs.
      </AppText>
      <SectionHeader title="Scripture" />
      <AppText>Scripture quotations in the devotions are from the Douay-Rheims Bible (public domain).</AppText>
      <SectionHeader title="Common prayers" />
      <AppText>English translations of some common prayers © 1988 English Language Liturgical Consultation (ELLC), used freely as the ELLC permits.</AppText>
      <SectionHeader title="Church calendar" />
      <AppText>Calendar data from romcal (MIT licence), copyright the romcal contributors.</AppText>
      <AppText variant="small">{HOLY_DAY_NOTE}</AppText>
      <SectionHeader title="Mass" />
      <AppText>Mass steps follow the {GIRM_SOURCE}.</AppText>
    </Screen>
  );
}
