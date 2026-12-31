import {
  Driver, Order, OrderStatus, PaymentMethod, Product, Profile, Selections, Settings, Voucher,
} from '../types';
import { computeTotals, linesTotal, toOrderLine } from '../logic/pricing';
import { addDays, startOfDay } from '../logic/format';
import { flowFor } from '../logic/orders';

/** DEMO DATA: every person, address and phone number here is invented. */

export const BRANCH_ID = 'main';
export const SUPPORT_PHONE = '020 7946 0000';

export const seedDrivers: Driver[] = [
  { id: 'd1', name: 'Imran' },
  { id: 'd2', name: 'Priya' },
  { id: 'd3', name: 'Dan' },
];

export const seedSettings: Settings = {
  paused: false,
  hours: Array.from({ length: 7 }, () => ({ open: 600, close: 1410, closed: false })),
  zones: [
    { prefix: 'E1', fee: 199, minOrder: 1000 },
    { prefix: 'E2', fee: 249, minOrder: 1200 },
    { prefix: 'E3', fee: 349, minOrder: 1500 },
  ],
  freeDeliveryOver: 3500,
  payments: { card: true, applePay: true, googlePay: true, cash: true },
  scheduling: true,
  slotMinutes: 30,
  slotCapacity: 4,
  prepMinutes: 25,
};

export const seedVouchers = (now: number): Voucher[] => [
  { code: 'WELCOME10', kind: 'percent', value: 10, minSpend: 1500, usageLimit: 500, used: 41, endsAt: addDays(now, 30), active: true },
  { code: 'FREEDEL', kind: 'freeDelivery', value: 0, minSpend: 2000, usageLimit: 200, used: 18, endsAt: addDays(now, 14), active: true },
  { code: 'DIWALI5', kind: 'fixed', value: 500, minSpend: 2500, usageLimit: 100, used: 100, endsAt: addDays(now, -20), active: true },
];

export const seedProfile: Profile = {
  signedIn: false,
  name: '',
  phone: '',
  addresses: [],
  favourites: [],
};

export const demoAccount: Profile = {
  signedIn: true,
  name: 'Sam Carter',
  phone: '07700 900123',
  addresses: [
    { id: 'a1', label: 'Home', line1: 'Flat 4, 12 Sample Street', postcode: 'E1 6AN', instructions: 'Buzzer 4' },
    { id: 'a2', label: 'Work', line1: '80 Example Road', postcode: 'E2 7DD', instructions: 'Leave at reception' },
  ],
  favourites: ['p2', 'p10'],
};

/** Small seeded generator so the demo shows the same history every time. */
const random = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

const NAMES = ['Aisha K.', 'Tom W.', 'Fatima R.', 'Joe B.', 'Mei L.', 'Oliver S.', 'Zara H.'];
const NOTES = ['', '', '', 'No onion please', 'Extra crispy'];

export const makeOrder = (
  rnd: () => number,
  products: Product[],
  settings: Settings,
  number: number,
  createdAt: number,
  target: OrderStatus | 'done',
): Order => {
  const pick = <T,>(list: T[]) => list[Math.floor(rnd() * list.length)];
  const type =
    target === 'on_the_way' || (target !== 'collected' && rnd() < 0.6) ? 'delivery' : 'collection';
  const sellable = products.filter(p => !p.soldOut && !p.hidden);
  const lines = Array.from({ length: 2 + Math.floor(rnd() * 3) }, (_, i) => {
    const product = pick(sellable);
    const selections: Selections = {};
    product.groups.forEach(g => {
      if (g.min > 0 || rnd() < 0.4) {
        selections[g.id] = [pick(g.options).id];
      }
    });
    return toOrderLine(
      { id: String(i), productId: product.id, qty: rnd() < 0.25 ? 2 : 1, selections, note: pick(NOTES) },
      product,
    );
  });
  const zone = settings.zones.length ? pick(settings.zones) : null;
  const totals = computeTotals(linesTotal(lines), type, zone, settings, null);
  const flow = flowFor({ type });
  const status = target === 'done' ? flow[flow.length - 1] : target;
  const steps = status === 'cancelled' ? (['received', 'cancelled'] as OrderStatus[]) : flow.slice(0, flow.indexOf(status) + 1);
  const method = pick<PaymentMethod>(['card', 'card', 'applePay', 'googlePay', 'cash']);
  const online = method !== 'cash';
  return {
    ...totals,
    id: `o${number}`,
    number,
    branchId: BRANCH_ID,
    createdAt,
    scheduledFor: null,
    type,
    mine: false,
    customerName: pick(NAMES),
    phone: '07700 900' + String(100 + Math.floor(rnd() * 800)),
    address:
      type === 'delivery' && zone
        ? { line1: `${1 + Math.floor(rnd() * 90)} Sample Street`, postcode: `${zone.prefix} 1AA`, instructions: '' }
        : null,
    lines,
    voucher: null,
    payment: {
      method,
      status: status === 'cancelled' && online ? 'refunded' : online || target === 'done' ? 'paid' : 'unpaid',
      ref: online ? `demo_${number}` : 'cash',
    },
    status,
    history: steps.map((s, i) => ({ status: s, at: createdAt + i * 6 * 60000 })),
    reason: status === 'cancelled' ? 'Customer changed their mind' : null,
    prepMinutes: settings.prepMinutes,
    driverId: steps.includes('driver_assigned') ? pick(seedDrivers).id : null,
  };
};

export const seedOrders = (now: number, products: Product[], settings: Settings): Order[] => {
  const rnd = random(4217);
  const orders: Order[] = [];
  let number = 1001;
  for (let day = 34; day >= 1; day--) {
    const start = startOfDay(addDays(now, -day));
    const busy = [0, 5, 6].includes(new Date(start).getDay()) ? 9 : 5;
    const count = busy + Math.floor(rnd() * 4);
    for (let i = 0; i < count; i++) {
      const at = start + (12 * 60 + ((i + rnd()) * 600) / count) * 60000;
      orders.push(makeOrder(rnd, products, settings, number++, at, rnd() < 0.04 ? 'cancelled' : 'done'));
    }
  }
  const today: [number, OrderStatus | 'done'][] = [
    [95, 'done'], [80, 'done'], [62, 'done'], [34, 'on_the_way'], [21, 'preparing'], [12, 'accepted'], [2, 'received'],
  ];
  today.forEach(([ago, status]) =>
    orders.push(
      makeOrder(rnd, products, settings, number++, Math.max(startOfDay(now), now - ago * 60000), status),
    ),
  );
  return orders;
};
