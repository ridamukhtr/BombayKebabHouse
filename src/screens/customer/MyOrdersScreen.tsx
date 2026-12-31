import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Button, Card, Empty, Row, Screen, T } from '../../components/ui';
import { StatusBadge } from '../../components/orderParts';
import { useStore } from '../../store/Store';
import { clock, money, shortDate } from '../../logic/format';
import { invalidGroups } from '../../logic/pricing';
import { Order, Selections } from '../../types';
import { color } from '../../theme';

export default function MyOrdersScreen() {
  const nav = useNavigation();
  const { state, dispatch } = useStore();
  const [message, setMessage] = useState<string | null>(null);
  const mine = state.orders.filter(o => o.mine).reverse();
  const notices = state.notices.filter(n => n.audience === 'customer').slice(0, 5);

  /** Uses today's menu: drops anything gone or changed, and charges current prices. */
  const reorder = (o: Order) => {
    const lines = o.lines.flatMap((l, i) => {
      const p = state.products.find(x => x.id === l.productId && !x.soldOut && !x.hidden);
      if (!p) { return []; }
      const selections: Selections = {};
      p.groups.forEach(g => {
        selections[g.id] = (l.selections[g.id] ?? []).filter(id => g.options.some(x => x.id === id));
      });
      return invalidGroups(p, selections).length
        ? []
        : [{ id: `l${Date.now()}-${i}`, productId: p.id, qty: l.qty, selections, note: l.note }];
    });
    if (!lines.length) {
      setMessage('Nothing from that order is available right now.');
      return;
    }
    setMessage(lines.length < o.lines.length ? 'Some items from that order are no longer available, so we left them out.' : null);
    dispatch({ type: 'basket/fill', lines });
    nav.navigate('Customer', { screen: 'Basket' });
  };

  return (
    <Screen>
      {message ? <T tone={color.chilli}>{message}</T> : null}
      {notices.length ? (
        <Card>
          <T kind="heading">Updates</T>
          {notices.map(n => (
            <Row key={n.id} style={s.top}>
              <T style={s.flex}>{n.text}</T>
              <T kind="small">{clock(n.at)}</T>
            </Row>
          ))}
        </Card>
      ) : null}
      {mine.length === 0 ? <Empty title="No orders yet" hint="Orders you place in this demo appear here." /> : null}
      {mine.map(o => (
        <Card key={o.id}>
          <Row style={s.top}>
            <View style={s.flex}>
              <T kind="strong">Order #{o.number}</T>
              <T kind="small">{shortDate(o.createdAt)}, {clock(o.createdAt)}</T>
            </View>
            <StatusBadge status={o.status} />
          </Row>
          <T>{o.lines.map(l => `${l.qty}× ${l.name}`).join(', ')}</T>
          <T kind="strong">{money(o.total)}</T>
          <Row>
            <Button small style={s.flex} label="Track" onPress={() => nav.navigate('Track', { orderId: o.id })} />
            <Button small style={s.flex} kind="outline" label="Order again" onPress={() => reorder(o)} />
          </Row>
        </Card>
      ))}
    </Screen>
  );
}

const s = StyleSheet.create({ flex: { flex: 1 }, top: { alignItems: 'flex-start' } });
