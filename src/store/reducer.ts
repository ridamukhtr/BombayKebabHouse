import {
  BasketLine, Category, Notice, Order, OrderType, Product, Profile, Settings, Voucher,
} from '../types';
import { advance, assignDriver, nextStatus, refund, stopOrder } from '../logic/orders';
import { demoAccount, makeOrder, seedOrders, seedProfile, seedSettings, seedVouchers } from '../data/seed';
import { seedCategories, seedProducts } from '../data/menu';
import { STATUS_LABEL } from '../logic/format';

export interface State {
  categories: Category[];
  products: Product[];
  basket: BasketLine[];
  orderType: OrderType;
  orders: Order[];
  settings: Settings;
  vouchers: Voucher[];
  profile: Profile;
  notices: Notice[];
}

export type Action =
  | { type: 'basket/save'; line: BasketLine }
  | { type: 'basket/qty'; id: string; qty: number }
  | { type: 'basket/fill'; lines: BasketLine[] }
  | { type: 'orderType'; value: OrderType }
  | { type: 'order/place'; order: Order }
  | { type: 'order/simulate' }
  | { type: 'order/advance'; id: string }
  | { type: 'order/stop'; id: string; reason: string }
  | { type: 'order/driver'; id: string; driverId: string | null }
  | { type: 'order/prep'; id: string; minutes: number }
  | { type: 'order/refund'; id: string }
  | { type: 'product/save'; product: Product }
  | { type: 'product/delete'; id: string }
  | { type: 'category/save'; category: Category }
  | { type: 'category/delete'; id: string }
  | { type: 'settings'; patch: Partial<Settings> }
  | { type: 'voucher/save'; voucher: Voucher }
  | { type: 'profile'; patch: Partial<Profile> }
  | { type: 'signIn' }
  | { type: 'signOut' }
  | { type: 'favourite'; productId: string };

export const initialState = (now = Date.now()): State => ({
  categories: seedCategories,
  products: seedProducts,
  basket: [],
  orderType: 'delivery',
  orders: seedOrders(now, seedProducts, seedSettings),
  settings: seedSettings,
  vouchers: seedVouchers(now),
  profile: seedProfile,
  notices: [],
});

const upsert = <T,>(list: T[], item: T, same: (x: T) => boolean) =>
  list.some(same) ? list.map(x => (same(x) ? item : x)) : [...list, item];

const notify = (state: State, audience: Notice['audience'], text: string): State => {
  const at = Date.now();
  const id = `${at}-${state.notices.length}`;
  return { ...state, notices: [{ id, audience, text, at }, ...state.notices].slice(0, 40) };
};

const customerText = (o: Order) => {
  switch (o.status) {
    case 'ready':
      return o.type === 'collection'
        ? `Order #${o.number} is ready to collect.`
        : `Order #${o.number} is ready and waiting for a driver.`;
    case 'rejected':
    case 'cancelled':
      return `Order #${o.number} was ${o.status}: ${o.reason}${
        o.payment.status === 'refunded' ? '. Your payment has been refunded' : ''
      }.`;
    default:
      return `Order #${o.number}: ${STATUS_LABEL[o.status].toLowerCase()}.`;
  }
};

const changeOrder = (state: State, id: string, change: (o: Order) => Order): State => {
  const before = state.orders.find(o => o.id === id);
  if (!before) {
    return state;
  }
  const after = change(before);
  if (after === before) {
    return state;
  }
  const next = { ...state, orders: state.orders.map(o => (o.id === id ? after : o)) };
  return after.mine && after.status !== before.status
    ? notify(next, 'customer', customerText(after))
    : next;
};

export const reducer = (state: State, a: Action): State => {
  switch (a.type) {
    case 'basket/save':
      return { ...state, basket: upsert(state.basket, a.line, l => l.id === a.line.id) };
    case 'basket/qty':
      return {
        ...state,
        basket:
          a.qty < 1
            ? state.basket.filter(l => l.id !== a.id)
            : state.basket.map(l => (l.id === a.id ? { ...l, qty: a.qty } : l)),
      };
    case 'basket/fill':
      return { ...state, basket: a.lines };
    case 'orderType':
      return { ...state, orderType: a.value };
    case 'order/place': {
      // Same id twice means a double tap or a retry: keep the first order only.
      if (state.orders.some(o => o.id === a.order.id)) {
        return state;
      }
      const order = { ...a.order, number: Math.max(1000, ...state.orders.map(o => o.number)) + 1 };
      const placed = {
        ...state,
        basket: [],
        orders: [...state.orders, order],
        vouchers: state.vouchers.map(v =>
          v.code === order.voucher ? { ...v, used: v.used + 1 } : v,
        ),
      };
      return notify(
        notify(placed, 'staff', `New ${order.type} order #${order.number}`),
        'customer',
        `Order #${order.number} received. We’ll confirm it shortly.`,
      );
    }
    case 'order/simulate': {
      const number = Math.max(1000, ...state.orders.map(o => o.number)) + 1;
      if (!state.products.some(p => !p.soldOut && !p.hidden)) {
        return state;
      }
      const order = makeOrder(Math.random, state.products, state.settings, number, Date.now(), 'received');
      return notify(
        { ...state, orders: [...state.orders, order] },
        'staff',
        `New ${order.type} order #${number}`,
      );
    }
    case 'order/advance':
      return changeOrder(state, a.id, o => (nextStatus(o) ? advance(o, Date.now()) : o));
    case 'order/stop':
      return changeOrder(state, a.id, o => stopOrder(o, a.reason, Date.now()));
    case 'order/driver':
      return changeOrder(state, a.id, o => assignDriver(o, a.driverId, Date.now()));
    case 'order/prep':
      return changeOrder(state, a.id, o => ({ ...o, prepMinutes: Math.max(5, a.minutes) }));
    case 'order/refund': {
      const next = changeOrder(state, a.id, refund);
      const order = next.orders.find(o => o.id === a.id);
      return next !== state && order?.mine
        ? notify(next, 'customer', `Your payment for order #${order.number} has been refunded.`)
        : next;
    }
    case 'product/save':
      return { ...state, products: upsert(state.products, a.product, p => p.id === a.product.id) };
    case 'product/delete':
      return {
        ...state,
        products: state.products.filter(p => p.id !== a.id),
        basket: state.basket.filter(l => l.productId !== a.id),
      };
    case 'category/save':
      return { ...state, categories: upsert(state.categories, a.category, c => c.id === a.category.id) };
    case 'category/delete':
      // Only empty categories can go, so no product is ever orphaned.
      return state.products.some(p => p.categoryId === a.id)
        ? state
        : { ...state, categories: state.categories.filter(c => c.id !== a.id) };
    case 'settings':
      return { ...state, settings: { ...state.settings, ...a.patch } };
    case 'voucher/save':
      return { ...state, vouchers: upsert(state.vouchers, a.voucher, v => v.code === a.voucher.code) };
    case 'profile':
      return { ...state, profile: { ...state.profile, ...a.patch } };
    case 'signIn':
      return { ...state, profile: demoAccount };
    case 'signOut':
      return { ...state, profile: seedProfile };
    case 'favourite': {
      const f = state.profile.favourites;
      return {
        ...state,
        profile: {
          ...state.profile,
          favourites: f.includes(a.productId) ? f.filter(x => x !== a.productId) : [...f, a.productId],
        },
      };
    }
  }
};
