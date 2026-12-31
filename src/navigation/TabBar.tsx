import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, IconName } from '../components/images';
import { useAndroidKeyboardOpen } from '../components/layout';
import { color, shadow, TAB_BAR } from '../theme';

/** Floating rounded bar: slate icons, with orange and a dot on the current tab. */
export const TabBar = ({
  state, navigation, icons, badges = {},
}: BottomTabBarProps & { icons: Record<string, IconName>; badges?: Record<string, number> }) => {
  const insets = useSafeAreaInsets();
  const typing = useAndroidKeyboardOpen();
  if (typing) {
    return null;
  }
  return (
    <View pointerEvents="box-none" style={[s.wrap, { bottom: insets.bottom + TAB_BAR.gap, left: 20 + insets.left, right: 20 + insets.right }]}>
      <View style={s.bar} accessibilityRole="tablist">
        {state.routes.map((route, i) => {
          const on = state.index === i;
          const badge = badges[route.name] ?? 0;
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityLabel={badge ? `${route.name}, ${badge}` : route.name}
              accessibilityState={{ selected: on }}
              style={({ pressed }) => [s.tab, pressed && s.pressed]}
              onPress={() => {
                const e = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                if (!on && !e.defaultPrevented) {
                  navigation.navigate(route.name);
                }
              }}>
              <Icon name={icons[route.name]} size={26} tint={on ? color.accent : color.icon} />
              <View style={[s.dot, on && s.dotOn]} />
              {badge ? <View style={s.badge}><Text allowFontScaling={false} style={s.badgeText}>{badge}</Text></View> : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

const s = StyleSheet.create({
  wrap: { position: 'absolute', alignItems: 'center' },
  bar: { flexDirection: 'row', width: '100%', maxWidth: 460, height: TAB_BAR.height, borderRadius: TAB_BAR.height / 2, paddingHorizontal: 8, backgroundColor: color.bar, boxShadow: shadow.bar },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4, paddingTop: 6 },
  pressed: { opacity: 0.6 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  dotOn: { backgroundColor: color.accent },
  badge: { position: 'absolute', top: 8, left: '50%', marginLeft: 5, minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 4, backgroundColor: color.brand, alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: color.white, fontSize: 11, lineHeight: 14, fontWeight: '800' },
});
