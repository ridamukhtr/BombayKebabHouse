import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Product } from '../types';
import { money } from '../logic/format';
import { useStore } from '../store/Store';
import { color, radius, shadow } from '../theme';
import { Badge, IconButton, Row, T } from './ui';
import { Picture } from './images';

/** Adds simple items straight away; opens the item when a choice is required. */
const useQuickAdd = () => {
  const nav = useNavigation();
  const { state, dispatch } = useStore();
  return (p: Product) => {
    if (p.groups.some(g => g.min > 0)) {
      nav.navigate('Item', { productId: p.id });
      return;
    }
    const same = state.basket.find(
      l => l.productId === p.id && !l.note && Object.values(l.selections).every(x => !x.length),
    );
    dispatch(
      same
        ? { type: 'basket/qty', id: same.id, qty: same.qty + 1 }
        : { type: 'basket/save', line: { id: `l${Date.now()}`, productId: p.id, qty: 1, selections: {}, note: '' } },
    );
  };
};

const label = (p: Product) => `${p.name}, ${money(p.price)}${p.soldOut ? ', sold out' : ''}`;

export const ProductRow = ({ product: p }: { product: Product }) => {
  const nav = useNavigation();
  const add = useQuickAdd();
  return (
    <View style={[s.row, p.soldOut && s.sold]}>
      <Pressable accessibilityRole="button" accessibilityLabel={label(p)} disabled={p.soldOut}
        onPress={() => nav.navigate('Item', { productId: p.id })} style={({ pressed }) => [s.rowMain, pressed && s.pressed]}>
        <View style={s.thumb}><Picture art={p.art} size={72} /></View>
        <View style={s.flex}>
          <T kind="strong">{p.name}</T>
          <T kind="small" lines={2}>{p.description}</T>
          <Row style={s.meta}>
            <T kind="strong" tone={color.brand}>{money(p.price)}</T>
            {p.soldOut ? <Badge label="Sold out" tone="chilli" /> : <T kind="small">{p.dietary.join(', ')}</T>}
          </Row>
        </View>
      </Pressable>
      {!p.soldOut ? <IconButton name="add" label={`Quick add ${p.name}`} onPress={() => add(p)} /> : null}
    </View>
  );
};

export const ProductCard = ({ product: p }: { product: Product }) => {
  const nav = useNavigation();
  const add = useQuickAdd();
  return (
    <View style={[s.card, p.soldOut && s.sold]}>
      <Pressable accessibilityRole="button" accessibilityLabel={label(p)} disabled={p.soldOut}
        onPress={() => nav.navigate('Item', { productId: p.id })} style={({ pressed }) => pressed && s.pressed}>
        <View style={s.cardArt}><Picture art={p.art} size={104} /></View>
        <T kind="strong" lines={1} style={s.cardName}>{p.name}</T>
        <T kind="small" lines={1}>{p.soldOut ? 'Sold out' : p.dietary.join(', ') || ' '}</T>
        <T kind="strong" tone={color.brand} style={s.cardPrice}>{money(p.price)}</T>
      </Pressable>
      {!p.soldOut ? <IconButton name="add" label={`Quick add ${p.name}`} onPress={() => add(p)} style={s.cardAdd} /> : null}
    </View>
  );
};

const s = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  sold: { opacity: 0.55 },
  row: { flexGrow: 1, flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, backgroundColor: color.card, borderRadius: radius.l, boxShadow: shadow.card },
  rowMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 14 },
  thumb: { width: 88, height: 88, borderRadius: 18, backgroundColor: color.brandSoft, alignItems: 'center', justifyContent: 'center' },
  meta: { marginTop: 4 },
  card: { width: 168, padding: 12, backgroundColor: color.card, borderRadius: radius.l, boxShadow: shadow.card },
  cardArt: { height: 124, borderRadius: 18, backgroundColor: color.brandSoft, alignItems: 'center', justifyContent: 'center' },
  cardName: { marginTop: 10 },
  cardPrice: { marginTop: 8, lineHeight: 28 },
  cardAdd: { position: 'absolute', right: 10, bottom: 8 },
});
