import React, { ComponentRef, ReactNode, useContext, useRef } from 'react';
import { BottomTabBarHeightContext } from '@react-navigation/bottom-tabs';
import {
  Pressable, ScrollView, StyleProp, StyleSheet, Text, TextInput, TextInputProps, View, ViewStyle,
} from 'react-native';
import { color, radius, shadow, TAB_BAR } from '../theme';
import { Icon } from './images';
import { MAX_WIDTH, useKeyboardOverlap, useLayout } from './layout';

/** Respects larger text settings, up to a size the layouts can hold. */
const MAX_FONT = 1.5;

type Tone = 'plain' | 'brand' | 'chilli' | 'leaf' | 'blue' | 'ink';

const TONES: Record<Tone, { bg: string; fg: string }> = {
  plain: { bg: color.page, fg: color.inkSoft },
  brand: { bg: color.brandSoft, fg: color.ink },
  chilli: { bg: color.chilliSoft, fg: color.chilli },
  leaf: { bg: color.leafSoft, fg: color.leaf },
  blue: { bg: color.blueSoft, fg: color.blue },
  ink: { bg: color.ink, fg: color.white },
};

export const T = ({
  children, kind = 'body', tone, style, lines,
}: {
  children: ReactNode;
  kind?: 'title' | 'heading' | 'strong' | 'body' | 'small';
  tone?: string;
  style?: StyleProp<any>;
  lines?: number;
}) => (
  <Text
    maxFontSizeMultiplier={MAX_FONT}
    numberOfLines={lines}
    accessibilityRole={kind === 'title' || kind === 'heading' ? 'header' : undefined}
    style={[text[kind], tone ? { color: tone } : null, style]}>
    {children}
  </Text>
);

export const Button = ({
  label, onPress, kind = 'primary', disabled, small, style,
}: {
  label: string;
  onPress: () => void;
  kind?: 'primary' | 'dark' | 'outline' | 'danger';
  disabled?: boolean;
  small?: boolean;
  style?: StyleProp<ViewStyle>;
}) => {
  const bg = { primary: color.brand, dark: color.ink, outline: color.card, danger: color.card }[kind];
  const fg = { primary: color.white, dark: color.white, outline: color.ink, danger: color.chilli }[kind];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        s.button,
        small && s.buttonSmall,
        { backgroundColor: bg },
        (kind === 'outline' || kind === 'danger') && s.outlined,
        disabled && s.disabled,
        pressed && s.pressed,
        style,
      ]}>
      <Text maxFontSizeMultiplier={MAX_FONT} style={[s.buttonText, { color: fg }]}>{label}</Text>
    </Pressable>
  );
};

export const Card = ({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) => (
  <View style={[s.card, style]}>{children}</View>
);

export const Row = ({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) => (
  <View style={[s.row, style]}>{children}</View>
);

export const Badge = ({ label, tone = 'plain' }: { label: string; tone?: Tone }) => (
  <View style={[s.badge, { backgroundColor: TONES[tone].bg }]}>
    <Text maxFontSizeMultiplier={MAX_FONT} style={[s.badgeText, { color: TONES[tone].fg }]}>{label}</Text>
  </View>
);

export const Chip = ({
  label, selected, onPress, disabled,
}: { label: string; selected?: boolean; onPress: () => void; disabled?: boolean }) => (
  <Pressable
    accessibilityRole="button"
    accessibilityState={{ selected: !!selected, disabled: !!disabled }}
    disabled={disabled}
    onPress={onPress}
    style={[s.chip, selected && s.chipOn, disabled && s.disabled]}>
    <Text maxFontSizeMultiplier={MAX_FONT} style={[s.chipText, selected && s.chipTextOn]}>{label}</Text>
  </Pressable>
);

export const ChipScroll = ({ children }: { children: ReactNode }) => (
  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.noGrow} contentContainerStyle={s.chips}>
    {children}
  </ScrollView>
);

export const Wrap = ({ children }: { children: ReactNode }) => <View style={s.wrap}>{children}</View>;

export const Field = ({ label, error, style, ...input }: TextInputProps & { label: string; error?: string | null }) => (
  <View style={s.field}>
    <T kind="small">{label}</T>
    <TextInput
      accessibilityLabel={label}
      placeholderTextColor="#767B87"
      style={[s.input, !!error && s.inputError, input.multiline && s.multiline, style]}
      {...input}
    />
    {error ? <T kind="small" tone={color.chilli}>{error}</T> : null}
  </View>
);

export const Stepper = ({
  value, onChange, min = 1, by = 1, label,
}: { value: number; onChange: (n: number) => void; min?: number; by?: number; label: string }) => (
  <Row style={s.stepper}>
    <Pressable accessibilityRole="button" accessibilityLabel={`Decrease ${label}`} disabled={value <= min} onPress={() => onChange(value - by)} style={[s.step, value <= min && s.disabled]}>
      <Text style={s.stepText}>−</Text>
    </Pressable>
    <T kind="strong" style={s.stepValue}>{value}</T>
    <Pressable accessibilityRole="button" accessibilityLabel={`Increase ${label}`} onPress={() => onChange(value + by)} style={s.step}>
      <Text style={s.stepText}>+</Text>
    </Pressable>
  </Row>
);

/** Label on the left, value on the right. */
export const Line = ({ label, value, strong, tone }: { label: string; value: string; strong?: boolean; tone?: string }) => (
  <Row style={s.between}>
    <T kind={strong ? 'strong' : 'body'} tone={tone} style={s.flex}>{label}</T>
    <T kind={strong ? 'strong' : 'body'} tone={tone}>{value}</T>
  </Row>
);

export const Screen = ({
  children, footer, wide, padSides = true,
}: {
  children: ReactNode;
  footer?: ReactNode;
  /** Lets lists spread out on tablets. */
  wide?: boolean;
  /** Turn off inside a parent that already avoids the notch. */
  padSides?: boolean;
}) => {
  const { insets, short, left, right } = useLayout();
  const root = useRef<ComponentRef<typeof View>>(null);
  const keyboard = useKeyboardOverlap(root);
  // Leave room for the floating tab bar on screens that show it.
  const inTabs = useContext(BottomTabBarHeightContext) !== undefined;
  const below = keyboard ? 12 : insets.bottom + (inTabs ? TAB_BAR.height + TAB_BAR.gap * 2 : 12);
  const sides = padSides ? { paddingLeft: left, paddingRight: right } : s.sides;
  const extra = padSides ? left + right : 32;
  const pinned = !!footer && !short;
  return (
    <View ref={root} collapsable={false} style={[s.screen, { paddingBottom: keyboard }]}>
      <ScrollView
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          s.content,
          sides,
          { maxWidth: (wide ? MAX_WIDTH.list : MAX_WIDTH.form) + extra, paddingBottom: pinned ? 24 : below + 16 },
        ]}>
        {children}
        {footer && short ? <View style={s.footerBody}>{footer}</View> : null}
      </ScrollView>
      {pinned ? (
        <View style={[s.footer, sides, { paddingBottom: below }]}>
          <View style={s.footerBody}>{footer}</View>
        </View>
      ) : null}
    </View>
  );
};

