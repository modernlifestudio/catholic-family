import { router, useLocalSearchParams } from 'expo-router';
import { ParentAgeMenu } from '../components/AgeBar';
import { useMemo, type ReactNode } from 'react';
import { View } from 'react-native';
import { AppText, Banner, Button, Card, PremiumPanel, Screen } from '../components/ui';
import { planDayLocked } from '../logic/premium';
import { getBibleStory, getSaint, planSource, resolveCycle } from '../content/catalog';
import { formatLong, isIsoDate, localIso } from '../logic/dates';
import { familyYear, tasksFor, type PlanTask } from '../logic/family';
import { buildDayPlan } from '../logic/plan';
import { packKind } from '../logic/sheets';
import { extractQuestions } from '../logic/text';
import { useFamily } from '../state/FamilyContext';
import { AGE_LABELS } from '../logic/age';

export default function PlanScreen() {
  const params = useLocalSearchParams<{ date?: string }>();
  const { family, ageBand, childId, markTask, isPremium } = useFamily();
  const date = params.date && isIsoDate(params.date) ? params.date : family?.previewDate ?? localIso();
  const cycle = resolveCycle(family ? familyYear(family) : 'auto', date);
  const plan = useMemo(() => buildDayPlan(date, ageBand, planSource(cycle)), [date, ageBand, cycle]);
  const done = family ? tasksFor(family, childId, plan.date) : [];
  const story = plan.bibleStoryId ? getBibleStory(plan.bibleStoryId) : null;
  const saint = plan.saintIds[0] ? getSaint(plan.saintIds[0]) : null;
  if (!family) return null;
  if (planDayLocked(plan.date, family.previewDate ?? localIso(), isPremium)) {
    return (
      <Screen back title={formatLong(plan.date)} kicker={AGE_LABELS[ageBand]}>
      <ParentAgeMenu />
        <PremiumPanel what="Every day of the family year" />
        <Button label="Open today’s plan" tone="secondary" onPress={() => router.replace('/plan')} />
      </Screen>
    );
  }
  const toggle = (task: PlanTask) => {
    if (plan.inLibrary) markTask(plan.date, task);
  };
  return (
    <Screen back title={formatLong(plan.date)} kicker={plan.season ? `${plan.season.season} · Sunday cycle ${cycle}` : 'Outside the included year'}>
      {plan.notice ? <Banner text={plan.notice} /> : null}
      {plan.virtue ? (
        <AppText style={{ fontSize: 18, lineHeight: 28 }}>
          {plan.virtue.title}
          {plan.action ? `. ${plan.action}` : ''}
        </AppText>
      ) : null}
      {plan.prompt ? (
        <Card>
          <AppText variant="label">Prayer {done.includes('prayer') ? '· marked' : ''}</AppText>
          <AppText variant="heading">{plan.prompt.title}</AppText>
          <AppText>{plan.prompt.prayerText}</AppText>
          <Row>
            <Button label="Open prayer" tone="secondary" onPress={() => router.push({ pathname: '/prayer/[id]', params: { id: plan.prompt?.traditionalPrayer || 'sign-of-cross', prompt: plan.prompt?.id } })} />
            <Button label={done.includes('prayer') ? 'Prayer marked' : 'Mark prayer'} onPress={() => toggle('prayer')} />
          </Row>
        </Card>
      ) : null}
      {plan.mass ? (
        <Card>
          <AppText variant="label">Mass companion {done.includes('learning') ? '· marked' : ''}</AppText>
          <AppText variant="heading">{plan.mass.title}</AppText>
          <AppText variant="small">{plan.mass.scriptureRefs.join(' · ')}</AppText>
          <Row>
            <Button label="Open companion" tone="secondary" onPress={() => router.push({ pathname: '/gospel/[id]', params: { id: plan.mass!.id } })} />
            <Button label={done.includes('learning') ? 'Learning marked' : 'Mark learning'} onPress={() => toggle('learning')} />
          </Row>
        </Card>
      ) : null}
      {story ? (
        <Card>
          <AppText variant="label">Bible story</AppText>
          <AppText variant="heading">{story.title}</AppText>
          <Button label="Open story" tone="secondary" onPress={() => router.push({ pathname: '/story/[id]', params: { id: story.id } })} />
        </Card>
      ) : null}
      {plan.virtue ? (
        <Card>
          <AppText variant="label">Virtue {done.includes('virtue') ? '· marked' : ''}</AppText>
          <AppText variant="heading">{plan.virtue.title}</AppText>
          <AppText>{plan.virtue.definition}</AppText>
          {plan.action ? <AppText variant="small">{plan.action}</AppText> : null}
          {plan.ageAction ? (
            <View style={{ marginTop: 8 }}>
              <AppText variant="label">For {AGE_LABELS[ageBand]}</AppText>
              <AppText>{plan.ageAction}</AppText>
            </View>
          ) : null}
          <Row>
            <Button label="Open virtue" tone="secondary" onPress={() => router.push({ pathname: '/virtue/[id]', params: { id: plan.virtueLesson?.id || plan.virtue!.id } })} />
            <Button label={done.includes('virtue') ? 'Virtue marked' : 'Mark virtue'} onPress={() => toggle('virtue')} />
          </Row>
        </Card>
      ) : null}
      {plan.discussion ? (
        <Card>
          <AppText variant="label">Discussion {done.includes('discussion') ? '· marked' : ''}</AppText>
          <AppText>{extractQuestions(plan.discussion.body)[0] ?? plan.discussion.title}</AppText>
          <Row>
            <Button label="Open discussion" tone="secondary" onPress={() => router.push({ pathname: '/discussion/[id]', params: { id: plan.discussion!.id } })} />
            <Button label={done.includes('discussion') ? 'Talk marked' : 'Mark talk'} onPress={() => toggle('discussion')} />
          </Row>
        </Card>
      ) : null}
      {saint ? (
        <Card>
          <AppText variant="label">Saint of the day</AppText>
          <AppText variant="heading">{saint.name}</AppText>
          <AppText variant="small">{saint.role}</AppText>
          <Button label="Open saint" tone="secondary" onPress={() => router.push({ pathname: '/saint/[id]', params: { id: saint.id, ofDay: '1' } })} />
        </Card>
      ) : (
        <AppText variant="small">No saint is remembered on this day in the calendar.</AppText>
      )}
      {plan.quiz ? <Button label={plan.quiz.title} tone="secondary" onPress={() => router.push({ pathname: '/quiz/[id]', params: { id: plan.quiz!.id } })} /> : null}
      {plan.printableId ? (
        <Button
          label={
            packKind(ageBand) === 'colouring'
              ? 'Open the colouring pack'
              : packKind(ageBand) === 'trace'
                ? 'Open the trace pack'
                : packKind(ageBand) === 'puzzle'
                  ? 'Open the puzzle sheet'
                  : packKind(ageBand) === 'exam'
                    ? 'Open the worksheet'
                    : 'Open the prayer journal'
          }
          tone="secondary"
          onPress={() => router.push({ pathname: '/printable/[id]', params: { id: plan.printableId! } })}
        />
      ) : null}
    </Screen>
  );
}

function Row({ children }: { children: ReactNode }) {
  return <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>{children}</View>;
}
