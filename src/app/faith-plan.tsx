import { router } from 'expo-router';
import { useMemo } from 'react';
import { AppText, Banner, Button, Card, Chip, Screen } from '../components/ui';
import { getBibleStory, planSource, resolveCycle } from '../content/catalog';
import { buildFaithPlan } from '../features/faithPlan';
import { useT } from '../i18n/useT';
import { formatLong, localIso } from '../logic/dates';
import { familyYear } from '../logic/family';
import { buildDayPlan } from '../logic/plan';
import { firstParagraph } from '../logic/text';
import { useFamily } from '../state/FamilyContext';

export default function FaithPlanScreen() {
  const t = useT();
  const { family, updateFamily, markProgress, progressFor } = useFamily();
  const date = family?.previewDate ?? localIso();
  const cycle = resolveCycle(family ? familyYear(family) : 'auto', date);
  const plan = useMemo(() => {
    if (!family) return null;
    const bands = [...new Set(family.children.map((c) => c.ageBand))];
    const days = bands.map((band) => ({ band, day: buildDayPlan(date, band, planSource(cycle)) }));
    return buildFaithPlan(date, family.children, days, family.faithPlanLength ?? 'short');
  }, [family, date, cycle]);
  if (!family || !plan) return null;
  const done = progressFor('faith-plan', date)?.status === 'completed';
  const story = plan.storyId ? getBibleStory(plan.storyId) : null;
  return (
    <Screen back title={t('faith_plan')} kicker={formatLong(date) + (plan.seasonName ? ' · ' + plan.seasonName : '')}>
      <Chip testID="plan-short" label={t('plan_short')} selected={plan.length === 'short'} onPress={() => updateFamily((c) => ({ ...c, faithPlanLength: 'short' }))} />
      <Chip testID="plan-long" label={t('plan_long')} selected={plan.length === 'long'} onPress={() => updateFamily((c) => ({ ...c, faithPlanLength: 'long' }))} />
      {plan.dayNote ? <Banner tone="gold" text={plan.dayNote} /> : null}
      {plan.steps.map((step, index) => (
        <Card key={step.kind} onPress={step.kind === 'story' && story ? () => router.push({ pathname: '/story/[id]', params: { id: story.id } }) : step.kind === 'printable' && plan.printableId ? () => router.push({ pathname: '/printable/[id]', params: { id: plan.printableId ?? '' } }) : undefined}>
          <AppText variant="label">{index + 1} · {step.label} · {step.minutes} min</AppText>
          <AppText variant="heading">{step.title}</AppText>
          {step.body ? <AppText>{firstParagraph(step.body)}</AppText> : null}
          {step.lenses.map((lens) => (
            <AppText key={lens.who} variant="small">{lens.who}: {lens.text}</AppText>
          ))}
        </Card>
      ))}
      <Button testID="plan-done" label={done ? '✓ We did today’s plan' : 'We did today’s plan'} tone={done ? 'secondary' : 'primary'} onPress={() => markProgress('faith-plan', date, 'completed')} />
    </Screen>
  );
}
