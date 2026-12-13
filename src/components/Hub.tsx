import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { AppText } from './ui';

type Icon = keyof typeof MaterialCommunityIcons.glyphMap;

/** A big, calm door on the Entry Hub. */
export function Door({ icon, title, line, tone, onPress, testID }: { icon: Icon; title: string; line: string; tone: 'kids' | 'parents'; onPress: () => void; testID?: string }) {
  const { palette } = useTheme();
  const kids = tone === 'kids';
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={title + '. ' + line}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 168,
        borderRadius: 28,
        padding: 22,
        gap: 10,
        justifyContent: 'flex-end',
        backgroundColor: kids ? palette.goldSoft : palette.surface,
        borderWidth: 1,
        borderColor: kids ? palette.goldSoft : palette.line,
        opacity: pressed ? 0.9 : 1,
      })}
    >
      <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: kids ? palette.surface : palette.goldSoft, alignItems: 'center', justifyContent: 'center' }}>
        <MaterialCommunityIcons name={icon} size={36} color={palette.gold} />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <AppText variant="title" style={{ flex: 1 }}>{title}</AppText>
        <MaterialCommunityIcons name="arrow-right" size={26} color={palette.ink} />
      </View>
      <AppText variant="small">{line}</AppText>
    </Pressable>
  );
}

/** A big square kid tile: one icon, one or two words. */
export function KidTile({ icon, title, line, onPress, testID }: { icon: Icon; title: string; line?: string; onPress: () => void; testID?: string }) {
  const { palette } = useTheme();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      style={({ pressed }) => ({ width: '47%', flexGrow: 1, minHeight: 156, borderRadius: 26, backgroundColor: pressed ? palette.surfaceAlt : palette.surface, borderWidth: 1, borderColor: palette.line, padding: 16, alignItems: 'center', justifyContent: 'center', gap: 10 })}
    >
      <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: palette.goldSoft, alignItems: 'center', justifyContent: 'center' }}>
        <MaterialCommunityIcons name={icon} size={40} color={palette.gold} />
      </View>
      <AppText variant="heading" style={{ textAlign: 'center', fontSize: 20 }}>{title}</AppText>
      {line ? <AppText variant="small" style={{ textAlign: 'center' }}>{line}</AppText> : null}
    </Pressable>
  );
}

/** A calm parent row card: icon, title and one line. */
export function ParentCard({ icon, title, line, onPress, testID, badge }: { icon: Icon; title: string; line: string; onPress: () => void; testID?: string; badge?: string }) {
  const { palette } = useTheme();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={title + '. ' + line}
      onPress={onPress}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 72, backgroundColor: pressed ? palette.surfaceAlt : palette.surface, borderRadius: 20, borderWidth: 1, borderColor: palette.line, paddingHorizontal: 16, paddingVertical: 14 })}
    >
      <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: palette.goldSoft, alignItems: 'center', justifyContent: 'center' }}>
        <MaterialCommunityIcons name={icon} size={24} color={palette.gold} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <AppText variant="heading" style={{ fontSize: 18, lineHeight: 24 }} numberOfLines={1}>{title}</AppText>
        <AppText variant="small" numberOfLines={2}>{line}</AppText>
      </View>
      {badge ? <AppText variant="small" color={palette.gold} style={{ fontWeight: '700' }}>{badge}</AppText> : null}
      <MaterialCommunityIcons name="chevron-right" size={22} color={palette.muted} />
    </Pressable>
  );
}
