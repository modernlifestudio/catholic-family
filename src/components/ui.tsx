import NetInfo from '@react-native-community/netinfo';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useT } from '../i18n/useT';
import { reviewLabel } from '../logic/text';
import { useTheme } from '../theme/ThemeContext';
import { colors, elevation, radius, space } from '../theme/tokens';

export type FontSet = {
  display: string | undefined;
  italic: string | undefined;
  script: string | undefined;
  body: string | undefined;
  medium: string | undefined;
  bold: string | undefined;
};

export const fallbackFonts: FontSet = {
  display: Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia' }),
  /* Editorial serif for screen titles, card headings and prayer titles. */
  italic: Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia' }),
  script: Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia' }),
  body: Platform.select({ android: 'sans-serif', default: undefined }),
  medium: Platform.select({ android: 'sans-serif-medium', default: undefined }),
  bold: Platform.select({ android: 'sans-serif-medium', default: undefined }),
};

const FontContext = createContext<FontSet>(fallbackFonts);
export const FontProvider = FontContext.Provider;
export function useFontsReady(): FontSet {
  return useContext(FontContext);
}

type Variant = 'display' | 'title' | 'heading' | 'body' | 'small' | 'label';

export function AppText({
  children,
  variant = 'body',
  color,
  style,
  numberOfLines,
}: {
  children: ReactNode;
  variant?: Variant;
  color?: string;
  style?: StyleProp<TextStyle>;
  numberOfLines?: number;
}) {
  const fonts = useFontsReady();
  const { palette } = useTheme();
  const variantStyle: TextStyle =
    variant === 'display'
      ? { fontFamily: fonts.display, fontSize: 34, lineHeight: 40, letterSpacing: -0.4, color: palette.ink }
      : variant === 'title'
        ? { fontFamily: fonts.display, fontSize: 29, lineHeight: 35, letterSpacing: -0.3, color: palette.ink }
        : variant === 'heading'
          ? { fontFamily: fonts.display, fontSize: 19, lineHeight: 25, letterSpacing: -0.1, color: palette.ink }
          : variant === 'small'
            ? { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: palette.muted }
            : variant === 'label'
              ? { fontFamily: fonts.medium, fontSize: 11.5, lineHeight: 16, letterSpacing: 1.2, textTransform: 'uppercase', fontWeight: '600', color: palette.gold }
              : { fontFamily: fonts.body, fontSize: 16, lineHeight: 25, color: palette.inkSoft };
  return (
    <Text numberOfLines={numberOfLines} style={[variantStyle, color ? { color } : null, style]}>
      {children}
    </Text>
  );
}

export function Screen({
  children,
  title,
  kicker,
  back,
  scroll = true,
  footer,
  onBack,
}: {
  children: ReactNode;
  title?: string;
  kicker?: string;
  back?: boolean;
  scroll?: boolean;
  footer?: ReactNode;
  /** Override the header back button, for example to step back inside a multi-step flow. */
  onBack?: () => void;
}) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const online = useOnline();
  const { palette } = useTheme();
  const t = useT();
  const columnMax = width >= 768 ? Math.min(1040, width - 48) : 760;
  const body = (
    <View style={[styles.column, { maxWidth: columnMax, paddingBottom: footer ? 12 : insets.bottom + 24 }]}>
      {title || back ? (
        <View style={styles.header}>
          {back ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Go back"
              onPress={() => {
                if (onBack) onBack();
                else if (router.canGoBack()) router.back();
                else router.replace('/');
              }}
              style={[styles.back, { backgroundColor: palette.surface, borderColor: palette.line }]}
            >
              <Ionicons name="chevron-back" size={22} color={palette.ink} />
            </Pressable>
          ) : null}
          <View style={{ flex: 1 }}>
            {kicker ? <AppText variant="label">{kicker}</AppText> : null}
            {title ? <AppText variant="title">{title}</AppText> : null}
          </View>
        </View>
      ) : null}
      {!online ? (
        <Banner tone="gold" text={t('offline')} />
      ) : null}
      {children}
    </View>
  );
  return (
    <View style={[styles.root, { backgroundColor: palette.bg, paddingTop: insets.top }]}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          automaticallyAdjustKeyboardInsets
        >
          {body}
        </ScrollView>
      ) : (
        body
      )}
      {footer ? <View style={{ paddingBottom: insets.bottom, paddingHorizontal: space.lg }}>{footer}</View> : null}
    </View>
  );
}

function useOnline(): boolean {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setOnline(state.isConnected !== false);
    });
    return () => unsubscribe();
  }, []);
  return online;
}

export function Card({ children, style, onPress }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void }) {
  const { palette } = useTheme();
  const surface = { backgroundColor: palette.surface, borderColor: palette.line, shadowColor: palette.shadow };
  if (onPress) {
    return (
      <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.card, surface, style, pressed && { opacity: 0.92 }]}>
        {children}
      </Pressable>
    );
  }
  return <View style={[styles.card, surface, style]}>{children}</View>;
}

