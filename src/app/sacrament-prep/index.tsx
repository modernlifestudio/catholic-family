import { router } from 'expo-router';
import { AppText, ListGroup, ListRow, Screen } from '../../components/ui';
import { SACRAMENT_PATHS } from '../../features/sacramentPaths';

/** Four family preparation paths. They support the parish programme. */
export default function SacramentPrepIndex() {
  return (
    <Screen back title="Sacrament preparation" kicker="Family journeys at home">
      <AppText variant="small">Short family sessions to walk alongside your parish programme. Take one step a week.</AppText>
      <ListGroup>
        {SACRAMENT_PATHS.map((p) => (
          <ListRow key={p.id} title={p.title} body={p.steps.length + ' steps · ' + p.forWho} onPress={() => router.push({ pathname: '/sacrament-prep/[id]', params: { id: p.id } })} />
        ))}
      </ListGroup>
      <ListGroup title="Milestones">
        <ListRow title="Milestone notes" body="Record the day itself" icon="ribbon-outline" onPress={() => router.push('/milestones')} />
      </ListGroup>
    </Screen>
  );
}
