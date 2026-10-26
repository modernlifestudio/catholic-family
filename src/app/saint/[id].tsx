import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Image, View } from 'react-native';
import { Markdown } from '../../components/Markdown';
import { AppText, Button, EmptyState, PremiumPanel, Screen, Sources } from '../../components/ui';
import { getSaint } from '../../content/catalog';
import { formatFeastDate } from '../../logic/dates';
import { saintBodyLocked } from '../../logic/premium';
import { extractLabeled, extractQuotations, firstParagraph, plainInline } from '../../logic/text';
import { useFamily } from '../../state/FamilyContext';
import { art } from '../../theme/art';
import { colors } from '../../theme/tokens';

export default function SaintScreen() {
  const { id, ofDay } = useLocalSearchParams<{ id: string; ofDay?: string }>();
  const saint = id ? getSaint(id) : null;
  const { ageBand, isPremium, saved, toggleSaved, markProgress } = useFamily();
  const [open, setOpen] = useState(false);
  if (!saint) {
    return (
      <Screen back title="Saint">
        <EmptyState title="Not in the calendar" body="This commemoration is not in the household roster." />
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
  const more = [story?.body, saint.master?.body].filter(Boolean).join('\n\n');
  const quotes = extractQuotations(body).map((quote) => plainInline(quote).replace(/^["“]|["”]$/g, ''));
  const lead = profile?.oneLiner || firstParagraph(body);
  const prayer = extractLabeled(body, 'Pray');
  const isSaved = saved({ kind: 'saint', id: saint.id });

  return (
    <Screen back>
      <View
        style={{
          borderRadius: 26,
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: colors.goldSoft,
          backgroundColor: colors.surface,
        }}
      >
        <Image
          source={art.sacred}
          accessibilityLabel={`Sacred art for the feast of ${saint.name}`}
          style={{ width: '100%', height: 260 }}
          resizeMode="cover"
        />
      </View>
      <AppText variant="label">{formatFeastDate(saint.feastDate)}</AppText>
      <AppText variant="title">{saint.name}</AppText>
      {saint.role ? <AppText>{saint.role}</AppText> : null}
      {saint.patronage.length ? (
        <AppText variant="small">Asked especially for {saint.patronage.join(', ')}.</AppText>
      ) : null}
      {!locked && quotes[0] ? (
        <View style={{ borderLeftWidth: 3, borderLeftColor: colors.gold, paddingLeft: 12 }}>
          <AppText style={{ fontStyle: 'italic', fontSize: 18, lineHeight: 28 }}>{quotes[0]}</AppText>
        </View>
      ) : null}
      {locked ? <PremiumPanel /> : <AppText>{plainInline(lead)}</AppText>}
      {!locked && prayer ? <AppText style={{ fontStyle: 'italic' }}>{plainInline(prayer)}</AppText> : null}
      {!locked && (more || body) ? (
        open ? (
          <Markdown markdown={more || body} />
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
