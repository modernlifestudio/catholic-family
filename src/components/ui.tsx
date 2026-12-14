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
import { useFamily } from '../state/FamilyContext';
import { reviewLabel } from '../logic/text';
import { askParent } from '../logic/deviceActions';
import { ASK_GROWN_UP } from '../logic/moments';
import { useSpace } from '../logic/space';
import { useTheme } from '../theme/ThemeContext';
import { colors, fontScale, kidType, radius, space, touch, type } from '../theme/tokens';

export type FontSet = {
  display: string | undefined;
  /** Serif italic for saint quotations and prayer refrains. */
  italic: string | undefined;
  body: string | undefined;
  bodyItalic: string | undefined;
  medium: string | undefined;
  bold: string | undefined;
};

export const fallbackFonts: FontSet = {
  display: Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia' }),
  /* Editorial serif for screen titles, card headings and prayer titles. */
  italic: Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia' }),
  body: Platform.select({ android: 'sans-serif', default: undefined }),
  bodyItalic: Platform.select({ android: 'sans-serif', default: undefined }),
  medium: Platform.select({ android: 'sans-serif-medium', default: undefined }),
  bold: Platform.select({ android: 'sans-serif-medium', default: undefined }),
};

const FontContext = createContext<FontSet>(fallbackFonts);
export const FontProvider = FontContext.Provider;
export function useFontsReady(): FontSet {
  return useContext(FontContext);
}

type Variant = 'display' | 'title' | 'heading' | 'body' | 'small' | 'label' | 'caption';

/**
 * Real font files for weight and italics. A fontWeight or fontStyle passed in a style is mapped to
 * the matching loaded face, so nothing is ever drawn as faux bold or faux italic.
 */
function resolveFace(fonts: FontSet, base: string | undefined, weight: TextStyle['fontWeight'], italic: boolean): string | undefined {
  const heavy = weight === 'bold' || (typeof weight === 'string' && Number(weight) >= 600) || (typeof weight === 'number' && weight >= 600);
  if (base === fonts.display) return italic ? fonts.italic : fonts.display;
  if (italic) return fonts.bodyItalic;
  if (heavy) return weight === '600' || weight === 600 ? fonts.medium : fonts.bold;
  return base;
}

