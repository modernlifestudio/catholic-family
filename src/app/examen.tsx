import { router } from 'expo-router';
import { useState } from 'react';
import { AppText, Button, Card, CheckRow, Chip, Screen, SectionHeader } from '../components/ui';
import { CONFESSION_STEPS, EXAMEN, EXAMEN_INTRO, EXAMEN_PRIVACY, type ExamenAudience } from '../features/examen';
import { useParentGate } from '../features/ParentGate';
import { useFamily } from '../state/FamilyContext';

/** Examination of conscience. Answers stay in memory only and vanish when the screen closes. */
export default function ExamenScreen() {
  const { ageBand } = useFamily();
  const { requireParent } = useParentGate();
  const own: ExamenAudience = ageBand === '12-14' || ageBand === '15-18' ? ageBand : '8-11';
  const [audience, setAudience] = useState<ExamenAudience>(own);
  const [ticked, setTicked] = useState<string[]>([]);
  const sections = EXAMEN[audience];
  return (
    <Screen back title="Getting ready for Confession" kicker="A gentle examination of conscience">
      <AppText>{EXAMEN_INTRO}</AppText>
      <AppText variant="small">{EXAMEN_PRIVACY}</AppText>
      <Chip label="For parents" selected={audience === 'parent'} onPress={() => void requireParent().then((ok) => ok && setAudience('parent'))} />
      {sections.map((section) => (
        <Card key={section.title}>
          <AppText variant="heading">{section.title}</AppText>
          <AppText variant="small">{section.ref}</AppText>
          {section.questions.map((q) => (
            <CheckRow key={q} label={q} checked={ticked.includes(q)} onToggle={() => setTicked(ticked.includes(q) ? ticked.filter((x) => x !== q) : [...ticked, q])} />
          ))}
        </Card>
      ))}
      <SectionHeader title="Going to Confession" />
      {CONFESSION_STEPS.map((step, i) => (
        <AppText key={step}>
          {i + 1}. {step}
        </AppText>
      ))}
      <Button label="Act of Contrition" tone="secondary" onPress={() => router.push({ pathname: '/prayer/[id]', params: { id: 'act-of-contrition' } })} />
      <Button label="Clear and close" tone="ghost" onPress={() => { setTicked([]); router.back(); }} />
    </Screen>
  );
}
