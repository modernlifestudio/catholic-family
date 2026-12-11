import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { AppText, Button, Card, Screen } from '../components/ui';
import { assignRoles } from '../logic/turns';
import { useFamily } from '../state/FamilyContext';

const KEY = 'catholic-family-turns-v1';

/** Fair turns for family prayer, so nobody has to argue about whose go it is. */
export default function TurnTakerScreen() {
  const { family } = useFamily();
  const [offset, setOffset] = useState(0);
  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => raw && setOffset(Number(raw) || 0))
      .catch(() => undefined);
  }, []);
  if (!family) return null;
  const people = [family.parentName, ...family.children.map((c) => c.displayName)].filter(Boolean);
  const roles = assignRoles(people, offset);
  const next = () => {
    const value = offset + 1;
    setOffset(value);
    void AsyncStorage.setItem(KEY, String(value)).catch(() => undefined);
  };
  return (
    <Screen back title="Whose turn?" kicker="Family prayer">
      <AppText variant="small">Turns move round fairly each time you pray together.</AppText>
      {roles.map(({ role, person }) => (
        <Card key={role}>
          <AppText variant="label">{role}</AppText>
          <AppText variant="heading">{person}</AppText>
        </Card>
      ))}
      <Button label="We prayed: next turns" onPress={next} />
    </Screen>
  );
}
