import { router } from 'expo-router';
import { ListScreen } from '../../components/ListScreen';
import { AppText, Card } from '../../components/ui';
import { NOVENAS } from '../../features/novenas';
import { novenaLine } from '../../logic/uxWave2';
import { useNovenaProgress } from '../../state/wave2Store';

/** Nine-day novenas, prayed at the family's own pace. */
export default function NovenasScreen() {
  const { progress } = useNovenaProgress();
  return (
    <ListScreen
      back
      title="Novenas"
      kicker="Nine days of prayer together"
      header={<AppText variant="small">Begin any novena on any day. Miss a day? Simply pray it next time.</AppText>}
      data={NOVENAS}
      keyOf={(n) => n.id}
      renderItem={(n) => (
        <Card accessibilityLabel={n.title} onPress={() => router.push({ pathname: '/novenas/[id]', params: { id: n.id } })}>
          <AppText variant="heading">{n.title}</AppText>
          <AppText variant="small">{n.when}</AppText>
          <AppText variant="label">{novenaLine(progress, n.id)}</AppText>
        </Card>
      )}
    />
  );
}
