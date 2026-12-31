import { Order, PaymentMethod } from '../types';
import { isoDate, PAYMENT_LABEL, STATUS_LABEL } from './format';
import { isVoid } from './orders';

export interface Report {
  count: number;
  gross: number;
  average: number;
  discounts: number;
  deliveryFees: number;
  refunds: number;
  collected: number;
  byType: Record<'delivery' | 'collection', number>;
  byMethod: Record<PaymentMethod, number>;
  popular: { name: string; qty: number }[];
}

/**
 * Gross = order totals before refunds, excluding rejected and cancelled orders.
 * Collected = money actually taken and kept. Neither is profit.
 */
export const buildReport = (all: Order[], from: number, to: number): Report => {
  const inRange = all.filter(o => o.createdAt >= from && o.createdAt < to);
  const orders = inRange.filter(o => !isVoid(o));
  const sum = (list: Order[], pick: (o: Order) => number) => list.reduce((s, o) => s + pick(o), 0);
  const total = (list: Order[]) => sum(list, o => o.total);
  const gross = total(orders);
  const items = new Map<string, number>();
  orders.forEach(o => o.lines.forEach(l => items.set(l.name, (items.get(l.name) ?? 0) + l.qty)));
  const method = (m: PaymentMethod) => total(orders.filter(o => o.payment.method === m));
  return {
    count: orders.length,
    gross,
    average: orders.length ? Math.round(gross / orders.length) : 0,
    discounts: sum(orders, o => o.discount),
    deliveryFees: sum(orders, o => o.deliveryFee),
    refunds: total(inRange.filter(o => o.payment.status === 'refunded')),
    collected: total(orders.filter(o => o.payment.status === 'paid')),
    byType: {
      delivery: total(orders.filter(o => o.type === 'delivery')),
      collection: total(orders.filter(o => o.type === 'collection')),
    },
    byMethod: {
      card: method('card'),
      applePay: method('applePay'),
      googlePay: method('googlePay'),
      cash: method('cash'),
    },
    popular: [...items]
      .map(([name, qty]) => ({ name, qty }))
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5),
  };
};

export const toCsv = (orders: Order[]) => {
  const pounds = (p: number) => (p / 100).toFixed(2);
  const head =
    'Order,Date,Type,Status,Payment method,Payment status,Subtotal,Delivery,Discount,Total';
  const rows = orders.map(o =>
    [
      o.number, isoDate(o.createdAt), o.type, STATUS_LABEL[o.status],
      PAYMENT_LABEL[o.payment.method], o.payment.status,
      pounds(o.subtotal), pounds(o.deliveryFee), pounds(o.discount), pounds(o.total),
    ].join(','),
  );
  return [head, ...rows].join('\n');
};