export function Button({
  label,
  onPress,
  tone = 'primary',
  icon,
  disabled,
  testID,
}: {
  label: string;
  onPress: () => void;
  tone?: 'primary' | 'secondary' | 'ghost' | 'danger';
  icon?: keyof typeof Ionicons.glyphMap;
  disabled?: boolean;
  testID?: string;
}) {
  const { palette: theme } = useTheme();
  const palette =
    tone === 'primary'
      ? { bg: theme.ink, fg: theme.bg, border: theme.ink }
      : tone === 'danger'
        ? { bg: theme.dangerSoft, fg: theme.danger, border: theme.dangerSoft }
        : tone === 'ghost'
          ? { bg: 'transparent', fg: theme.ink, border: 'transparent' }
          : { bg: theme.surface, fg: theme.ink, border: theme.line };
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: palette.bg, borderColor: palette.border, opacity: disabled ? 0.45 : pressed ? 0.88 : 1 },
      ]}
    >
      {icon ? <Ionicons name={icon} size={18} color={palette.fg} /> : null}
      <AppText color={palette.fg} style={{ fontSize: 16, lineHeight: 21, fontWeight: '600', letterSpacing: 0.2 }}>
        {label}
      </AppText>
    </Pressable>
  );
}

/** A small rounded pill, e.g. the liturgical season with its colour dot. */
export function Pill({ label, dot, onPress }: { label: string; dot?: string; onPress?: () => void }) {
  const { palette } = useTheme();
  const body = (
    <View style={[styles.pill, { backgroundColor: palette.surface, borderColor: palette.line }]}>
      {dot ? <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: dot, borderWidth: dot.toUpperCase() === '#E9E2CF' ? 1 : 0, borderColor: palette.accent }} /> : null}
      <AppText variant="small" color={palette.ink} style={{ fontSize: 13, fontWeight: '500' }}>
        {label}
      </AppText>
    </View>
  );
  return onPress ? (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}>
      {body}
    </Pressable>
  ) : (
    body
  );
}

/** Thin gold rule used to separate editorial sections. */
export function Rule() {
  const { palette } = useTheme();
  return <View style={{ height: 1, width: 28, backgroundColor: palette.accent, marginVertical: 2 }} />;
}

export function Chip({
  label,
  selected,
  onPress,
  testID,
  block,
}: {
  label: string;
  selected?: boolean;
  onPress: () => void;
  testID?: string;
  /** Stretch to the parent so a wrapped row shares one column width. */
  block?: boolean;
}) {
  const { palette } = useTheme();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      onPress={onPress}
      style={[
        styles.chip,
        block ? { alignSelf: 'stretch', width: '100%', minHeight: 48, paddingVertical: 8 } : null,
        {
          backgroundColor: selected ? palette.ink : palette.surface,
          borderColor: selected ? palette.ink : palette.line,
        },
      ]}
    >
      <AppText
        variant="small"
        color={selected ? palette.bg : palette.ink}
        style={[{ fontSize: 14 }, block ? { textAlign: 'center' } : null]}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

export function SearchField({
  value,
  onChangeText,
  placeholder,
  testID,
}: {
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  testID?: string;
}) {
  const { palette } = useTheme();
  const fonts = useFontsReady();
  return (
    <View style={[styles.search, { backgroundColor: palette.surface, borderColor: palette.line }]}>
      <Ionicons name="search" size={18} color={palette.muted} />
      <TextInput
        testID={testID}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={palette.muted}
        style={[styles.searchInput, { color: palette.ink, fontFamily: fonts.body }]}
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="search"
        clearButtonMode="never"
        accessibilityLabel={placeholder}
      />
      {value ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Clear search" hitSlop={10} onPress={() => onChangeText('')}>
          <Ionicons name="close-circle" size={18} color={palette.muted} />
        </Pressable>
      ) : null}
    </View>
  );
}

export function Field({
  label,
  value,
  onChangeText,
  placeholder,
  secure,
  keyboard,
  multiline,
  testID,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  secure?: boolean;
  keyboard?: 'email-address' | 'default' | 'number-pad';
  multiline?: boolean;
  testID?: string;
}) {
  const fonts = useFontsReady();
  const { palette } = useTheme();
  return (
    <View style={{ gap: 6 }}>
      <AppText variant="label">{label}</AppText>
      <TextInput
        testID={testID}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={palette.muted}
        secureTextEntry={secure}
        multiline={multiline}
        autoCapitalize={keyboard === 'email-address' || keyboard === 'number-pad' || secure ? 'none' : 'words'}
        keyboardType={keyboard ?? 'default'}
        style={[
          styles.input,
          {
            fontFamily: fonts.body,
            color: palette.ink,
            backgroundColor: palette.surface,
            borderColor: palette.line,
            minHeight: multiline ? 96 : 48,
            textAlignVertical: multiline ? 'top' : 'center',
          },
        ]}
        accessibilityLabel={label}
      />
    </View>
  );
}

