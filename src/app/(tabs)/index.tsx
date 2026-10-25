import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { ChildSwitcher } from '../../components/ChildSwitcher';
import { YearSwitcher } from '../../components/YearSwitcher';
import { AppText, Banner, Button, Card, Screen, SectionHeader } from '../../components/ui';
import {
  getBibleStory,
  getPrayer,
  getSaint,
  labelFor,
  planSource,
  resolveCycle,
  yearByCycle,
} from '../../content/catalog';
import { activeChild, completionRatio, familyYear, tasksFor, type PlanTask } from '../../logic/family';
import { buildDayPlan } from '../../logic/plan';
import { extractQuestions, firstParagraph } from '../../logic/text';
import { formatLong, localIso } from '../../logic/dates';
import { useFamily } from '../../state/FamilyContext';
import { colors } from '../../theme/tokens';
import { reviewLabel } from '../../logic/text';

const TASKS: { id: PlanTask; label: string }[] = [
  { id: 'prayer', label: 'Prayer' },
  { id: 'learning', label: 'Learning' },
  { id: 'virtue', label: 'Virtue' },
  { id: 'discussion', label: 'Talk' },
];

export default function HomeScreen() {
  const { family, ageBand, childId, isPremium, markTask, markProgress } = useFamily();
  const today = localIso();
  const date = family?.previewDate ?? today;
  const cycle = resolveCycle(family ? familyYear(family) : 'auto', date);
  const year = yearByCycle(cycle);
  const plan = useMemo(() => buildDayPlan(date, ageBand, planSource(cycle)), [date, ageBand, cycle]);
  const done = family ? tasksFor(family, childId, plan.date) : [];
  const ratio = family ? completionRatio(family, childId, plan.date) : 0;
  const childName = family ? (activeChild(family)?.displayName ?? 'Everyone') : '';
  const saint = plan.saintIds[0] ? getSaint(plan.saintIds[0]) : null;
  const weekSaint = plan.weekSaintId ? getSaint(plan.weekSaintId) : null;
  const story = plan.bibleStoryId ? getBibleStory(plan.bibleStoryId) : null;
  const question = plan.discussion ? extractQuestions(plan.discussion.body)[0] : null;
  const resume = useMemo(() => {
    if (!family) return null;
    const entries = Object.entries(family.progress).filter(([, value]) => value.childId === childId && value.status === 'in_progress');
    return entries.sort((a, b) => (a[1].updatedAt < b[1].updatedAt ? 1 : -1))[0] ?? null;
  }, [family, childId]);
  const favourites = family?.favourites.slice(-4).reverse() ?? [];

  useEffect(() => {
    if (!story || !family) return;
    const existing = family.progress[`${childId}:story:${story.id}`];
    if (existing) return;
    markProgress('story', story.id, 'in_progress');
  }, [story, childId, family, markProgress]);

  if (!family) return null;

  return (
    <Screen kicker={formatLong(today)} title={greeting(family.parentName)}>
      <ChildSwitcher />
      <YearSwitcher />
      <AppText variant="small">
        Sunday cycle {cycle} · {year.meta.liturgicalYear}
        {year.meta.reviewStatus ? ` · ${reviewLabel(year.meta.reviewStatus)}` : ''}
      </AppText>
      <AppText variant="small">
        Showing {childName === 'Everyone' ? 'the youngest reading level' : `${childName} · ages ${ageBand}`}. Aim for about {family.sessionLengthMin} minutes.
      </AppText>
      {family.previewDate ? (
        <Banner tone="gold" text={`Previewing ${formatLong(family.previewDate)} from the library. Your device date is ${formatLong(today)}.`} />
      ) : null}
      {plan.notice ? <Banner text={plan.notice} /> : null}

      <Card>
        <AppText variant="label">Today’s plan</AppText>
        <AppText variant="heading">{plan.inLibrary ? `${Math.round(ratio * 4)} of 4 moments marked` : 'No assigned plan for this date'}</AppText>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
          {TASKS.map((task) => {
            const on = done.includes(task.id);
            return (
              <Pressable
                key={task.id}
                accessibilityRole="button"
                accessibilityLabel={`${task.label} ${on ? 'done' : 'not done'}`}
                onPress={() => plan.inLibrary && markTask(plan.date, task.id)}
                style={{
                  flex: 1,
                  minHeight: 44,
                  borderRadius: 12,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: on ? colors.sage : colors.bgDeep,
                }}
              >
                <AppText variant="small" color={on ? '#F7F1E6' : colors.ink}>
                  {task.label}
                </AppText>
              </Pressable>
            );
          })}
        </View>
        {plan.season ? (
          <AppText variant="small" style={{ marginTop: 8 }}>
            {plan.season.season} · {plan.season.theme}
            {plan.sunday ? ` · ${plan.sunday.color}` : ''}
          </AppText>
        ) : null}
      </Card>

      {plan.inLibrary && plan.prompt ? (
        <PlanCard
          kicker="Prayer"
          title={plan.prompt.title}
          body={plan.prompt.prayerText}
          onPress={() => router.push({ pathname: '/prayer/[id]', params: { id: plan.prompt?.traditionalPrayer || 'sign-of-cross', prompt: plan.prompt?.id } })}
        />
      ) : (
        <PlanCard
          kicker="A prayer you can say today"
          title="Sign of the Cross"
          body={getPrayer('sign-of-cross')?.text ?? ''}
          note="This is a traditional prayer from the library. It is not an assigned daily prompt for this date."
          onPress={() => router.push({ pathname: '/prayer/[id]', params: { id: 'sign-of-cross' } })}
        />
      )}

      {plan.mass ? (
        <PlanCard
          kicker={`Scripture · ${reviewLabel(plan.mass.reviewStatus)}`}
          title={plan.mass.title}
          body={plan.mass.scriptureRefs.join(' · ')}
          note={firstParagraph(plan.mass.body)}
          onPress={() => router.push({ pathname: '/gospel/[id]', params: { id: plan.mass!.id } })}
        />
      ) : null}

      {plan.virtue ? (
        <PlanCard
          kicker="Virtue"
          title={plan.virtue.title}
          body={plan.virtue.definition}
          note={plan.action ?? undefined}
          onPress={() =>
            router.push({
              pathname: '/virtue/[id]',
              params: { id: plan.virtueLesson?.id || plan.virtue!.id },
            })
          }
        />
      ) : null}

      {question ? (
        <PlanCard
          kicker="Talk together"
          title={plan.discussion?.title ?? 'Discussion'}
          body={question}
          onPress={() => plan.discussion && router.push({ pathname: '/discussion/[id]', params: { id: plan.discussion.id } })}
        />
      ) : null}

      <SectionHeader title="Also in this plan" action="Open the day" onAction={() => router.push({ pathname: '/plan', params: { date: plan.date } })} />
      <View style={{ gap: 8 }}>
        {story ? (
          <LinkRow title={story.title} subtitle={`${story.readingMinutes} min · Bible story`} onPress={() => router.push({ pathname: '/story/[id]', params: { id: story.id } })} />
        ) : null}
        {plan.quiz ? (
          <LinkRow title={plan.quiz.title} subtitle={isPremium || plan.quiz.order <= 2 ? 'Quiz' : 'Premium quiz'} onPress={() => router.push({ pathname: '/quiz/[id]', params: { id: plan.quiz!.id } })} />
        ) : null}
        {plan.printableId ? (
          <LinkRow title="Printable for this week" subtitle="Outline — generate a PDF from the text" onPress={() => router.push({ pathname: '/printable/[id]', params: { id: plan.printableId! } })} />
        ) : null}
        {saint ? (
          <LinkRow title={saint.name} subtitle={`Feast date in the roster: ${saint.feastDate} · ${saint.role || 'Saint'}`} onPress={() => router.push({ pathname: '/saint/[id]', params: { id: saint.id, ofDay: '1' } })} />
        ) : (
          <AppText variant="small">No saint in the roster uses this month and day.</AppText>
        )}
        {weekSaint && weekSaint.id !== saint?.id ? (
          <LinkRow title={`${weekSaint.name} this week`} subtitle="Weekly saint story in the library" onPress={() => router.push({ pathname: '/saint/[id]', params: { id: weekSaint.id, ofDay: '1' } })} />
        ) : null}
      </View>

      {plan.upcoming ? (
        <Card>
          <AppText variant="label">Coming up</AppText>
          <AppText variant="heading">{plan.upcoming.title}</AppText>
          <AppText variant="small">{formatLong(plan.upcoming.date)}</AppText>
        </Card>
      ) : null}

      {!plan.inLibrary ? (
        <Button
          label={`Open cycle ${cycle}, ${formatLong(year.meta.start)}`}
          onPress={() => router.push({ pathname: '/plan', params: { date: year.meta.start } })}
        />
      ) : null}

      {resume ? (
        <>
          <SectionHeader title="Continue" />
          <LinkRow title="Pick up where you left off" subtitle={resume[0]} onPress={() => openProgress(resume[0])} />
        </>
      ) : null}

      {favourites.length ? (
        <>
          <SectionHeader title="Favourites" action="All" onAction={() => router.push('/favourites')} />
          {favourites.map((item) => (
            <LinkRow key={`${item.kind}-${item.id}`} title={labelFor(item.kind, item.id)} subtitle={item.kind} onPress={() => openFavourite(item.kind, item.id)} />
          ))}
        </>
      ) : null}

      <SessionTimer minutes={family.sessionLengthMin} />
      <AppText variant="small">
        {year.meta.weekdayNote || `Weekday cycle ${year.meta.weekdayCycle}`}. Change the year or the preview date in Settings.
      </AppText>
    </Screen>
  );
}

