import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Platform } from 'react-native';
import { PrintablePack } from '../../components/PrintablePack';
import { AppText, Button, EmptyState, PremiumPanel, Screen, Sources } from '../../components/ui';
import { getPrintable } from '../../content/catalog';
import { printableLocked } from '../../logic/premium';
import { packKind } from '../../logic/sheets';
import { printableHtml } from '../../printables/pdfTemplate';
import { PAGES } from '../../colouring/pages';
import { useParentGate } from '../../features/ParentGate';
import { useFamily } from '../../state/FamilyContext';

export default function PrintableScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const item = id ? getPrintable(id) : null;
  const { isPremium, saved, toggleSaved } = useFamily();
  const [message, setMessage] = useState<string | null>(null);
  const { requireParent } = useParentGate();
  if (!item) {
    return (
      <Screen back title="Printable">
        <EmptyState title="Not found" body="This pack is not in the library." />
      </Screen>
    );
  }
  const locked = printableLocked(item.weekNumber, isPremium);
  const save = async () => {
    // Printing and sharing leave the app, so a parent must pass the gate first on every platform.
    if (!(await requireParent())) return;
    const kind = packKind(item.ageGroup);
    let h = 0;
    for (const ch of item.theme) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const html = printableHtml({
      title: item.title,
      theme: item.theme,
      age: item.ageGroup || '2-4',
      scripture: item.scriptureRefs[0],
      ccc: item.cccRefs[0],
      materials: item.materials,
      plate: kind === 'colouring' || kind === 'trace' ? PAGES[h % PAGES.length] : null,
    });
    if (Platform.OS === 'web') {
      const popup = window.open('', '_blank');
      if (!popup) {
        setMessage('Allow a pop-up to open the print view.');
        return;
      }
      popup.document.write(html);
      popup.document.close();
      popup.focus();
      popup.print();
      setMessage(
        kind === 'colouring' || kind === 'trace'
          ? 'Print view opened. Colour it on paper, or tap the plate on this screen.'
          : 'Print view opened. This pack is a worksheet or journal, not a colouring page.',
      );
      return;
    }
    const file = await Print.printToFileAsync({ html });
    const canShare = await Sharing.isAvailableAsync();
    if (canShare) await Sharing.shareAsync(file.uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' });
    else await Print.printAsync({ html });
    setMessage('Your designed A4 sheet is ready to print or save.');
  };
  return (
    <Screen back title={item.title.replace(/^Printable:\s*/i, '')} kicker={`Week ${item.weekNumber ?? '—'} · ages ${item.ageGroup ?? ''}`}>
      {locked ? (
        <PremiumPanel />
      ) : (
        <PrintablePack age={item.ageGroup || '2-4'} theme={item.theme} scripture={item.scriptureRefs[0]} ccc={item.cccRefs[0]} />
      )}
      <AppText variant="small">Materials: {item.materials.join(', ') || 'paper'}</AppText>
      {locked ? null : <Button label="Print / Save PDF" onPress={save} />}
      {message ? <AppText>{message}</AppText> : null}
      <Button
        label={saved({ kind: 'printable', id: item.id }) ? 'Saved' : 'Save'}
        tone="secondary"
        onPress={() => toggleSaved({ kind: 'printable', id: item.id })}
      />
      <Sources scriptureRefs={item.scriptureRefs} cccRefs={item.cccRefs} sources={item.sources} />
    </Screen>
  );
}
