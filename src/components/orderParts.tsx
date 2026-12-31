import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Order, OrderStatus } from '../types';
import { clock, money, PAYMENT_LABEL, shortDate, STATUS_LABEL } from '../logic/format';
import { color } from '../theme';
import { Badge, Line, Row, T } from './ui';

const toneFor = (st: OrderStatus) => {
  if (st === 'received') { return 'brand'; }
  if (st === 'delivered' || st === 'collected') { return 'leaf'; }
  if (st === 'rejected' || st === 'cancelled') { return 'chilli'; }
  return 'blue';
};

export const StatusBadge = ({ status }: { status: OrderStatus }) => (
  <Badge label={STATUS_LABEL[status]} tone={toneFor(status)} />
);

export const whenLine = (o: Order) =>
  o.scheduledFor
    ? `Scheduled for ${shortDate(o.scheduledFor)}, ${clock(o.scheduledFor)}`
    : `As soon as possible, placed ${clock(o.createdAt)}`;

export const paymentLine = (o: Order) =>
  `${PAYMENT_LABEL[o.payment.method]}, ${
    o.payment.status === 'unpaid' && o.payment.method === 'cash'
      ? `to pay on ${o.type}`
      : o.payment.status
  }`;

export const OrderLines = ({ order, prices = true }: { order: Order; prices?: boolean }) => (
  <View style={s.lines}>
    {order.lines.map((l, i) => (
      <View key={i}>
        <Row style={s.top}>
          <T kind="strong" style={s.qty}>{l.qty}×</T>
          <View style={s.flex}>
            <T kind="strong">{l.name}</T>
            {l.options.length ? <T kind="small">{l.options.join(', ')}</T> : null}
            {l.note ? <T kind="small" tone={color.chilli}>Note: {l.note}</T> : null}
          </View>
          {prices ? <T>{money(l.qty * l.unitPrice)}</T> : null}
        </Row>
      </View>
    ))}
  </View>
);

export const TotalsBlock = ({
  totals, voucher, type,
}: {
  totals: Pick<Order, 'subtotal' | 'deliveryFee' | 'discount' | 'total'>;
  voucher?: string | null;
  type: Order['type'];
}) => (
  <View style={s.totals}>
    <Line label="Subtotal" value={money(totals.subtotal)} />
    {type === 'delivery' ? (
      <Line label="Delivery" value={totals.deliveryFee ? money(totals.deliveryFee) : 'Free'} />
    ) : null}
    {totals.discount ? (
      <Line label={`Discount${voucher ? ` (${voucher})` : ''}`} value={money(-totals.discount)} tone={color.leaf} />
    ) : null}
    <Line label="Total" value={money(totals.total)} strong />
  </View>
);

const s = StyleSheet.create({
  flex: { flex: 1 },
  lines: { gap: 10 },
  top: { alignItems: 'flex-start' },
  qty: { minWidth: 28 },
  totals: { gap: 4, borderTopWidth: 1, borderColor: color.line, paddingTop: 10 },
});
