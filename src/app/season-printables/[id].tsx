import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Platform, View } from 'react-native';
import { ColouringCanvas } from '../../components/ColouringCanvas';
import { AppText, Button, Card, EmptyState, Screen } from '../../components/ui';
import { pageById } from '../../colouring/pages';
import { useParentGate } from '../../features/ParentGate';
import { printableBundleHtml, printableHtml, type PdfInput } from '../../printables/pdfTemplate';
import { bundleById, type SeasonalSheet } from '../../printables/seasonalBundles';
import { useTheme } from '../../theme/ThemeContext';

const AGE: Record<string, string> = { '2-4': 'Ages 2–4', '5-7': 'Ages 5–7', '8-11': 'Ages 8–11', '12-14': 'Ages 12–14', '15-18': 'Ages 15–18' };
const toInput = (s: SeasonalSheet): PdfInput => ({ title: s.title, theme: s.theme, age: s.age, kind: s.kind, scripture: s.scripture, ccc: s.ccc, materials: s.materials, plate: s.plateId ? pageById(s.plateId) : null });

export default function SeasonBundleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const bundle = id ? bundleById(id) : null;
  const { requireParent } = useParentGate();
  const { palette } = useTheme();
  const [message, setMessage] = useState<string | null>(null);
  if (!bundle) {
    return (
      <Screen back title="Printables by season">
        <EmptyState title="Not found" body="This bundle is not in the library." />
      </Screen>
    );
  }
  const print = async (html: string) => {
    // Printing and sharing leave the app, so a parent must pass the gate first.
    if (!(await requireParent())) return;
    if (Platform.OS === 'web') {
      const popup = window.open('', '_blank');
      if (!popup) return setMessage('Allow a pop-up to open the print view.');
      popup.document.write(html);
      popup.document.close();
      popup.print();
      return;
    }
    const file = await Print.printToFileAsync({ html });
    if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(file.uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' });
    else await Print.printAsync({ html });
    setMessage('Your designed A4 sheets are ready to print or save.');
  };
  return (
    <Screen back title={bundle.title} kicker={bundle.season + ' · ' + bundle.sheets.length + ' A4 sheets'}>
      <AppText>{bundle.blurb}</AppText>
      <Button label="Print the whole bundle" icon="print-outline" onPress={() => void print(printableBundleHtml(bundle.title, bundle.sheets.map(toInput)))} />
      {message ? <AppText>{message}</AppText> : null}
      {bundle.sheets.map((s) => {
        const plate = s.plateId ? pageById(s.plateId) : null;
        return (
          <Card key={s.title}>
            <AppText variant="label">{AGE[s.age] ?? s.age} · {s.kind}</AppText>
            <AppText variant="heading">{s.title}</AppText>
            <AppText variant="small">{s.theme} · Read: {s.scripture} · {s.ccc}</AppText>
            {plate ? <View style={{ width: 120, borderRadius: 12, overflow: 'hidden', backgroundColor: palette.paper }}><ColouringCanvas page={plate} fills={{}} /></View> : null}
            <Button label="Print this sheet" tone="secondary" onPress={() => void print(printableHtml(toInput(s)))} />
          </Card>
        );
      })}
    </Screen>
  );
}
