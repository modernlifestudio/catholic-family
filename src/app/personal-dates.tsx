import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { AppText, Button, Card, Chip, EmptyState, Field, Screen } from '../components/ui';
import { PERSONAL_DATE_KINDS, upcoming, validDate, type PersonalDate, type PersonalDateKind } from '../calendar/personalDates';
import { formatLong, localIso } from '../logic/dates';
import { syncedStorage } from '../state/syncSignal';

const KEY = 'catholic-family-personal-dates-v1';

export default function PersonalDatesScreen() {
  const [items, setItems] = useState<PersonalDate[]>([]);
  const [kind, setKind] = useState<PersonalDateKind>('baptism');
  const [title, setTitle] = useState('');
  const [day, setDay] = useState('');
  const [month, setMonth] = useState('');
  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => raw && setItems(JSON.parse(raw) as PersonalDate[]))
      .catch(() => undefined);
  }, []);
  const save = (next: PersonalDate[]) => {
    setItems(next);
    void syncedStorage.setItem(KEY, JSON.stringify(next)).catch(() => undefined);
  };
  const ok = title.trim().length > 0 && validDate(Number(month), Number(day));
  const add = () => {
    if (!ok) return;
    save([...items, { id: 'pd-' + Date.now(), kind, title: title.trim(), month: Number(month), day: Number(day), year: null, remind: false }]);
    setTitle('');
    setDay('');
    setMonth('');
  };
  const today = localIso();
  return (
    <Screen back title="Our special dates">
      {items.length === 0 ? <EmptyState title="No dates yet" body="Add a baptism day, a patron saint or someone you remember." /> : null}
      {upcoming(items, today, 50).map(({ item, date }) => (
        <Card key={item.id}>
          <AppText variant="heading">{item.title}</AppText>
          <AppText variant="small">{formatLong(date)}</AppText>
          <Button label="Remove" tone="secondary" onPress={() => save(items.filter((i) => i.id !== item.id))} />
        </Card>
      ))}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {PERSONAL_DATE_KINDS.map((k) => (
          <Chip key={k.kind} label={k.label} selected={kind === k.kind} onPress={() => setKind(k.kind)} />
        ))}
      </View>
      <Field label="Name" value={title} onChangeText={setTitle} />
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}>
          <Field label="Day" value={day} onChangeText={setDay} keyboard="number-pad" />
        </View>
        <View style={{ flex: 1 }}>
          <Field label="Month" value={month} onChangeText={setMonth} keyboard="number-pad" />
        </View>
      </View>
      <Button label="Add date" onPress={add} disabled={!ok} />
    </Screen>
  );
}