export function AppText({
  children,
  variant = 'body',
  color,
  style,
  numberOfLines,
  accessibilityRole,
}: {
  children: ReactNode;
  variant?: Variant;
  color?: string;
  style?: StyleProp<TextStyle>;
  numberOfLines?: number;
  accessibilityRole?: 'header' | 'text';
}) {
  const fonts = useFontsReady();
  const { palette, kid } = useTheme();
  const ramp = kid ? kidType : type;
  const variantStyle: TextStyle =
    variant === 'display'
      ? { fontFamily: fonts.display, ...ramp.display, letterSpacing: -0.4, color: palette.ink }
      : variant === 'title'
        ? { fontFamily: fonts.display, ...ramp.title, letterSpacing: -0.3, color: palette.ink }
        : variant === 'heading'
          ? { fontFamily: fonts.display, ...ramp.heading, letterSpacing: -0.1, color: palette.ink }
          : variant === 'small'
            ? { fontFamily: fonts.body, ...ramp.small, color: palette.muted }
            : variant === 'caption'
              ? { fontFamily: fonts.body, ...ramp.caption, color: palette.muted }
              : variant === 'label'
                ? { fontFamily: fonts.medium, ...ramp.label, letterSpacing: 1.1, textTransform: 'uppercase', color: palette.gold }
                : { fontFamily: fonts.body, ...ramp.body, color: palette.inkSoft };
  const flat = (StyleSheet.flatten([variantStyle, color ? { color } : null, style]) ?? {}) as TextStyle;
  const { fontWeight, fontStyle, ...rest } = flat;
  const face = resolveFace(fonts, rest.fontFamily, fontWeight, fontStyle === 'italic');
  const size = typeof rest.fontSize === 'number' ? Math.max(12, rest.fontSize) : rest.fontSize;
  const finalStyle: TextStyle = face === undefined ? { ...rest, fontWeight, fontStyle, fontSize: size } : { ...rest, fontFamily: face, fontSize: size };
  const control = variant === 'label' || variant === 'title' || variant === 'display';
  return (
    <Text
      numberOfLines={numberOfLines}
      accessibilityRole={accessibilityRole ?? (variant === 'title' || variant === 'display' ? 'header' : undefined)}
      maxFontSizeMultiplier={control ? fontScale.control : fontScale.body}
      style={finalStyle}
    >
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
  backLabel,
}: {
  children: ReactNode;
  /** Build 20: a word beside the back arrow, for example "Switch child". */
  backLabel?: string;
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
    <View style={[styles.column, { maxWidth: columnMax, paddingBottom: scroll ? (footer ? 12 : insets.bottom + 24) : 0 }, scroll ? null : { flex: 1 }]}>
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
              accessibilityHint={backLabel}
              testID="screen-back"
              style={[styles.back, backLabel ? { width: 'auto', minWidth: 48, flexShrink: 0, paddingLeft: 10, paddingRight: 16, flexDirection: 'row', alignItems: 'center', gap: 4 } : null, { backgroundColor: palette.surface, borderColor: palette.line }]}
            >
              <Ionicons name="chevron-back" size={22} color={palette.ink} />
              {backLabel ? <AppText numberOfLines={1} style={{ fontWeight: '600' }}>{backLabel}</AppText> : null}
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
      {footer ? (
        <View style={{ paddingBottom: Math.max(insets.bottom, 10), paddingTop: 10, paddingHorizontal: space.lg, borderTopWidth: 1, borderTopColor: palette.line, backgroundColor: palette.bg }}>
          <View style={{ width: '100%', maxWidth: columnMax, alignSelf: 'center' }}>{footer}</View>
        </View>
      ) : null}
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

export function Card({ children, style, onPress, accessibilityLabel }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; accessibilityLabel?: string }) {
  const { palette } = useTheme();
  const surface = { backgroundColor: palette.surface, borderColor: palette.line };
  if (onPress) {
    return (
      <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel} onPress={onPress} style={({ pressed }) => [styles.card, surface, style, pressed && { opacity: 0.9, backgroundColor: palette.surfaceAlt }]}>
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
  const { palette: theme, kid } = useTheme();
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
        { minHeight: kid ? touch.kid : 50, backgroundColor: palette.bg, borderColor: palette.border, opacity: disabled ? 0.45 : pressed ? 0.88 : 1 },
      ]}
    >
      {icon ? <Ionicons name={icon} size={kid ? 22 : 18} color={palette.fg} /> : null}
      <AppText color={palette.fg} style={{ fontSize: kid ? 18 : 16, lineHeight: kid ? 24 : 21, fontWeight: '600', letterSpacing: 0.2, textAlign: 'center', flexShrink: 1 }}>
        {label}
      </AppText>
    </Pressable>
  );
}

/** A small rounded pill, e.g. the liturgical season with its colour dot. Tappable pills are 44pt tall. */
export function Pill({ label, dot, onPress }: { label: string; dot?: string; onPress?: () => void }) {
  const { palette } = useTheme();
  const body = (
    <View style={[styles.pill, { backgroundColor: palette.surface, borderColor: palette.line, minHeight: onPress ? touch.min : 32 }]}>
      {dot ? <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: dot, borderWidth: 1, borderColor: palette.line }} /> : null}
      <AppText variant="caption" color={palette.ink} style={{ fontWeight: '600' }}>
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

/** Small read-only word chips, e.g. "Listen for" words. Theme colours keep 4.5:1 in light and dark. */
export function WordChip({ label, large }: { label: string; large?: boolean }) {
  const { palette } = useTheme();
  return (
    <View style={{ paddingHorizontal: 12, paddingVertical: large ? 8 : 5, borderRadius: radius.pill, backgroundColor: palette.chipBg }}>
      <AppText variant={large ? 'heading' : 'small'} color={palette.chipInk}>
        {label}
      </AppText>
    </View>
  );
}

