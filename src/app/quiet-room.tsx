import { router } from 'expo-router';
import { useState } from 'react';
import { AppText, Banner, Button, Card, Screen } from '../components/ui';
import { QUIET_ROOM, QUIET_ROOM_SAFETY } from '../features/quietRoom';

/** A calm space for teenagers. It points to real people, never only to the app. */
export default function QuietRoomScreen() {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <Screen back title="Quiet Room" kicker="A calm place to breathe and pray">
      <Banner text={QUIET_ROOM_SAFETY} />
      {QUIET_ROOM.map((topic) => (
        <Card key={topic.id} onPress={() => setOpen(open === topic.id ? null : topic.id)}>
          <AppText variant="heading">{topic.title}</AppText>
          {open === topic.id ? (
            <>
              {topic.body.map((line) => (
                <AppText key={line}>{line}</AppText>
              ))}
              <AppText variant="small">{topic.refs.join(' · ')}</AppText>
              <AppText style={{ fontStyle: 'italic' }}>{topic.prayer}</AppText>
            </>
          ) : null}
        </Card>
      ))}
      <AppText variant="small">Talking with a parent, a priest or a trusted adult is always a good next step.</AppText>
      <Button label="Getting ready for Confession" tone="secondary" onPress={() => router.push('/examen')} />
    </Screen>
  );
}
