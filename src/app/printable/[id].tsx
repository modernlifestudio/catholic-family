import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Platform } from 'react-native';
import { Markdown } from '../../components/Markdown';
import { AppText, Banner, Button, EmptyState, PremiumPanel, Screen, Sources } from '../../components/ui';
import { getPrintable } from '../../content/catalog';
import { parseMarkdown, plainInline } from '../../logic/markdown';
import { printableLocked } from '../../logic/premium';
import { useFamily } from '../../state/FamilyContext';

export default function PrintableScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const item = id ? getPrintable(id) : null;
  const { isPremium, saved, toggleSaved } = useFamily();
  const [message, setMessage] = useState<string | null>(null);
  if (!item) {
    return (
      <Screen back title="Printable">
        <EmptyState title="Not found" body="This outline is not in the library." />
      </Screen>
    );
  }
  const locked = printableLocked(item.weekNumber, isPremium);
  const save = async () => {
    const html = printableHtml(item.title, item.body, item.materials);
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
      setMessage('Print view opened. The library has no illustrated PDF for this outline.');
      return;
    }
    const file = await Print.printToFileAsync({ html });
    const canShare = await Sharing.isAvailableAsync();
    if (canShare) await Sharing.shareAsync(file.uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' });
    setMessage('A PDF was generated from the text outline. There is no separate artwork file in the library.');
  };
  return (
    <Screen back title={item.title} kicker={`Week ${item.weekNumber ?? '—'}`}>
      <Banner text="Preview of the library outline. Art assets were not included in the content pass." />
      <AppText variant="small">Materials listed: {item.materials.join(', ') || 'see the outline'}</AppText>
      <Markdown markdown={item.body} teaser={locked} />
      {locked ? <PremiumPanel /> : <Button label="Make a PDF" onPress={save} />}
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

function escapeHtml(value: string): string {
  return value.replace(/[&<>]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[char] || char);
}

function printableHtml(title: string, body: string, materials: string[]): string {
  const paragraphs = parseMarkdown(body)
    .map((block) => {
      if (block.type === 'heading') return `<h2>${escapeHtml(block.text)}</h2>`;
      if (block.type === 'list') {
        const tag = block.ordered ? 'ol' : 'ul';
        return `<${tag}>${block.items.map((item) => `<li>${escapeHtml(plainInline(item))}</li>`).join('')}</${tag}>`;
      }
      if (block.type === 'quote') return `<blockquote>${escapeHtml(block.text)}</blockquote>`;
      if (block.type === 'rule') return '<hr>';
      return `<p>${escapeHtml(plainInline(block.text))}</p>`;
    })
    .join('');
  return `<!doctype html><html><head><meta charset="utf-8"><title>${title}</title>
    <style>
      body { font-family: Georgia, serif; background: #F4EFE4; color: #1B2A4A; margin: 32px; }
      h1 { font-weight: normal; }
      p { line-height: 1.45; }
      .note { color: #6E6256; font-family: sans-serif; font-size: 13px; }
    </style></head><body>
    <p class="note">Catholic Family · print outline · not an illustrated worksheet file</p>
    <h1>${escapeHtml(title)}</h1>
    <p class="note">Materials: ${materials.join(', ')}</p>
    ${paragraphs}
    </body></html>`;
}
