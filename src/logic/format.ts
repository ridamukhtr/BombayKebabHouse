import { OrderStatus, PaymentMethod } from '../types';

export const money = (pence: number) =>
  `${pence < 0 ? '-' : ''}£${(Math.abs(pence) / 100)
    .toFixed(2)
    .replace(/\B(?=(\d{3})+\.)/g, ',')}`;

/** Parses "7.95" to 795. Returns null when the text is not a valid price. */
export const parseMoney = (text: string): number | null => {
  const clean = text.replace('£', '').trim();
  return /^\d+(\.\d{1,2})?$/.test(clean) ? Math.round(parseFloat(clean) * 100) : null;
};

const two = (n: number) => String(n).padStart(2, '0');
export const clock = (at: number) => {
  const d = new Date(at);
  return `${two(d.getHours())}:${two(d.getMinutes())}`;
};
export const minutesToClock = (m: number) => `${two(Math.floor(m / 60) % 24)}:${two(m % 60)}`;

export const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const shortDate = (at: number) => {
  const d = new Date(at);
  return `${DAYS[d.getDay()].slice(0, 3)} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
};
export const isoDate = (at: number) => {
  const d = new Date(at);
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
};
export const startOfDay = (at: number) => {
  const d = new Date(at);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};
/** Calendar-safe: adding 24h in ms would drift when clocks change. */
export const addDays = (at: number, days: number) => {
  const d = new Date(at);
  d.setDate(d.getDate() + days);
  return d.getTime();
};

export const STATUS_LABEL: Record<OrderStatus, string> = {
  received: 'Received',
  accepted: 'Accepted',
  preparing: 'Preparing',
  ready: 'Ready',
  driver_assigned: 'Driver assigned',
  on_the_way: 'On the way',
  delivered: 'Delivered',
  collected: 'Collected',
  rejected: 'Rejected',
  cancelled: 'Cancelled',
};

export const PAYMENT_LABEL: Record<PaymentMethod, string> = {
  card: 'Card',
  applePay: 'Apple Pay',
  googlePay: 'Google Pay',
  cash: 'Cash',
};
