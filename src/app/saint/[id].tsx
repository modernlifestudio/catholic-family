import { useLocalSearchParams } from 'expo-router';
import { Reader } from '../../components/Reader';
import { AppText, Banner, Button, EmptyState, Screen } from '../../components/ui';
import { getSaint, saints } from '../../content/catalog';
import { formatFeastDate } from '../../logic/dates';
import { saintBodyLocked } from '../../logic/premium';
import { extractLabeled, extractQuotations, familyBody } from '../../logic/text';
import { useFamily } from '../../state/FamilyContext';

export default function SaintScreen() {
  const { id, ofDay } = useLocalSearchParams<{ id: string; ofDay?: string }>();
  const saint = id ? getSaint(id) : null;
  const { ageBand, isPremium, saved, toggleSaved, markProgress } = useFamily();
  if (!saint) {
    return (
      <Screen back title="Saint">
        <EmptyState title="Not in the roster" body="This saint id is not in the bundled library." />
      </Screen>
    );
  }
  const profile = saint.profiles[ageBand] ?? null;
  const story = saint.stories[ageBand] ?? null;
  const locked = saintBodyLocked({
    weekNumber: saint.master?.weekNumber ?? story?.weekNumber ?? null,
    isSaintOfDay: ofDay === '1',
    isPremium,
  });
  const body = [profile?.body, story?.body, saint.master?.body].filter(Boolean).join('\n\n');
  const quotes = extractQuotations(familyBody(body));
  const prayer = extractLabeled(body, 'Pray');
  const related = saints.filter((item) => item.id !== saint.id && item.feastDate.slice(0, 2) === saint.feastDate.slice(0, 2)).slice(0, 4);

  return (
    <Reader
      kicker={formatFeastDate(saint.feastDate)}
      title={saint.name}
      body={body || 'The roster lists this commemoration. A longer age-band profile was not found for the selected age.'}
      locked={locked}
      saved={saved({ kind: 'saint', id: saint.id })}
      onToggleSaved={() => toggleSaved({ kind: 'saint', id: saint.id })}
      meta={{
        scriptureRefs: profile?.scriptureRefs ?? saint.master?.scriptureRefs,
        cccRefs: profile?.cccRefs ?? saint.master?.cccRefs,
        sources: profile?.sources ?? saint.master?.sources ?? [],
        status: profile?.reviewStatus ?? saint.reviewStatus,
      }}
    >
      <AppText variant="small">
        {saint.role || 'Role not recorded'} · Patronage listed: {saint.patronage.join(', ') || 'none recorded'}
      </AppText>
      {saint.notes ? <Banner tone="gold" text={saint.notes} /> : null}
      {!locked && quotes.length ? (
        <Banner text={`Text in quotation marks inside this entry: ${quotes.join(' ')}`} />
      ) : (
        <AppText variant="small">This entry does not include a separate verified quotation.</AppText>
      )}
      {!locked && prayer ? <AppText>Prayer line in the entry: {prayer}</AppText> : null}
      {!locked ? <AppText variant="small">Related this month: {related.map((item) => item.name).join(' · ') || 'none listed'}</AppText> : null}
      {!locked ? <Button label="Mark this saint as visited" tone="secondary" onPress={() => markProgress('saint', saint.id, 'completed')} /> : null}
    </Reader>
  );
}
