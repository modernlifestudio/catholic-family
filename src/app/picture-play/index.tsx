import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { AppText, Screen } from '../../components/ui';
import { PICTURE_GAMES } from '../../features/pictureGames';
import { useTheme } from '../../theme/ThemeContext';
import { radius, touch } from '../../theme/tokens';

/** Picture play for ages 2-7: big pictures, few words. */
export default function PicturePlayIndex() {
  const { palette } = useTheme();
  return (
    <Screen back title="Picture play" kicker="For ages 2 to 7">
      <View style={{ gap: 12 }}>
        {PICTURE_GAMES.map((g) => (
          <Pressable
            key={g.id}
            accessibilityRole="button"
            accessibilityLabel={g.title + '. ' + g.blurb}
            onPress={() => router.push({ pathname: '/picture-play/[id]', params: { id: g.id } })}
            style={({ pressed }) => ({ minHeight: touch.toddler + 16, flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: radius.md, borderWidth: 1, borderColor: palette.line, backgroundColor: pressed ? palette.surfaceAlt : palette.surface })}
          >
            <View style={{ width: touch.toddler, height: touch.toddler, borderRadius: touch.toddler / 2, backgroundColor: palette.goldSoft, alignItems: 'center', justifyContent: 'center' }}>
              <MaterialCommunityIcons name={g.icon} size={34} color={palette.gold} />
            </View>
            <View style={{ flex: 1 }}>
              <AppText variant="heading">{g.title}</AppText>
              <AppText variant="small">{g.blurb}</AppText>
            </View>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}
