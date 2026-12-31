import React, { useState } from 'react';
import { Share, StyleSheet, View } from 'react-native';
import { Button, Card, Chip, Line, Screen, T, Wrap } from '../../components/ui';
import { Grid } from '../../components/layout';
import { useNow, useStore } from '../../store/Store';
import { buildReport, toCsv } from '../../logic/reports';
import { addDays, DAYS, money, PAYMENT_LABEL, startOfDay } from '../../logic/format';
import { PaymentMethod } from '../../types';
import { color } from '../../theme';

const RANGES = [['Today', 1], ['7 days', 7], ['30 days', 30], ['12 months', 365]] as const;

export default function ReportsScreen() {
  const { state } = useStore();
  const today = startOfDay(useNow());
  const [days, setDays] = useState(7);
  const [error, setError] = useState(false);
  const to = addDays(today, 1);
  const from = addDays(to, -days);
  const r = buildReport(state.orders, from, to);
  const week = [6, 5, 4, 3, 2, 1, 0].map(ago => {
    const start = addDays(today, -ago);
    return { start, gross: buildReport(state.orders, start, addDays(start, 1)).gross };
  });
  const top = Math.max(1, ...week.map(d => d.gross));

  const share = async () => {
    setError(false);
    try {
      const rows = state.orders.filter(o => o.createdAt >= from && o.createdAt < to);
      await Share.share({ title: 'Bombay Kebab House orders', message: toCsv(rows) });
    } catch {
      setError(true);
    }
  };

  return (
    <Screen wide>
      <Wrap>{RANGES.map(([label, n]) => <Chip key={label} label={label} selected={days === n} onPress={() => setDays(n)} />)}</Wrap>
      <Grid min={400}>
      <Card>
        <T kind="heading">Sales</T>
        <Line label={`Gross sales (${r.count} orders)`} value={money(r.gross)} strong />
        <Line label="Payments collected" value={money(r.collected)} strong />
        <Line label="Average order" value={money(r.average)} />
        <Line label="Delivery charges" value={money(r.deliveryFees)} />
        <Line label="Discounts given" value={money(r.discounts)} />
        <Line label="Refunds" value={money(r.refunds)} />
        <T kind="small">Gross leaves out rejected and cancelled orders. Profit isn’t shown because costs aren’t recorded.</T>
      </Card>
      <Card>
        <T kind="heading">Gross sales, last 7 days</T>
        {week.map(d => (
          <View key={d.start} style={s.bar}>
            <T kind="small" style={s.day}>{DAYS[new Date(d.start).getDay()].slice(0, 3)}</T>
            <View style={s.track}><View style={[s.fill, { width: `${(d.gross / top) * 100}%` }]} /></View>
            <T kind="small" style={s.value}>{money(d.gross)}</T>
          </View>
        ))}
      </Card>
      <Card>
        <T kind="heading">Order type</T>
        <Line label="Delivery" value={money(r.byType.delivery)} />
        <Line label="Collection" value={money(r.byType.collection)} />
      </Card>
      <Card>
        <T kind="heading">Payment method</T>
        {(Object.keys(PAYMENT_LABEL) as PaymentMethod[]).map(m => <Line key={m} label={PAYMENT_LABEL[m]} value={money(r.byMethod[m])} />)}
      </Card>
      <Card>
        <T kind="heading">Popular items</T>
        {r.popular.length ? r.popular.map(p => <Line key={p.name} label={p.name} value={`${p.qty} sold`} />) : <T>No sales in this period.</T>}
      </Card>
      </Grid>
      <Button label="Share as CSV" onPress={share} />
      {error ? <T tone={color.chilli}>Sharing isn’t available on this device.</T> : null}
    </Screen>
  );
}

const s = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  day: { width: 32 },
  track: { flex: 1, height: 18 },
  fill: { height: 18, backgroundColor: color.accent, borderTopRightRadius: 4, borderBottomRightRadius: 4 },
  value: { width: 64, textAlign: 'right' },
});
