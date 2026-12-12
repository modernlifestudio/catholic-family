import { useState } from 'react';
import { ScrollView } from 'react-native';
import { ListScreen } from '../components/ListScreen';
import { AppText, Card, Chip } from '../components/ui';
import { customsFor, HOLY_DAY_RULES, NATIONS, type Nation } from '../features/ukCustoms';

/** UK and Ireland home customs and Holy Days of Obligation. */
export default function CustomsScreen() {
  const [nation, setNation] = useState<Nation | 'All'>('All');
  const rules = HOLY_DAY_RULES.filter((r) => nation === 'All' || r.nation === nation);
  const rows = customsFor(nation);
  return (
    <ListScreen
      back
      title="Customs and Holy Days"
      kicker="England & Wales · Scotland · Ireland"
      header={
        <>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            <Chip label="All" selected={nation === 'All'} onPress={() => setNation('All')} />
            {NATIONS.map((n) => <Chip key={n} label={n} selected={nation === n} onPress={() => setNation(n)} />)}
          </ScrollView>
          {rules.map((r) => (
            <Card key={r.nation}>
              <AppText variant="label">Holy Days of Obligation · {r.nation}</AppText>
              {r.days.map((d) => <AppText key={d.name}>{d.name} · {d.date}{d.note ? ' · ' + d.note : ''}</AppText>)}
              <AppText variant="small">{r.moved}</AppText>
              <AppText variant="small">Every Sunday is also a day of obligation. Source: {r.source}. Your parish newsletter has the final word.</AppText>
            </Card>
          ))}
          <AppText variant="heading" accessibilityRole="header">Customs for the home</AppText>
        </>
      }
      data={rows}
      keyOf={(c) => c.id}
      renderItem={(c) => (
        <Card accessibilityLabel={c.title}>
          <AppText variant="label">{c.when}{c.holyDay ? ' · Holy Day in some nations' : ''}</AppText>
          <AppText variant="heading">{c.title}</AppText>
          <AppText>{c.about}</AppText>
          <AppText variant="label">Try at home</AppText>
          {c.ideas.map((i) => <AppText key={i} variant="small">• {i}</AppText>)}
          <AppText variant="small">Read together: {c.ref}</AppText>
        </Card>
      )}
    />
  );
}
