import { StyleSheet, View } from 'react-native';
import { familyBody } from '../logic/text';
import { colors } from '../theme/tokens';
import { AppText } from './ui';

function Inline({ text, color }: { text: string; color?: string }) {
  const cleaned = text.replace(/`/g, '');
  const parts = cleaned.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).filter(Boolean);
  return (
    <AppText color={color}>
      {parts.map((part, index) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return (
            <AppText key={index} variant="heading" color={color} style={{ fontSize: 16 }}>
              {part.slice(2, -2)}
            </AppText>
          );
        }
        if (part.startsWith('*') && part.endsWith('*')) {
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

export function Markdown({ markdown, teaser }: { markdown: string; teaser?: boolean }) {
  const source = familyBody(markdown);
  const blocks = teaser ? source.split(/\n\s*\n/).slice(0, 2) : source.split(/\n\s*\n/);
  return (
    <View style={{ gap: 10 }}>
      {blocks.map((block, index) => {
        const lines = block.split('\n').filter((line) => line.trim().length > 0);
        if (!lines.length) return null;
        const heading = lines[0].match(/^(#{1,3})\s+(.*)/);
        if (heading && lines.length === 1) {
          const level = heading[1].length;
          return (
            <AppText key={index} variant={level === 1 ? 'title' : 'heading'} style={level > 2 ? { fontSize: 16 } : undefined}>
              {heading[2]}
            </AppText>
          );
        }
        const bullets = lines.every((line) => /^[-*]\s+/.test(line.trim()) || /^\d+\.\s+/.test(line.trim()));
        if (bullets) {
          return (
            <View key={index} style={{ gap: 6 }}>
              {lines.map((line, lineIndex) => {
                const text = line.trim().replace(/^[-*]\s+/, '').replace(/^\d+\.\s+/, '');
                const number = line.trim().match(/^(\d+)\./)?.[1];
                return (
                  <View key={lineIndex} style={styles.row}>
                    <AppText color={colors.gold}>{number ? `${number}.` : '•'}</AppText>
                    <View style={{ flex: 1 }}>
                      <Inline text={text} />
                    </View>
                  </View>
                );
              })}
            </View>
          );
        }
        return <Inline key={index} text={lines.join(' ')} />;
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
});
