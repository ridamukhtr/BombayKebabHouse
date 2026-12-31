import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Button, Card, Line, Row, Screen, T } from '../../components/ui';
import { Grid } from '../../components/layout';
import { useNow, useStore } from '../../store/Store';
import { buildReport } from '../../logic/reports';
import { addDays, clock, money, startOfDay } from '../../logic/format';
import { isCompleted } from '../../logic/orders';
import { OrderStatus } from '../../types';
import { color } from '../../theme';

const Stat = ({ value, label }: { value: string; label: string }) => (
  <View style={s.stat}>
    <T kind="heading">{value}</T>
    <T kind="small">{label}</T>
  </View>
);

export default function TodayScreen() {
  const nav = useNavigation();
  const { state, dispatch } = useStore();
  const now = useNow();
  const today = startOfDay(now);
  const tomorrow = addDays(today, 1);
  const r = buildReport(state.orders, today, tomorrow);
  const week = buildReport(state.orders, addDays(today, -6), tomorrow);
  const month = buildReport(state.orders, addDays(today, -29), tomorrow);
  const count = (...st: OrderStatus[]) => state.orders.filter(o => st.includes(o.status)).length;
  const noDriver = state.orders.filter(o => o.type === 'delivery' && o.status === 'ready');
  const completed = state.orders.filter(o => o.createdAt >= today && isCompleted(o)).length;
  const alerts = state.notices.filter(n => n.audience === 'staff').slice(0, 4);
  const { paused } = state.settings;

  return (
    <Screen wide>
      {paused ? (
        <Card style={s.paused}>
          <T kind="strong">Online ordering is paused. Customers can’t order.</T>
          <Button small label="Resume orders" onPress={() => dispatch({ type: 'settings', patch: { paused: false } })} />
        </Card>
      ) : null}
      {count('received') ? (
        <Card style={s.new}>
          <T kind="heading">{count('received')} new {count('received') === 1 ? 'order needs' : 'orders need'} an answer</T>
          <Button small label="Review orders" onPress={() => nav.navigate('Owner', { screen: 'Orders' })} />
        </Card>
      ) : null}
      {noDriver.map(o => (
        <Card key={o.id} style={s.paused}>
          <T kind="strong">Order #{o.number} is ready and has no driver</T>
          <Button small kind="outline" label="Assign a driver" onPress={() => nav.navigate('OwnerOrder', { orderId: o.id })} />
        </Card>
      ))}
      <Grid min={400}>
      <Card>
        <T kind="small">Gross sales today</T>
        <T kind="title" style={s.big}>{money(r.gross)}</T>
        <Row>
          <Stat value={String(r.count)} label="orders" />
          <Stat value={money(r.average)} label="average order" />
          <Stat value={money(r.collected)} label="collected" />
        </Row>
      </Card>
      <Card>
        <T kind="heading">Orders right now</T>
        <Row>
          <Stat value={String(count('received'))} label="new" />
          <Stat value={String(count('accepted'))} label="accepted" />
          <Stat value={String(count('preparing'))} label="preparing" />
          <Stat value={String(completed)} label="completed" />
        </Row>
      </Card>
      <Card>
        <T kind="heading">Sales summary</T>
        <Line label="Last 7 days" value={money(week.gross)} />
        <Line label="Last 30 days" value={money(month.gross)} />
      </Card>
      <Card>
        <T kind="heading">Popular today</T>
        {r.popular.length ? r.popular.map(p => <Line key={p.name} label={p.name} value={`${p.qty} sold`} />) : <T>No sales yet today.</T>}
      </Card>
      </Grid>
      {alerts.length ? (
        <Card>
          <T kind="heading">Recent alerts</T>
          {alerts.map(n => <Line key={n.id} label={n.text} value={clock(n.at)} />)}
        </Card>
      ) : null}
      {!paused ? <Button kind="danger" label="Pause incoming orders" onPress={() => dispatch({ type: 'settings', patch: { paused: true } })} /> : null}
      <Button kind="outline" label="Simulate a new order (demo)" onPress={() => dispatch({ type: 'order/simulate' })} />
    </Screen>
  );
}

const s = StyleSheet.create({
  big: { fontSize: 40, lineHeight: 46 },
  stat: { flex: 1 },
  new: { backgroundColor: color.brandSoft },
  paused: { backgroundColor: color.chilliSoft },
});
