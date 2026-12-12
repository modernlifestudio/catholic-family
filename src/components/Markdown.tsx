import { StyleSheet, View } from 'react-native';
import { parseMarkdown, type MdBlock } from '../logic/markdown';
import { useTheme } from '../theme/ThemeContext';
import { AppText } from './ui';

function Inline({ text, color }: { text: string; color?: string }) {
  const cleaned = text.replace(/`/g, '').replace(/#/g, '');
  const parts = cleaned.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).filter(Boolean);
  return (
    <AppText color={color}>
      {parts.map((part, index) => {
        if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
          return (
            <AppText key={index} variant="heading" color={color} style={{ fontSize: 16 }}>
              {part.slice(2, -2)}
            </AppText>
          );
        }
        if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
          return (
            <AppText key={index} style={{ fontStyle: 'italic' }} color={color}>
              {part.slice(1, -1)}
            </AppText>
          );
        }
        return part;
      })}
    </AppText>
  );
}

function BlockView({ block }: { block: MdBlock }) {
  const { palette } = useTheme();
  if (block.type === 'heading') {
    return (
      <AppText variant={block.level === 1 ? 'title' : 'heading'} style={block.level > 2 ? { fontSize: 16 } : undefined}>
        {block.text}
      </AppText>
    );
  }
  if (block.type === 'rule') {
    return <View style={[styles.rule, { backgroundColor: palette.line }]} />;
  }
  if (block.type === 'quote') {
    return (
      <View style={[styles.quote, { borderLeftColor: palette.gold }]}>
        <Inline text={block.text} />
      </View>
    );
  }
  if (block.type === 'list') {
    return (
      <View style={{ gap: 6 }}>
        {block.items.map((item, index) => (
          <View key={index} style={styles.row}>
            <AppText color={palette.gold}>{block.ordered ? `${index + 1}.` : '•'}</AppText>
            <View style={{ flex: 1 }}>
              <Inline text={item} />
            </View>
          </View>
        ))}
      </View>
    );
  }
  return <Inline text={block.text} />;
}

/** hideTitle drops a leading "# Title" because the screen header already shows the title. */
export function Markdown({ markdown, teaser, hideTitle }: { markdown: string; teaser?: boolean; hideTitle?: boolean }) {
  const parsed = parseMarkdown(markdown);
  const titled = hideTitle && parsed[0]?.type === 'heading' && parsed[0].level === 1 ? parsed.slice(1) : parsed;
  const blocks = titled.filter((block) => block.type !== 'rule' || !teaser);
  const visible = teaser ? blocks.filter((block) => block.type !== 'rule').slice(0, 2) : blocks;
  if (!visible.length) return null;
  return (
    <View style={{ gap: 12 }}>
      {visible.map((block, index) => (
        <BlockView key={index} block={block} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  quote: {
    borderLeftWidth: 3,
    paddingLeft: 12,
    paddingVertical: 4,
  },
  rule: { height: 1, marginVertical: 4 },
});
