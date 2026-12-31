import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { T } from '../components/ui';
import { Art, Icon, Picture } from '../components/images';
import { useLayout } from '../components/layout';
import { useStore } from '../store/Store';
import { isFinished } from '../logic/orders';
import { color, radius, shadow } from '../theme';

export default function RolesScreen() {
  const nav = useNavigation();
  const { insets, sideBySide, short, left, right } = useLayout();
  const { state } = useStore();
  const waiting = state.orders.filter(o => o.status === 'received').length;
  const live = state.orders.filter(o => !isFinished(o)).length;
  const roles: { name: string; hint: string; art: Art; go: () => void }[] = [
    { name: 'Customer', hint: 'Order, pay and track', art: 'doner', go: () => nav.navigate('Customer') },
    { name: 'Kitchen', hint: `${waiting} new ${waiting === 1 ? 'order' : 'orders'} waiting`, art: 'chef', go: () => nav.navigate('Kitchen') },
    { name: 'Owner', hint: `${live} live ${live === 1 ? 'order' : 'orders'}`, art: 'scooter', go: () => nav.navigate('Owner') },
  ];
  return (
    <View style={s.page}>
    <ScrollView contentContainerStyle={[s.scroll, sideBySide && s.row]}>
      <View style={[s.hero, sideBySide ? s.heroSide : s.heroTop, { paddingTop: insets.top + 24, paddingLeft: insets.left }]}>
        <Picture art="skewer" size={short ? 130 : 200} />
        <T kind="title" tone={color.white} style={s.brand}>Bombay{'\n'}Kebab House</T>
      </View>
      <View style={[s.roles, sideBySide && s.rolesSide, { paddingLeft: sideBySide ? 24 : left + 4, paddingRight: right + 4, paddingBottom: insets.bottom + 24 }]}>
        <T tone={color.inkSoft} style={s.center}>Demo. Order as the customer, then switch to see it arrive.</T>
        {roles.map(r => (
          <Pressable key={r.name} accessibilityRole="button" onPress={r.go} style={({ pressed }) => [s.role, pressed && s.pressed]}>
            <View style={s.circle}><Picture art={r.art} size={48} /></View>
            <View style={s.flex}>
              <T kind="heading">{r.name}</T>
              <T tone={color.inkSoft}>{r.hint}</T>
            </View>
            <Icon name="forward" size={22} tint={color.accent} />
          </Pressable>
        ))}
      </View>
    </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  center: { textAlign: 'center' },
  page: { flex: 1, backgroundColor: color.page },
  hero: { alignItems: 'center', gap: 12, paddingBottom: 32, backgroundColor: color.brand },
  heroTop: { borderBottomLeftRadius: 40, borderBottomRightRadius: 40 },
  heroSide: { flex: 1, justifyContent: 'center' },
  row: { flexDirection: 'row' },
  scroll: { flexGrow: 1 },
  brand: { fontSize: 40, lineHeight: 44, letterSpacing: -1.2, textAlign: 'center' },
  rolesSide: { flex: 1.2, alignSelf: 'stretch', maxWidth: undefined, justifyContent: 'center' },
  roles: { paddingTop: 20, gap: 14, width: '100%', maxWidth: 560, alignSelf: 'center' },
  role: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: radius.l, backgroundColor: color.card, boxShadow: shadow.card },
  circle: { width: 64, height: 64, borderRadius: 32, backgroundColor: color.brandSoft, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.8 },
});
