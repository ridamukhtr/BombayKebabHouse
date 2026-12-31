import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Badge, Row, Screen, T } from '../../components/ui';
import { ProductCard, ProductRow } from '../../components/food';
import { Grid } from '../../components/layout';
import { Icon, Picture } from '../../components/images';
import { useNow, useStore } from '../../store/Store';
import { isOpen } from '../../logic/schedule';
import { isFinished } from '../../logic/orders';
import { buildReport } from '../../logic/reports';
import { voucherProblem } from '../../logic/pricing';
import { addDays, money, STATUS_LABEL } from '../../logic/format';
import { color, radius, shadow } from '../../theme';

export default function MenuScreen() {
  const nav = useNavigation();
  const { state, dispatch } = useStore();
  const now = useNow();
  const { settings, orderType } = state;
  const visible = state.products.filter(p => !p.hidden);
  const live = [...state.orders].reverse().find(o => o.mine && !isFinished(o));
  const offer = state.vouchers.find(v => v.kind !== 'freeDelivery' && !voucherProblem(v, v.minSpend, now));
  const popular = buildReport(state.orders, addDays(now, -30), now).popular
    .flatMap(x => visible.find(p => p.name === x.name && !p.soldOut) ?? []);
  const sections = state.categories
    .map(c => ({ c, items: visible.filter(p => p.categoryId === c.id) }))
    .filter(x => x.items.length);

  return (
    <Screen wide>
      {!isOpen(settings, now) ? (
        <Badge tone="chilli" label={settings.paused ? 'Orders are paused' : settings.scheduling ? 'Closed now. You can order for later' : 'Closed now'} />
      ) : null}
      <View style={s.toggle}>
        {(['delivery', 'collection'] as const).map(t => (
          <Pressable key={t} accessibilityRole="button" accessibilityState={{ selected: orderType === t }}
            onPress={() => dispatch({ type: 'orderType', value: t })} style={[s.half, orderType === t && s.halfOn]}>
            <T kind="strong" tone={orderType === t ? color.brand : color.inkSoft}>{t === 'delivery' ? 'Delivery' : 'Collection'}</T>
          </Pressable>
        ))}
      </View>

      {live ? (
        <Pressable accessibilityRole="button" onPress={() => nav.navigate('Track', { orderId: live.id })} style={s.live}>
          <Picture art={live.driverId ? 'scooter' : 'chef'} size={52} />
          <View style={s.flex}>
            <T kind="strong">Order #{live.number}: {STATUS_LABEL[live.status].toLowerCase()}</T>
            <T kind="small">Tap to track it</T>
          </View>
          <Icon name="forward" size={20} />
        </Pressable>
      ) : null}

      {offer ? (
        <View style={s.banner}>
          <View style={s.bannerText}>
            <T kind="title" tone={color.white}>{offer.kind === 'percent' ? `${offer.value}% off` : `${money(offer.value)} off`}</T>
            <T tone={color.white}>when you spend {money(offer.minSpend)}</T>
            <View style={s.code}><T kind="strong" tone={color.brand}>{offer.code}</T></View>
          </View>
          <View style={s.bannerArt}><Picture art="skewer" size={176} /></View>
        </View>
      ) : null}

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.bleed} contentContainerStyle={s.strip}>
        {sections.map(({ c, items }) => (
          <Pressable key={c.id} accessibilityRole="button" onPress={() => nav.navigate('Customer', { screen: 'Search', params: { categoryId: c.id } })}
            style={({ pressed }) => [s.category, pressed && s.pressed]}>
            <View style={s.circle}><Picture art={items[0].art} size={44} /></View>
            <T kind="small" tone={color.ink} lines={1}>{c.name}</T>
          </Pressable>
        ))}
      </ScrollView>

      {popular.length ? (
        <>
          <T kind="heading">Popular right now</T>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.bleed} contentContainerStyle={s.strip}>
            {popular.map(p => <ProductCard key={p.id} product={p} />)}
          </ScrollView>
        </>
      ) : null}

      {sections.map(({ c, items }) => (
        <View key={c.id} style={s.section}>
          <Row style={s.between}>
            <T kind="heading">{c.name}</T>
            <T kind="small">{items.length} {items.length === 1 ? 'item' : 'items'}</T>
          </Row>
          <Grid>{items.map(p => <ProductRow key={p.id} product={p} />)}</Grid>
        </View>
      ))}
    </Screen>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  between: { justifyContent: 'space-between' },
  toggle: { flexDirection: 'row', backgroundColor: '#ECECF4', borderRadius: 26, padding: 4 },
  half: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 22 },
  halfOn: { backgroundColor: color.card, boxShadow: shadow.card },
  live: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: radius.l, backgroundColor: color.leafSoft },
  banner: { flexDirection: 'row', borderRadius: radius.l, backgroundColor: color.brand, overflow: 'hidden', minHeight: 156 },
  bannerText: { flex: 1, padding: 20, gap: 4, justifyContent: 'center' },
  bannerArt: { width: 150, justifyContent: 'center' },
  code: { alignSelf: 'flex-start', marginTop: 8, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 18, backgroundColor: color.white },
  bleed: { marginHorizontal: -16, flexGrow: 0 },
  strip: { paddingHorizontal: 16, paddingVertical: 8, gap: 12 },
  category: { width: 76, alignItems: 'center', gap: 6 },
  circle: { width: 68, height: 68, borderRadius: 34, backgroundColor: color.card, alignItems: 'center', justifyContent: 'center', boxShadow: shadow.card },
  section: { gap: 10, marginTop: 10 },
});
