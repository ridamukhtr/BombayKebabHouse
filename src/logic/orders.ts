import { Order, OrderStatus } from '../types';

const DELIVERY: OrderStatus[] = [
  'received', 'accepted', 'preparing', 'ready', 'driver_assigned', 'on_the_way', 'delivered',
];
const COLLECTION: OrderStatus[] = ['received', 'accepted', 'preparing', 'ready', 'collected'];

export const flowFor = (o: Pick<Order, 'type'>) => (o.type === 'delivery' ? DELIVERY : COLLECTION);

export const isFinished = (o: Pick<Order, 'status'>) =>
  ['delivered', 'collected', 'rejected', 'cancelled'].includes(o.status);
export const isCompleted = (o: Pick<Order, 'status'>) =>
  o.status === 'delivered' || o.status === 'collected';
export const isVoid = (o: Pick<Order, 'status'>) =>
  o.status === 'rejected' || o.status === 'cancelled';

/** The single next step staff may take, or null if there is none. */
export const nextStatus = (o: Order): OrderStatus | null => {
  if (isFinished(o)) {
    return null;
  }
  // Assigning a driver is its own action, so "ready" waits for one.
  if (o.type === 'delivery' && o.status === 'ready') {
    return null;
  }
  const flow = flowFor(o);
  return flow[flow.indexOf(o.status) + 1] ?? null;
};

const step = (o: Order, status: OrderStatus, at: number): Order => ({
  ...o,
  status,
  history: [...o.history, { status, at }],
});

export const advance = (o: Order, at: number): Order => {
  const next = nextStatus(o);
  if (!next) {
    return o;
  }
  let updated = step(o, next, at);
  if (next === 'ready' && o.driverId) {
    updated = step(updated, 'driver_assigned', at);
  }
  // Cash is collected at handover.
  if (isCompleted(updated) && o.payment.method === 'cash') {
    updated.payment = { ...o.payment, status: 'paid' };
  }
  return updated;
};

export const assignDriver = (o: Order, driverId: string | null, at: number): Order => {
  if (o.type !== 'delivery' || isFinished(o) || o.status === 'on_the_way') {
    return o;
  }
  const updated = { ...o, driverId };
  if (driverId && o.status === 'ready') {
    return step(updated, 'driver_assigned', at);
  }
  if (!driverId && o.status === 'driver_assigned') {
    return {
      ...updated,
      status: 'ready',
      history: o.history.filter(h => h.status !== 'driver_assigned'),
    };
  }
  return updated;
};

/** Reject a new order or cancel one in progress. Paid orders are refunded. */
export const stopOrder = (o: Order, reason: string, at: number): Order => {
  if (isFinished(o)) {
    return o;
  }
  const updated = step(o, o.status === 'received' ? 'rejected' : 'cancelled', at);
  return {
    ...updated,
    reason,
    payment:
      o.payment.status === 'paid' ? { ...o.payment, status: 'refunded' } : o.payment,
  };
};

export const refund = (o: Order): Order =>
  o.payment.status === 'paid' ? { ...o, payment: { ...o.payment, status: 'refunded' } } : o;
