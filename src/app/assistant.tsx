import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { answerQuestion, type AssistantIndex } from '../logic/assistant';
import { feastActivities, guides, massCompanions, prayers, quizzes, saints, searchIndex } from '../content/catalog';
import { displayFeastName } from '../logic/present';
import { firstParagraph } from '../logic/text';
import { AppText, Banner, Button, Card, Field, Screen } from '../components/ui';

const PROMPTS = [
  'How can I explain the Trinity to a four-year-old?',
  'Give me a five-minute Catholic bedtime routine.',
  'Help me prepare my children for Mass this Sunday.',
  'Suggest a Catholic activity about forgiveness.',
  'How can we celebrate Saint Joseph’s feast day?',
];

export default function AssistantScreen() {
  const [query, setQuery] = useState('');
  const [asked, setAsked] = useState('');
  const index = useMemo<AssistantIndex>(
    () => ({
      prayers: prayers.map((prayer) => ({ id: prayer.id, title: prayer.title, text: prayer.text, cccRefs: prayer.cccRefs })),
      quizzes: quizzes
        .filter((quiz) => quiz.ageGroup === '8-11')
        .map((quiz) => ({ id: quiz.id, title: quiz.title, theme: quiz.theme, questions: quiz.questions })),
      guides: guides.map((guide) => ({ id: guide.id, title: guide.title, topic: guide.topic, excerpt: firstParagraph(guide.body) })),
      feasts: feastActivities.map((feast) => ({
        id: feast.id,
        title: displayFeastName(feast.feastId, saints.find((saint) => saint.id === feast.feastId)?.name),
        feastDate: feast.feastDate,
        excerpt: firstParagraph(feast.body),
      })),
      saints: saints.map((saint) => ({ id: saint.id, name: saint.name, feastDate: saint.feastDate, role: saint.role })),
      masses: massCompanions
        .filter((mass) => mass.ageGroup === '8-11')
        .map((mass) => ({ id: mass.id, title: mass.title, date: mass.date, scriptureRefs: mass.scriptureRefs })),
      docs: searchIndex(),
    }),
    [],
  );
  const reply = asked ? answerQuestion(asked, index) : null;

  return (
    <Screen back title="Ask the library" kicker="Search what is on this device">
      <Banner text="No API key is required. If you later add a model, do not send children’s names, and do not let it invent prayers or citations. This screen will keep using the library until that work is done." />
      <Field label="Question" value={query} onChangeText={setQuery} placeholder="Ask about prayer, Mass, a saint…" />
      <Button label="Search the library" onPress={() => setAsked(query.trim())} />
      {PROMPTS.map((prompt) => (
        <Button key={prompt} label={prompt} tone="ghost" onPress={() => { setQuery(prompt); setAsked(prompt); }} />
      ))}
      {reply ? (
        <Card>
          <AppText variant="heading">{reply.title}</AppText>
          {reply.paragraphs.map((paragraph) => (
            <AppText key={paragraph}>{paragraph}</AppText>
          ))}
          <AppText variant="small">{reply.caution}</AppText>
        </Card>
      ) : null}
      {reply?.matches.map((match) => (
        <Card key={`${match.kind}-${match.id}`} onPress={() => openMatch(match.kind, match.id)}>
          <AppText variant="label">{match.kind}</AppText>
          <AppText variant="heading">{match.title}</AppText>
          <AppText variant="small" numberOfLines={4}>
            {match.detail}
          </AppText>
        </Card>
      ))}
    </Screen>
  );
}

function openMatch(kind: string, id: string) {
  if (kind === 'prayer') router.push({ pathname: '/prayer/[id]', params: { id } });
  else if (kind === 'guide') router.push({ pathname: '/guide/[id]', params: { id } });
  else if (kind === 'saint') router.push({ pathname: '/saint/[id]', params: { id } });
  else if (kind === 'feast') router.push({ pathname: '/feast/[id]', params: { id } });
  else if (kind === 'quiz') router.push({ pathname: '/quiz/[id]', params: { id } });
  else if (kind === 'gospel') router.push({ pathname: '/gospel/[id]', params: { id } });
  else if (kind === 'story' || kind === 'bible') router.push({ pathname: '/story/[id]', params: { id } });
  else if (kind === 'printable') router.push({ pathname: '/printable/[id]', params: { id } });
}
