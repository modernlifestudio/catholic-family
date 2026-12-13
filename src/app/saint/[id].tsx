import { CollectionPicker } from '../../components/CollectionPicker';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Markdown } from '../../components/Markdown';
import { SaintMark } from '../../components/SaintMark';
import { ListenButton } from '../../components/Listen';
import { AppText, Button, EmptyState, PremiumPanel, Screen, Sources } from '../../components/ui';
import { getSaint } from '../../content/catalog';
import { formatFeastDate } from '../../logic/dates';
import { saintBodyLocked } from '../../logic/premium';
import { extractLabeled, extractQuotations, firstParagraph, plainInline, saintMoreMarkdown } from '../../logic/text';
import { useFamily } from '../../state/FamilyContext';
import { useTheme } from '../../theme/ThemeContext';

export default function SaintScreen() {
  const { palette } = useTheme();
  const { id, ofDay } = useLocalSearchParams<{ id: string; ofDay?: string }>();
  const saint = id ? getSaint(id) : null;
  const { ageBand, isPremium, saved, toggleSaved, markProgress } = useFamily();
  const [open, setOpen] = useState(false);
  if (!saint) {
    return (
      <Screen back title="Saint">
        <EmptyState title="Not in the calendar" body="This saint is not in the app yet." />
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
  // Build 18: the full reference text is for teens; younger ages only see their own profile and story.
  const master = ageBand === '12-14' || ageBand === '15-18' || (!profile && !story) ? saint.master?.body : null;
  const body = [profile?.body, story?.body, master].filter(Boolean).join('\n\n');
  const more = [story?.body, master].filter(Boolean).join('\n\n');
  const quotes = extractQuotations(body).map((quote) => plainInline(quote).replace(/^["“]|["”]$/g, ''));
  const lead = profile?.oneLiner || firstParagraph(body);
  const prayer = extractLabeled(body, 'Pray');
  const isSaved = saved({ kind: 'saint', id: saint.id });

  return (
    <Screen back>
      <SaintMark saint={saint} />
      <AppText variant="label">{formatFeastDate(saint.feastDate)}</AppText>
      <AppText variant="title">{saint.name}</AppText>
      {saint.role ? <AppText>{saint.role}</AppText> : null}
      {saint.patronage.length ? (
        <AppText variant="small">Asked especially for {saint.patronage.join(', ')}.</AppText>
      ) : null}
      {!locked && quotes[0] ? (
        <View style={{ borderLeftWidth: 3, borderLeftColor: palette.gold, paddingLeft: 12 }}>
          <AppText style={{ fontStyle: 'italic', fontSize: 18, lineHeight: 28 }}>{quotes[0]}</AppText>
        </View>
      ) : null}
      {locked ? <PremiumPanel /> : <AppText>{plainInline(lead)}</AppText>}
      {!locked ? <ListenButton id={'saint-' + saint.id} text={saint.name + '. ' + plainInline(lead) + (prayer ? ' ' + plainInline(prayer) : '')} /> : null}
      {!locked && prayer ? <AppText style={{ fontStyle: 'italic' }}>{plainInline(prayer)}</AppText> : null}
      {!locked && (more || body) ? (
        open ? (
          <Markdown markdown={saintMoreMarkdown(more || body, saint.name)} />
        ) : (
          <Button label="Learn more" onPress={() => setOpen(true)} />
        )
      ) : null}
      <Button
        label={isSaved ? 'Saved' : 'Save'}
        icon={isSaved ? 'heart' : 'heart-outline'}
        tone="secondary"
        onPress={() => toggleSaved({ kind: 'saint', id: saint.id })}
      />
      <CollectionPicker item={{ kind: 'saint', id: saint.id, title: saint.name }} />
      {!locked ? (
        <Button label="We read this together" tone="ghost" onPress={() => markProgress('saint', saint.id, 'completed')} />
      ) : null}
      <Sources
        scriptureRefs={profile?.scriptureRefs ?? saint.master?.scriptureRefs}
        cccRefs={profile?.cccRefs ?? saint.master?.cccRefs}
        sources={profile?.sources ?? saint.master?.sources ?? []}
      />
    </Screen>
  );
}