export function Banner({ text, tone = 'sage' }: { text: string; tone?: 'sage' | 'gold' | 'danger' }) {
  const { palette } = useTheme();
  const background = tone === 'gold' ? palette.goldSoft : tone === 'danger' ? palette.dangerSoft : palette.sageSoft;
  return (
    <View style={[styles.banner, { backgroundColor: background }]}>
      <AppText variant="small" color={palette.ink}>
        {text}
      </AppText>
    </View>
  );
}

export function EmptyState({ title, body, actionLabel, onAction }: { title: string; body: string; actionLabel?: string; onAction?: () => void }) {
  return (
    <Card>
      <AppText variant="heading">{title}</AppText>
      <AppText variant="small" style={{ marginTop: 6 }}>
        {body}
      </AppText>
      {actionLabel && onAction ? (
        <View style={{ marginTop: 14 }}>
          <Button label={actionLabel} tone="secondary" onPress={onAction} />
        </View>
      ) : null}
    </Card>
  );
}

export function PremiumPanel() {
  const { palette } = useTheme();
  return (
    <Card style={{ backgroundColor: palette.goldSoft, borderColor: palette.goldSoft }}>
      <AppText variant="label">Premium family library</AppText>
      <AppText variant="heading" style={{ marginTop: 4 }}>
        This piece is part of the full library
      </AppText>
      <AppText variant="small" color={palette.ink} style={{ marginTop: 6 }}>
        One subscription covers every child on the account. Privacy, account deletion, and parental controls stay free.
      </AppText>
      <View style={{ marginTop: 12 }}>
        <Button label="See free and Premium" onPress={() => router.push('/paywall')} />
      </View>
    </Card>
  );
}

export function Sources({
  scriptureRefs,
  cccRefs,
  sources,
  status,
  showReview,
}: {
  scriptureRefs?: string[];
  cccRefs?: string[];
  sources?: string[];
  status?: string;
  showReview?: boolean;
}) {
  return (
    <View style={{ gap: 6, marginTop: 8 }}>
      {showReview && status ? <AppText variant="label">{reviewLabel(status)}</AppText> : null}
      {scriptureRefs?.length ? <AppText variant="small">Scripture cited: {scriptureRefs.join(' · ')}</AppText> : null}
      {cccRefs?.length ? <AppText variant="small">Catechism cited: {cccRefs.join(' · ')}</AppText> : null}
      {sources?.length ? <AppText variant="small">Sources in this entry: {sources.join('; ')}</AppText> : null}
    </View>
  );
}

export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.section}>
      <AppText variant="heading" style={{ fontSize: 21, lineHeight: 27 }}>{title}</AppText>
      {action && onAction ? (
        <Pressable accessibilityRole="button" onPress={onAction} hitSlop={8}>
          <AppText variant="small" color={colors.gold}>
            {action}
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

export function Logo({ size = 72 }: { size?: number }) {
  const cross = Math.round(size * 0.1);
  return (
    <View
      accessibilityLabel="Catholic Family"
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: colors.ink,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 3,
        borderColor: colors.goldSoft,
      }}
    >
      <View
        style={{
          position: 'absolute',
          width: cross,
          height: size * 0.52,
          borderRadius: cross,
          backgroundColor: colors.goldSoft,
        }}
      />
      <View
        style={{
          position: 'absolute',
          width: size * 0.36,
          height: cross,
          borderRadius: cross,
          backgroundColor: colors.goldSoft,
          top: size * 0.28,
        }}
      />
    </View>
  );
}

export function FavouriteButton({ saved, onPress }: { saved: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={saved ? 'Remove from favourites' : 'Save to favourites'} onPress={onPress} style={styles.iconBtn}>
      <Ionicons name={saved ? 'heart' : 'heart-outline'} size={22} color={saved ? colors.gold : colors.ink} />
    </Pressable>
  );
}

export function LockDot() {
  return <Ionicons name="lock-closed" size={14} color={colors.gold} />;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  scroll: { flexGrow: 1 },
  column: { width: '100%', maxWidth: 760, alignSelf: 'center', paddingHorizontal: space.lg, paddingTop: 8, gap: 16 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  back: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.line,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: 18,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.line,
    gap: 6,
    ...elevation.card,
  },
  button: {
    minHeight: 50,
    borderRadius: radius.pill,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    borderWidth: 1,
  },
  chip: {
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipOn: { backgroundColor: colors.ink, borderColor: colors.ink },
  search: {
    minHeight: 48,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 16, color: colors.ink, paddingVertical: 10 },
  input: {
    minHeight: 48,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    paddingHorizontal: 14,
    fontSize: 16,
    color: colors.ink,
  },
  banner: { borderRadius: radius.sm, padding: 12 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, minHeight: 30, borderRadius: 999, borderWidth: 1, alignSelf: 'flex-start' },
  section: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 6 },
  iconBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
