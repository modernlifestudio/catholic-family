import { useState } from 'react';
import { View } from 'react-native';
import { AppText, Banner, Button, Card, Screen } from '../components/ui';
import { SPARRING } from '../features/content';
import { RootsText } from '../features/Roots';
import { useT } from '../i18n/useT';
import { useFamily } from '../state/FamilyContext';
import { colors } from '../theme/tokens';

export default function SparringScreen() {
  const t = useT();
  const { markProgress, progressFor } = useFamily();
  const [id, setId] = useState<string | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const thread = SPARRING.find((item) => item.id === id);
  if (!thread) {
    return (
      <Screen back title={t('spar_title')} kicker="Ages 13–18 · about 3 minutes each">
        <AppText variant="small">A friend texts a tough question. Pick the reply you would send, then see why. Practice for real conversations, with Scripture and the Catechism.</AppText>
        {SPARRING.map((item) => (
          <Card key={item.id} onPress={() => { setId(item.id); setPicked(null); }}>
            <AppText variant="heading">{item.topic}</AppText>
            <AppText variant="small">{progressFor('sparring', item.id)?.status === 'completed' ? '✓ Practised' : 'Not tried yet'}</AppText>
          </Card>
        ))}
      </Screen>
    );
  }
  const choice = picked == null ? null : thread.replies[picked];
  return (
    <Screen back onBack={() => setId(null)} title={thread.topic} kicker={t('spar_title')}>
      {thread.messages.map((message, index) => (
        <View key={index} style={{ alignSelf: 'flex-start', maxWidth: '85%', backgroundColor: colors.surface, borderColor: colors.line, borderWidth: 1, borderRadius: 18, padding: 12 }}>
          <AppText>{message}</AppText>
        </View>
      ))}
      <AppText variant="label">Your reply</AppText>
      {thread.replies.map((reply, index) => (
        <Card key={index} onPress={() => {
          setPicked(index);
          if (reply.best) markProgress('sparring', thread.id, 'completed');
        }}>
          <AppText color={picked === index ? colors.ink : undefined}>{reply.text}</AppText>
        </Card>
      ))}
      {choice ? <Banner tone={choice.best ? 'sage' : 'gold'} text={(choice.best ? 'Strong reply. ' : 'Think again. ') + choice.feedback} /> : null}
      {choice?.best ? (
        <Card>
          <AppText variant="label">Remember</AppText>
          <AppText>{thread.takeaway}</AppText>
          <RootsText roots={thread.roots} />
        </Card>
      ) : null}
      <Button label="Back to topics" tone="secondary" onPress={() => setId(null)} />
    </Screen>
  );
}
