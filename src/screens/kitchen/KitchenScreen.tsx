import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Vibration, View } from 'react-native';
import { Badge, Button, Card, Chip, Empty, Row, Screen, T } from '../../components/ui';
import { OrderLines, whenLine } from '../../components/orderParts';
import { useLayout } from '../../components/layout';
import { useNow, useStore } from '../../store/Store';
import { Order, OrderStatus } from '../../types';
import { clock } from '../../logic/format';
import { color } from '../../theme';

const COLUMNS: { name: string; statuses: OrderStatus[]; empty: string }[] = [
  { name: 'New', statuses: ['received'], empty: 'New orders appear here with an alert.' },
  { name: 'In progress', statuses: ['accepted', 'preparing'], empty: 'Accept an order to start it.' },
  { name: 'Ready', statuses: ['ready', 'driver_assigned'], empty: 'Finished orders wait here.' },
];
const ACTION: Partial<Record<OrderStatus, string>> = {
  received: 'Accept',
  accepted: 'Start preparing',
  preparing: 'Mark ready',
};

const Ticket = ({ order, now }: { order: Order; now: number }) => {
  const { dispatch } = useStore();
  const age = Math.max(0, Math.floor((now - order.createdAt) / 60000));
  const cooking = order.status === 'accepted' || order.status === 'preparing';
  const late = !order.scheduledFor && cooking && age > order.prepMinutes;
  const action = ACTION[order.status];
  return (
    <Card style={order.status === 'received' ? s.fresh : undefined}>
      <Row style={s.between}>
        <T kind="title">#{order.number}</T>
        <Badge label={order.type === 'delivery' ? 'Delivery' : 'Collection'} tone={order.type === 'delivery' ? 'blue' : 'ink'} />
      </Row>
      <Row style={s.between}>
        <T kind="small">{order.scheduledFor ? whenLine(order) : `Placed ${clock(order.createdAt)}`}</T>
        <T kind="strong" tone={late ? color.chilli : color.inkSoft}>{age} min{late ? ', late' : ''}</T>
      </Row>
      <OrderLines order={order} prices={false} />
      {action ? <Button label={action} onPress={() => dispatch({ type: 'order/advance', id: order.id })} /> : null}
      {order.status === 'ready' && order.type === 'collection' ? (
        <Button kind="dark" label="Handed to customer" onPress={() => dispatch({ type: 'order/advance', id: order.id })} />
      ) : null}
      {order.status === 'ready' && order.type === 'delivery' ? <T kind="small">Waiting for the owner to assign a driver.</T> : null}
      {order.status === 'driver_assigned' ? <T kind="small">Driver assigned.</T> : null}
    </Card>
  );
};

export default function KitchenScreen() {
  const { state, dispatch } = useStore();
  const now = useNow(15000);
  const { width, insets } = useLayout();
  const wide = width >= 700;
  const [tab, setTab] = useState(0);

  const waiting = state.orders.filter(o => o.status === 'received').length;
  const seen = useRef(waiting);
  useEffect(() => {
    if (waiting > seen.current) {
      Vibration.vibrate([0, 400, 200, 400]);
    }
    seen.current = waiting;
  }, [waiting]);

  const ordersIn = (i: number) =>
    state.orders
      .filter(o => COLUMNS[i].statuses.includes(o.status))
      .sort((a, b) => (a.scheduledFor ?? a.createdAt) - (b.scheduledFor ?? b.createdAt));

  const column = (i: number) => {
    const list = ordersIn(i);
    return list.length
      ? list.map(o => <Ticket key={o.id} order={o} now={now} />)
      : <Empty title="Nothing here" hint={COLUMNS[i].empty} />;
  };

  return (
    <View style={[s.page, { paddingLeft: insets.left, paddingRight: insets.right }]}>
      {waiting ? (
        <View style={s.alert} accessibilityLiveRegion="assertive">
          <T kind="heading" tone={color.white}>{waiting} new {waiting === 1 ? 'order' : 'orders'} to accept</T>
        </View>
      ) : null}
      {wide ? (
        <View style={s.columns}>
          {COLUMNS.map((c, i) => (
            <View key={c.name} style={s.column}>
              <T kind="heading" style={s.columnTitle}>{c.name} ({ordersIn(i).length})</T>
              <Screen padSides={false}>{column(i)}</Screen>
            </View>
          ))}
        </View>
      ) : (
        <>
          <Row style={s.tabs}>
            {COLUMNS.map((c, i) => (
              <Chip key={c.name} label={`${c.name} (${ordersIn(i).length})`} selected={tab === i} onPress={() => setTab(i)} />
            ))}
          </Row>
          <Screen padSides={false}>{column(tab)}</Screen>
        </>
      )}
      <View style={[s.foot, { paddingBottom: 12 + insets.bottom }]}>
        <Button small kind="outline" label="Simulate a new order (demo)" onPress={() => dispatch({ type: 'order/simulate' })} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: color.page },
  alert: { backgroundColor: color.brand, padding: 12, alignItems: 'center' },
  between: { justifyContent: 'space-between' },
  fresh: { borderWidth: 2, borderColor: color.brand },
  tabs: { padding: 12, paddingBottom: 0, flexWrap: 'wrap' },
  columns: { flex: 1, flexDirection: 'row' },
  column: { flex: 1, borderRightWidth: 1, borderColor: color.line },
  columnTitle: { padding: 16, paddingBottom: 0 },
  foot: { padding: 12, backgroundColor: color.card, borderTopWidth: 1, borderColor: color.line },
});