export const Empty = ({ title, hint }: { title: string; hint: string }) => (
  <View style={s.empty}>
    <T kind="heading">{title}</T>
    <T tone={color.inkSoft} style={s.center}>{hint}</T>
  </View>
);

const text = StyleSheet.create({
  title: { fontSize: 27, lineHeight: 33, fontWeight: '800', color: color.ink, letterSpacing: -0.6 },
  heading: { fontSize: 19, lineHeight: 25, fontWeight: '700', color: color.ink, letterSpacing: -0.2 },
  strong: { fontSize: 16, lineHeight: 22, fontWeight: '600', color: color.ink },
  body: { fontSize: 16, lineHeight: 22, color: color.ink },
  small: { fontSize: 13, lineHeight: 18, color: color.inkSoft },
});

const s = StyleSheet.create({
  flex: { flex: 1 },
  noGrow: { flexGrow: 0 },
  center: { textAlign: 'center' },
  screen: { flex: 1, backgroundColor: color.page },
  content: { paddingTop: 16, gap: 12, width: '100%', alignSelf: 'center' },
  sides: { paddingHorizontal: 16 },
  footerBody: { gap: 8, width: '100%', maxWidth: MAX_WIDTH.form, alignSelf: 'center' },
  footer: { backgroundColor: color.card, borderTopLeftRadius: radius.l, borderTopRightRadius: radius.l, boxShadow: '0 -4px 20px rgba(30, 35, 48, 0.08)', paddingTop: 14 },
  button: { minHeight: 52, paddingHorizontal: 20, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  buttonSmall: { minHeight: 44, paddingHorizontal: 14 },
  buttonText: { fontSize: 16, fontWeight: '700', textAlign: 'center' },
  outlined: { borderWidth: 1, borderColor: color.line },
  disabled: { opacity: 0.4 },
  pressed: { opacity: 0.75 },
  card: { flexGrow: 1, backgroundColor: color.card, borderRadius: radius.l, padding: 16, gap: 10, boxShadow: shadow.card },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  between: { justifyContent: 'space-between' },
  badge: { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start' },
  badgeText: { fontSize: 13, fontWeight: '700' },
  chip: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 22, backgroundColor: color.card, borderWidth: 1, borderColor: color.line },
  chipOn: { backgroundColor: color.ink, borderColor: color.ink },
  chipText: { fontSize: 15, fontWeight: '600', color: color.ink },
  chipTextOn: { color: color.white },
  chips: { gap: 8 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  field: { gap: 4 },
  input: { minHeight: 48, borderWidth: 1, borderColor: '#B9BECC', borderRadius: radius.m, paddingHorizontal: 14, fontSize: 16, color: color.ink, backgroundColor: color.card },
  inputError: { borderColor: color.chilli },
  multiline: { minHeight: 80, paddingTop: 12, textAlignVertical: 'top' },
  stepper: { gap: 4 },
  step: { width: 44, height: 44, borderRadius: 22, backgroundColor: color.page, alignItems: 'center', justifyContent: 'center' },
  stepText: { fontSize: 22, fontWeight: '700', color: color.ink },
  stepValue: { minWidth: 32, textAlign: 'center' },
  iconButton: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  empty: { alignItems: 'center', gap: 6, paddingVertical: 48, paddingHorizontal: 24 },
});

/** Round tappable icon, such as "add to basket" or "favourite". */
export const IconButton = ({
  name, label, onPress, tint = color.white, bg = color.brand, style,
}: {
  name: React.ComponentProps<typeof Icon>['name'];
  label: string;
  onPress: () => void;
  tint?: string;
  bg?: string;
  style?: StyleProp<ViewStyle>;
}) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={label}
    hitSlop={6}
    onPress={onPress}
    style={({ pressed }) => [s.iconButton, { backgroundColor: bg }, pressed && s.pressed, style]}>
    <Icon name={name} size={22} tint={tint} />
  </Pressable>
);
