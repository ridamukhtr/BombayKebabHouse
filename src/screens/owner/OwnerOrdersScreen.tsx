import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Card, Chip, ChipScroll, Empty, Field, Row, Screen, T } from '../../components/ui';
import { paymentLine, StatusBadge } from '../../components/orderParts';
import { Grid } from '../../components/layout';
import { useNow, useStore } from '../../store/Store';
import { isCompleted, isFinished, isVoid } from '../../logic/orders';
import { addDays, clock, money, PAYMENT_LABEL, shortDate, startOfDay } from '../../logic/format';
import { Order, OrderType, PaymentMethod } from '../../types';

const STATUS: Record<string, (o: Order) => boolean> = {
  Live: o => !isFinished(o),
  New: o => o.status === 'received',
  Completed: isCompleted,
  Cancelled: isVoid,
  'All statuses': () => true,
};
const PERIOD: Record<string, number> = { Today: 0, '7 days': 6, 'Any date': 3650 };
const LIMIT = 40;

export default function OwnerOrdersScreen() {
  const nav = useNavigation();
  const { state } = useStore();
  const today = startOfDay(useNow());
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('Live');
  const [period, setPeriod] = useState('Any date');
  const [type, setType] = useState<OrderType | null>(null);
  const [method, setMethod] = useState<PaymentMethod | null>(null);

  const q = query.trim().replace('#', '').toLowerCase();
  const found = state.orders
    .filter(o =>
      STATUS[status](o) &&
      o.createdAt >= addDays(today, -PERIOD[period]) &&
      (!type || o.type === type) &&
      (!method || o.payment.method === method) &&
      (!q || String(o.number).includes(q) || o.customerName.toLowerCase().includes(q)))
    .sort((a, b) => b.createdAt - a.createdAt);

  return (
    <Screen wide>
      <Field label="Search by order number or name" value={query} onChangeText={setQuery} />
      <ChipScroll>{Object.keys(STATUS).map(k => <Chip key={k} label={k} selected={status === k} onPress={() => setStatus(k)} />)}</ChipScroll>
      <ChipScroll>
        {Object.keys(PERIOD).map(k => <Chip key={k} label={k} selected={period === k} onPress={() => setPeriod(k)} />)}
        {(['delivery', 'collection'] as const).map(t => (
          <Chip key={t} label={t === 'delivery' ? 'Delivery' : 'Collection'} selected={type === t} onPress={() => setType(type === t ? null : t)} />
        ))}
        {(Object.keys(PAYMENT_LABEL) as PaymentMethod[]).map(m => (
          <Chip key={m} label={PAYMENT_LABEL[m]} selected={method === m} onPress={() => setMethod(method === m ? null : m)} />
        ))}
      </ChipScroll>
      <T kind="small">{found.length} {found.length === 1 ? 'order' : 'orders'}{found.length > LIMIT ? `, showing the latest ${LIMIT}` : ''}</T>
      {!found.length ? <Empty title="No orders match" hint="Change the filters above." /> : null}
      <Grid>
      {found.slice(0, LIMIT).map(o => (
        <Pressable key={o.id} accessibilityRole="button" onPress={() => nav.navigate('OwnerOrder', { orderId: o.id })}>
          <Card>
            <Row style={s.top}>
              <View style={s.flex}>
                <T kind="strong">#{o.number} {o.customerName}</T>
                <T kind="small">{shortDate(o.createdAt)}, {clock(o.createdAt)}. {o.type === 'delivery' ? 'Delivery' : 'Collection'}</T>
              </View>
              <StatusBadge status={o.status} />
            </Row>
            <Row>
              <T kind="small" style={s.flex}>{paymentLine(o)}</T>
              <T kind="strong">{money(o.total)}</T>
            </Row>
          </Card>
        </Pressable>
      ))}
      </Grid>
    </Screen>
  );
}

const s = StyleSheet.create({ flex: { flex: 1 }, top: { alignItems: 'flex-start' } });
