import { router } from 'expo-router';
import { AppText, Card, Screen } from '../components/ui';
import { guides } from '../content/catalog';
import { MILESTONES } from '../features/content';
import { milestonesFor } from '../features/logic';
import { RootsText } from '../features/Roots';
import { useT } from '../i18n/useT';
import { AGE_LABELS } from '../logic/age';
import { useFamily } from '../state/FamilyContext';

export default function MilestonesScreen() {
  const t = useT();
  const { family } = useFamily();
  if (!family) return null;
  const detected = family.children.flatMap((child) => milestonesFor(child.ageBand).map((m) => ({ child, m })));
  return (
    <Screen back title={t('milestone_title')} kicker="Home preparation guides">
      <AppText variant="small">Based on each child’s age band. Your parish sets the actual programme and dates.</AppText>
      {detected.length === 0 ? <AppText>No child is in a usual preparation age right now. All guides are below.</AppText> : null}
      {detected.map(({ child, m }) => (
        <Card key={child.id + m.id}>
          <AppText variant="label">{child.displayName} · {AGE_LABELS[child.ageBand]}</AppText>
          <AppText variant="heading">Preparing for {m.title}?</AppText>
        </Card>
      ))}
      {MILESTONES.map((m) => {
        const guide = guides.find((g) => g.index === m.guideIndex);
        return (
          <Card key={m.id}>
            <AppText variant="heading">{m.title}</AppText>
            <AppText variant="label">{m.typicalAge}</AppText>
            <AppText>{m.summary}</AppText>
            {m.steps.map((step) => (
              <AppText key={step} variant="small">• {step}</AppText>
            ))}
            <RootsText roots={m.roots} />
            {guide ? <AppText variant="small" color={undefined} >Open the full parent guide below.</AppText> : null}
            {guide ? <Card onPress={() => router.push({ pathname: '/guide/[id]', params: { id: guide.id } })}><AppText variant="heading">{guide.title}</AppText></Card> : null}
          </Card>
        );
      })}
    </Screen>
  );
}