function greeting(name: string): string {
  const hour = new Date().getHours();
  const hello = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  return `${hello}, ${name}`;
}

function PlanCard({ kicker, title, body, note, onPress }: { kicker: string; title: string; body: string; note?: string; onPress: () => void }) {
  return (
    <Card onPress={onPress}>
      <AppText variant="label">{kicker}</AppText>
      <AppText variant="heading">{title}</AppText>
      <AppText numberOfLines={4}>{body}</AppText>
      {note ? <AppText variant="small">{note}</AppText> : null}
    </Card>
  );
}

function LinkRow({ title, subtitle, onPress }: { title: string; subtitle: string; onPress: () => void }) {
  return (
    <Card onPress={onPress}>
      <AppText variant="heading">{title}</AppText>
      <AppText variant="small">{subtitle}</AppText>
    </Card>
  );
}

function openFavourite(kind: string, id: string) {
  if (kind === 'story' || kind === 'bible') router.push({ pathname: '/story/[id]', params: { id } });
  else if (kind === 'saint') router.push({ pathname: '/saint/[id]', params: { id } });
  else if (kind === 'prayer') router.push({ pathname: '/prayer/[id]', params: { id } });
  else if (kind === 'guide') router.push({ pathname: '/guide/[id]', params: { id } });
  else if (kind === 'printable') router.push({ pathname: '/printable/[id]', params: { id } });
  else if (kind === 'quiz') router.push({ pathname: '/quiz/[id]', params: { id } });
  else if (kind === 'virtue') router.push({ pathname: '/virtue/[id]', params: { id } });
  else if (kind === 'gospel') router.push({ pathname: '/gospel/[id]', params: { id } });
}

function openProgress(key: string) {
  const [, kind, id] = key.split(':');
  if (kind && id) openFavourite(kind, id);
}

function SessionTimer({ minutes }: { minutes: number }) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    if (left == null) return;
    if (left <= 0) return;
    const timer = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(timer);
  }, [left]);
  return (
    <Card>
      <AppText variant="label">Session</AppText>
      {left == null ? (
        <Button label={`Start a ${minutes}-minute pause timer`} tone="secondary" onPress={() => setLeft(minutes * 60)} />
      ) : left <= 0 ? (
        <AppText>Time for a pause. Stay if the conversation is still alive — this is a reminder, not a lock.</AppText>
      ) : (
        <AppText variant="heading">
          {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
        </AppText>
      )}
    </Card>
  );
}
