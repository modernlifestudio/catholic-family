import { router } from 'expo-router';
import { AppText, ListGroup, ListRow, Screen } from '../../components/ui';
import { LECTIO_PATHS, LECTIO_STEPS } from '../../features/lectio';

/** Lectio Divina for teens: Read, Reflect, Pray, Rest. */
export default function LectioIndex() {
  return (
    <Screen back title="Lectio Divina" kicker="Praying with the Gospel">
      <AppText>An ancient way of praying with Scripture in four simple steps: {LECTIO_STEPS.map((s) => s.title).join(', ')}. Have your Bible ready.</AppText>
      <ListGroup title="Twelve Gospel passages">
        {LECTIO_PATHS.map((p) => (
          <ListRow key={p.id} title={p.title} body={p.ref + ' · ' + p.focus} onPress={() => router.push({ pathname: '/lectio/[id]', params: { id: p.id } })} />
        ))}
      </ListGroup>
    </Screen>
  );
}