/** A calm segmented control (each segment 44pt+). */
export function Segmented<T extends string>({ options, value, onChange }: { options: { id: T; label: string }[]; value: T; onChange: (id: T) => void }) {
  const { palette, kid } = useTheme();
  return (
    <View accessibilityRole="tablist" style={{ flexDirection: 'row', backgroundColor: palette.surfaceAlt, borderRadius: radius.pill, padding: 4, gap: 4 }}>
      {options.map((option) => {
        const on = option.id === value;
        return (
          <Pressable
            key={option.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={option.label}
            onPress={() => onChange(option.id)}
            style={{ flex: 1, minHeight: kid ? touch.kid - 8 : touch.min - 4, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? palette.surface : 'transparent', borderWidth: on ? 1 : 0, borderColor: palette.line, paddingHorizontal: 6 }}
          >
            <AppText variant="small" color={on ? palette.ink : palette.muted} style={{ fontWeight: on ? '600' : '400', textAlign: 'center' }} numberOfLines={1}>
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

/** A full-width checkbox row (44pt+), for lists like the examination of conscience. */
export function CheckRow({ label, checked, onToggle, testID }: { label: string; checked: boolean; onToggle: () => void; testID?: string }) {
  const { palette, kid } = useTheme();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={label}
      onPress={onToggle}
      style={({ pressed }) => ({ minHeight: kid ? touch.kid : touch.min + 4, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, opacity: pressed ? 0.85 : 1 })}
    >
      <Ionicons name={checked ? 'checkbox' : 'square-outline'} size={26} color={checked ? palette.success : palette.muted} />
      <AppText style={{ flex: 1 }} color={palette.ink}>
        {label}
      </AppText>
    </Pressable>
  );
}

/** An inline text link with a full 44pt touch area. */
export function TextLink({ label, onPress, accessibilityRole = 'link' }: { label: string; onPress: () => void; accessibilityRole?: 'link' | 'button' }) {
  const { palette } = useTheme();
  return (
    <Pressable accessibilityRole={accessibilityRole} accessibilityLabel={label} onPress={onPress} style={{ minHeight: touch.min, minWidth: touch.min, justifyContent: 'center', paddingHorizontal: 4 }}>
      <AppText variant="small" color={palette.ink} style={{ textDecorationLine: 'underline' }}>
        {label}
      </AppText>
    </Pressable>
  );
}

/** A grouped iOS-style list row with a chevron (44pt+). */
export function ListRow({ title, body, onPress, icon, testID, locked }: { title: string; body?: string; onPress: () => void; icon?: keyof typeof Ionicons.glyphMap; testID?: string; locked?: boolean }) {
  const { palette } = useTheme();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={body ? title + '. ' + body : title}
      onPress={onPress}
      style={({ pressed }) => ({ minHeight: body ? 60 : touch.min + 8, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, paddingHorizontal: 14, backgroundColor: pressed ? palette.surfaceAlt : palette.surface })}
    >
      {icon ? <Ionicons name={icon} size={20} color={palette.gold} /> : null}
      <View style={{ flex: 1, gap: 2 }}>
        <AppText color={palette.ink} style={{ fontWeight: '600' }}>{title}</AppText>
        {body ? <AppText variant="small">{body}</AppText> : null}
      </View>
      {locked ? <LockDot /> : null}
      <Ionicons name="chevron-forward" size={18} color={palette.muted} />
    </Pressable>
  );
}

/** A group of ListRows inside one hairline card. */
export function ListGroup({ title, children }: { title?: string; children: ReactNode }) {
  const { palette } = useTheme();
  const items = (Array.isArray(children) ? children.flat() : [children]).filter(Boolean);
  return (
    <View style={{ gap: 8 }}>
      {title ? <AppText variant="label">{title}</AppText> : null}
      <View style={{ borderRadius: radius.md, borderWidth: 1, borderColor: palette.line, overflow: 'hidden', backgroundColor: palette.surface }}>
        {items.map((child, index) => (
          <View key={index} style={index > 0 ? { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: palette.line } : undefined}>
            {child}
          </View>
        ))}
      </View>
    </View>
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
  const { palette, kid } = useTheme();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: !!selected }}
      onPress={onPress}
      style={[
        styles.chip,
        { minHeight: kid ? touch.kid : touch.min },
        block ? { alignSelf: 'stretch', width: '100%', minHeight: kid ? touch.kid : 48, paddingVertical: 8 } : null,
        {
          backgroundColor: selected ? palette.selectedBg : palette.surface,
          borderColor: selected ? palette.selectedBg : palette.line,
        },
      ]}
    >
      <AppText
        variant="small"
        color={selected ? palette.selectedInk : palette.ink}
        style={[{ fontWeight: selected ? '600' : '400' }, block ? { textAlign: 'center' } : null]}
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
        maxFontSizeMultiplier={fontScale.control}
        accessibilityLabel={placeholder}
      />
      {value ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Clear search" style={{ minWidth: touch.min, minHeight: touch.min, alignItems: 'center', justifyContent: 'center' }} onPress={() => onChangeText('')}>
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
        maxFontSizeMultiplier={fontScale.control}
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

export const PREMIUM_PANEL_LINES = ['Every Sunday’s Mass and every day of the Church year', 'All 156 stories and 436 saints for your child’s age', 'Every game, quiz and colouring page'];

/**
 * Build 19: a warm, clear preview of what Premium opens, one tap from the Premium page.
 * Build 22: on a child's screens it never sells. It says "Ask a grown-up", with a parent-checked link.
 */
export function PremiumPanel({ what = 'This' }: { what?: string }) {
  const { palette } = useTheme();
  const { recordLockedTap } = useFamily();
  const space = useSpace();
  useEffect(() => {
    recordLockedTap();
    // Count each locked screen once per visit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (space === 'kids') {
    return (
      <View testID="kid-ask-panel"><Card style={{ backgroundColor: palette.goldSoft, borderColor: palette.goldSoft }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Ionicons name="people" size={16} color={palette.gold} />
          <AppText variant="label">{ASK_GROWN_UP.label}</AppText>
        </View>
        <AppText variant="heading" style={{ marginTop: 4 }}>{ASK_GROWN_UP.heading(what)}</AppText>
        <AppText variant="small" color={palette.ink} style={{ marginTop: 6 }}>{ASK_GROWN_UP.body}</AppText>
        <AppText variant="small" style={{ marginTop: 6 }}>{ASK_GROWN_UP.free}</AppText>
        <View style={{ marginTop: 12, alignItems: 'center' }}>
          <View testID="kid-ask-grown-ups"><TextLink label={ASK_GROWN_UP.parentLink} onPress={() => void askParent().then((ok) => { if (ok) router.push('/paywall'); })} /></View>
        </View>
      </Card></View>
    );
  }
  return (
    <Card style={{ backgroundColor: palette.goldSoft, borderColor: palette.goldSoft }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Ionicons name="lock-closed" size={16} color={palette.gold} />
        <AppText variant="label">Part of Premium</AppText>
      </View>
      <AppText variant="heading" style={{ marginTop: 4 }}>{what} opens with Premium</AppText>
      <View style={{ gap: 6, marginTop: 6 }}>
        {PREMIUM_PANEL_LINES.map((line) => (
          <AppText key={line} variant="small" color={palette.ink}>✓  {line}</AppText>
        ))}
      </View>
      <View style={{ marginTop: 12 }}>
        <Button testID="premium-panel-open" label="Try 7 days free" onPress={() => router.push('/paywall')} />
      </View>
      <AppText variant="small" style={{ marginTop: 6, textAlign: 'center' }}>Today’s prayer, saint, story and game stay free, with all 28 core prayers.</AppText>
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
  const { palette } = useTheme();
  return (
    <View style={styles.section}>
      <AppText variant="heading" accessibilityRole="header">{title}</AppText>
      {action && onAction ? (
        <Pressable accessibilityRole="button" accessibilityLabel={action} onPress={onAction} style={{ minHeight: touch.min, minWidth: touch.min, justifyContent: 'center', alignItems: 'flex-end' }}>
          <AppText variant="small" color={palette.gold} style={{ fontWeight: '600' }}>
            {action}
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

export function Logo({ size = 72 }: { size?: number }) {
  const { palette: colors } = useTheme();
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
  const { palette: colors } = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={saved ? 'Remove from favourites' : 'Save to favourites'} onPress={onPress} style={styles.iconBtn}>
      <Ionicons name={saved ? 'heart' : 'heart-outline'} size={22} color={saved ? colors.gold : colors.ink} />
    </Pressable>
  );
}

/** Build 19: a small, warm Premium pill instead of a bare padlock. */
export function LockDot() {
  const { palette } = useTheme();
  return (
    <View accessibilityLabel="Premium" style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, backgroundColor: palette.goldSoft }}>
      <Ionicons name="lock-closed" size={11} color={palette.gold} />
      <Text style={{ fontSize: 12, fontWeight: '600', color: palette.gold }} maxFontSizeMultiplier={1.2}>Premium</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  scroll: { flexGrow: 1 },
  column: { width: '100%', maxWidth: 760, alignSelf: 'center', paddingHorizontal: space.lg, paddingTop: 8, gap: 16 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  back: {
    width: 48,
    height: 48,
    borderRadius: 24,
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
    borderWidth: 1,
    borderColor: colors.line,
    gap: 6,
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
    minHeight: 44,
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
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, minHeight: 32, borderRadius: 999, borderWidth: 1, alignSelf: 'flex-start' },
  section: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 6 },
  iconBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
