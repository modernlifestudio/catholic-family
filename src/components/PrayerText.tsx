import { View } from 'react-native';
import { prayerLayout } from '../logic/prayerLayout';
import { useTheme } from '../theme/ThemeContext';
import { AppText } from './ui';

const BODY = { fontSize: 20, lineHeight: 32 } as const;

/**
 * Prayer text with an even reading layout (BUG_CF_007).
 * Versicles and responses get a fixed gold marker column with a hanging indent,
 * refrains sit on their own line, and the collect after "Let us pray." is its own paragraph.
 */
export function PrayerText({ text }: { text: string }) {
  const { palette } = useTheme();
  const lines = prayerLayout(text);
  return (
    <View style={{ gap: 10 }}>
      {lines.map((line, index) => {
        if (line.kind === 'versicle' || line.kind === 'response') {
          return (
            <View key={index} style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
              <AppText style={{ ...BODY, width: 30, color: palette.gold, fontWeight: '700' }}>
                {line.kind === 'versicle' ? 'V.' : 'R.'}
              </AppText>
              <AppText style={{ ...BODY, flex: 1, color: palette.ink, fontWeight: line.kind === 'response' ? '600' : '400' }}>
                {line.text}
              </AppText>
            </View>
          );
        }
        if (line.kind === 'refrain') {
          return (
            <AppText key={index} style={{ ...BODY, color: palette.muted, fontStyle: 'italic', paddingLeft: 30 }}>
              {line.text}
            </AppText>
          );
        }
        if (line.kind === 'heading') {
          return (
            <AppText key={index} variant="heading" style={{ marginTop: 6 }}>
              {line.text}
            </AppText>
          );
        }
        return (
          <AppText key={index} style={{ ...BODY, color: palette.ink }}>
            {line.text}
          </AppText>
        );
      })}
    </View>
  );
}
