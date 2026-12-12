import { useState } from 'react';
import { AppText, Button, Card, EmptyState, Field, Screen } from '../components/ui';
import { addIntention, markAnswered, reopenIntention, yearOfGrace } from '../features/logic';
import { useT } from '../i18n/useT';
import { formatLong, localIso } from '../logic/dates';
import { newId } from '../logic/family';
import { useFamily } from '../state/FamilyContext';
import { lightCandle } from '../state/sanctuaryStore';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export default function CapsuleScreen() {
  const t = useT();
  const { family, updateFamily } = useFamily();
  const [text, setText] = useState('');
  const [who, setWho] = useState('');
  const [answering, setAnswering] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [recap, setRecap] = useState(false);
  if (!family) return null;
  const today = family.previewDate ?? localIso();
  const list = family.intentions ?? [];
  const open = list.filter((item) => !item.answeredOn);
  const answered = list.filter((item) => item.answeredOn);
  const year = Number(today.slice(0, 4));
  const grace = yearOfGrace(list, year);
  return (
    <Screen back title={t('capsule_title')} kicker="Family prayer intentions">
      <Card>
        <Field testID="capsule-text" label="We are praying for…" value={text} onChangeText={setText} multiline />
        <Field label="For whom (optional)" value={who} onChangeText={setWho} />
        <Button testID="capsule-add" label="Add intention" onPress={() => {
          updateFamily((current) => ({ ...current, intentions: addIntention(current.intentions ?? [], text, who, today, newId('int')) }));
          if (text.trim()) void lightCandle('intention', today);
          setText('');
          setWho('');
        }} />
      </Card>
      <Button label={recap ? 'Hide Year of Grace' : 'Year of Grace recap ' + year} tone="secondary" onPress={() => setRecap(!recap)} />
      {recap ? (
        <Card>
          <AppText variant="heading">Year of Grace {year}</AppText>
          <AppText>{grace.prayed} intentions carried in prayer · {grace.answered} marked answered</AppText>
          {grace.months.map((month) => (
            <AppText key={month.month} variant="small">{MONTHS[month.month - 1]}: {month.items.map((item) => item.text).join(' · ')}</AppText>
          ))}
          <AppText variant="small">A good moment to read this together is the Solemnity of Christ the King or New Year’s Eve.</AppText>
        </Card>
      ) : null}
      <AppText variant="heading">Still praying</AppText>
      {open.length === 0 ? <EmptyState title="No intentions yet" body="Add someone or something to pray for above, and carry it together as a family." /> : null}
      {open.map((item) => (
        <Card key={item.id}>
          <AppText>{item.text}</AppText>
          <AppText variant="small">{item.forWhom ? item.forWhom + ' · ' : ''}since {formatLong(item.addedOn)}</AppText>
          {answering === item.id ? (
            <>
              <Field label="How was it answered? (optional)" value={note} onChangeText={setNote} />
              <Button label="Save as answered" onPress={() => {
                updateFamily((current) => ({ ...current, intentions: markAnswered(current.intentions ?? [], item.id, today, note) }));
                void lightCandle('answered', today);
                setAnswering(null);
                setNote('');
              }} />
            </>
          ) : (
            <Button label="Mark answered" tone="secondary" onPress={() => setAnswering(item.id)} />
          )}
        </Card>
      ))}
      {answered.length > 0 ? <AppText variant="heading">Answered</AppText> : null}
      {answered.map((item) => (
        <Card key={item.id}>
          <AppText>✓ {item.text}</AppText>
          <AppText variant="small">{item.answerNote ? item.answerNote + ' · ' : ''}{formatLong(item.answeredOn ?? today)}</AppText>
          <Button label="Move back to praying" tone="ghost" onPress={() => updateFamily((current) => ({ ...current, intentions: reopenIntention(current.intentions ?? [], item.id) }))} />
        </Card>
      ))}
    </Screen>
  );
}
