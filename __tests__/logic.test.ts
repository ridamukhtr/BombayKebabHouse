import { computeTotals, findZone, invalidGroups, unitPrice, voucherProblem } from '../src/logic/pricing';
import { availableSlots, isOpen } from '../src/logic/schedule';
import { advance, assignDriver, nextStatus, stopOrder } from '../src/logic/orders';
import { buildReport, toCsv } from '../src/logic/reports';
import { money, parseMoney } from '../src/logic/format';
import { seedSettings, seedVouchers } from '../src/data/seed';
import { seedProducts } from '../src/data/menu';
import { initialState, reducer } from '../src/store/reducer';
import { Order } from '../src/types';

const now = new Date(2026, 5, 10, 18, 0).getTime();
const base = initialState(now);
const doner = seedProducts[0];
const order = (patch: Partial<Order> = {}): Order => ({
  ...base.orders[0], id: 'x', type: 'delivery', status: 'received', driverId: null, mine: true,
  history: [{ status: 'received', at: now }], payment: { method: 'card', status: 'paid', ref: 'r' }, ...patch,
});

test('option prices and required choices', () => {
  expect(invalidGroups(doner, {})).toEqual(['Size']);
  expect(unitPrice(doner, { size: ['size-1'], extras: ['extras-0'] })).toBe(795 + 200 + 80);
  expect(invalidGroups(doner, { size: ['size-1'] })).toEqual([]);
});

test('delivery areas match the whole outward code', () => {
  expect(findZone('e1 6an', seedSettings.zones)?.prefix).toBe('E1');
  expect(findZone('E17 4AB', seedSettings.zones)).toBeNull();
  expect(findZone('E1', seedSettings.zones)).toBeNull();
});

test('totals, free delivery and vouchers', () => {
  const zone = seedSettings.zones[0];
  const [ten, free, expired] = seedVouchers(now);
  expect(computeTotals(2000, 'delivery', zone, seedSettings, ten).total).toBe(2000 + 199 - 200);
  expect(computeTotals(2000, 'delivery', zone, seedSettings, free).total).toBe(2000);
  expect(computeTotals(3500, 'delivery', zone, seedSettings, null).deliveryFee).toBe(0);
  expect(computeTotals(2000, 'collection', zone, seedSettings, null).total).toBe(2000);
  expect(voucherProblem(ten, 1000, now)).toMatch('Spend');
  expect(voucherProblem(expired, 9000, now)).toMatch('expired');
  expect(voucherProblem(ten, 1500, now)).toBeNull();
});

test('opening hours and slot capacity', () => {
  expect(isOpen(seedSettings, now)).toBe(true);
  expect(isOpen({ ...seedSettings, paused: true }, now)).toBe(false);
  expect(isOpen(seedSettings, new Date(2026, 5, 10, 9, 0).getTime())).toBe(false);
  const slots = availableSlots(seedSettings, [], now, 0);
  expect(slots[0]).toBe(new Date(2026, 5, 10, 18, 30).getTime());
  const full = Array.from({ length: 4 }, () => order({ scheduledFor: slots[0] }));
  expect(availableSlots(seedSettings, full, now, 0)).not.toContain(slots[0]);
});

test('a delivery cannot leave without a driver', () => {
  let o = order();
  o = advance(advance(advance(o, now), now), now);
  expect(o.status).toBe('ready');
  expect(nextStatus(o)).toBeNull();
  o = assignDriver(o, 'd1', now);
  expect(o.status).toBe('driver_assigned');
  expect(assignDriver(o, null, now).status).toBe('ready');
  o = advance(advance(o, now), now);
  expect(o.status).toBe('delivered');
  expect(stopOrder(o, 'late', now)).toBe(o);
});

test('cash is marked paid at handover, rejected card orders are refunded', () => {
  const cash = order({ type: 'collection', status: 'ready', payment: { method: 'cash', status: 'unpaid', ref: 'cash' } });
  expect(advance(cash, now).payment.status).toBe('paid');
  const rejected = stopOrder(order(), 'Too busy', now);
  expect([rejected.status, rejected.payment.status]).toEqual(['rejected', 'refunded']);
});

test('placing the same order twice keeps one, and staff are alerted', () => {
  const once = reducer(base, { type: 'order/place', order: order() });
  expect(once.orders).toHaveLength(base.orders.length + 1);
  expect(once.notices.some(n => n.audience === 'staff')).toBe(true);
  expect(reducer(once, { type: 'order/place', order: order() })).toBe(once);
});

test('reports keep gross, collected and refunds apart', () => {
  const list = [
    order({ total: 1000, createdAt: now, status: 'delivered' }),
    order({ total: 500, createdAt: now, payment: { method: 'cash', status: 'unpaid', ref: '' } }),
    order({ total: 700, createdAt: now, status: 'cancelled', payment: { method: 'card', status: 'refunded', ref: '' } }),
  ];
  const r = buildReport(list, now, now + 1);
  expect([r.gross, r.collected, r.refunds, r.count]).toEqual([1500, 1000, 700, 2]);
  expect(toCsv(list).split('\n')).toHaveLength(4);
});

test('price parsing', () => {
  expect([money(155573), money(-232), money(123456789)]).toEqual(['£1,555.73', '-£2.32', '£1,234,567.89']);
  expect(parseMoney('£7.95')).toBe(795);
  expect(parseMoney('7.')).toBeNull();
  expect(parseMoney('abc')).toBeNull();
});
