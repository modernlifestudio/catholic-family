import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { CollectionPicker } from '../../components/CollectionPicker';
import { ListenButton } from '../../components/Listen';
import { AppText, Button, Card, EmptyState, Field, Screen } from '../../components/ui';
import { LECTIO_STEPS, lectioById } from '../../features/lectio';
import { localIso } from '../../logic/dates';
import { stepTo } from '../../logic/uxWave3';
import { useFamily } from '../../state/FamilyContext';
import { useJournal } from '../../state/journalStore';

/** One Lectio Divina path, step by step, with an optional note saved to the private journal. */
export default function LectioScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const path = id ? lectioById(id) : null;
  const { childId } = useFamily();
  const journal = useJournal();
  const [step, setStep] = useState(1);
  const [note, setNote] = useState('');
  const [savedNote, setSavedNote] = useState(false);
  if (!path) {
    return (
      <Screen back title="Lectio Divina">
        <EmptyState title="Not found" body="This passage is not in the app." />
      </Screen>
    );
  }
  const current = LECTIO_STEPS[step - 1];
  const total = LECTIO_STEPS.length;
  const detail = current.id === 'read' ? 'Open your Bible at ' + path.ref + '. Focus: ' + path.focus + '.' : current.id === 'reflect' ? path.reflect.join(' ') : current.id === 'pray' ? path.pray : path.rest;
  return (
    <Screen
      back
      title={path.title}
      kicker={path.ref + ' · Step ' + step + ' of ' + total}
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Button label="Back" tone="secondary" icon="chevron-back" disabled={step <= 1} onPress={() => setStep((s) => stepTo(s, -1, total))} />
          </View>
          <View style={{ flex: 1 }}>
            <Button label="Next" icon="chevron-forward" disabled={step >= total} onPress={() => setStep((s) => stepTo(s, 1, total))} />
          </View>
        </View>
      }
    >
      <Card>
        <AppText variant="label">{current.title}</AppText>
        <AppText>{current.body}</AppText>
        <AppText variant="heading">{detail}</AppText>
        <ListenButton id={'lectio-' + path.id + '-' + current.id} text={current.title + '. ' + current.body + ' ' + detail} />
      </Card>
      {step >= 2 ? (
        <>
          <Field label="My note (private, on this phone)" value={note} onChangeText={(v) => { setNote(v); setSavedNote(false); }} multiline placeholder="A word, a line, a prayer" />
          <Button
            label={savedNote ? 'Saved to my journal' : 'Save to my journal'}
            tone="secondary"
            disabled={!note.trim() || savedNote}
            onPress={() => {
              journal.add({ id: 'lectio-' + path.id + '-' + Date.now(), childId, date: localIso(), prompt: 'Lectio Divina: ' + path.title + ' (' + path.ref + ')', text: note });
              setSavedNote(true);
            }}
          />
        </>
      ) : null}
      <CollectionPicker item={{ kind: 'lectio', id: path.id, title: path.title }} />
    </Screen>
  );
}
