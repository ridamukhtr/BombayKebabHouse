import type { Art } from './components/images';

/** All money values are whole pence, so totals never suffer rounding drift. */
export type Pence = number;

export type OrderType = 'delivery' | 'collection';
export type PaymentMethod = 'card' | 'applePay' | 'googlePay' | 'cash';
export type PaymentStatus = 'unpaid' | 'paid' | 'refunded';

export type OrderStatus =
  | 'received'
  | 'accepted'
  | 'preparing'
  | 'ready'
  | 'driver_assigned'
  | 'on_the_way'
  | 'delivered'
  | 'collected'
  | 'rejected'
  | 'cancelled';

export interface Option {
  id: string;
  name: string;
  price: Pence;
}

export interface OptionGroup {
  id: string;
  name: string;
  min: number;
  max: number;
  options: Option[];
}

export interface Category {
  id: string;
  name: string;
}

export interface Product {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  price: Pence;
  art: Art;
  dietary: string[];
  allergens: string[];
  groups: OptionGroup[];
  soldOut: boolean;
  hidden: boolean;
}

/** groupId -> chosen option ids */
export type Selections = Record<string, string[]>;

export interface BasketLine {
  id: string;
  productId: string;
  qty: number;
  selections: Selections;
  note: string;
}

/** Orders store a snapshot, so later menu edits never change past orders. */
export interface OrderLine {
  productId: string;
  name: string;
  qty: number;
  unitPrice: Pence;
  options: string[];
  selections: Selections;
  note: string;
}

export interface Address {
  id: string;
  label: string;
  line1: string;
  postcode: string;
  instructions: string;
}

export interface Totals {
  subtotal: Pence;
  deliveryFee: Pence;
  discount: Pence;
  total: Pence;
}

export interface Order extends Totals {
  id: string;
  number: number;
  /** Present from day one so that more branches can be added later. */
  branchId: string;
  createdAt: number;
  scheduledFor: number | null;
  type: OrderType;
  mine: boolean;
  customerName: string;
  phone: string;
  address: Omit<Address, 'id' | 'label'> | null;
  lines: OrderLine[];
  voucher: string | null;
  payment: { method: PaymentMethod; status: PaymentStatus; ref: string };
  status: OrderStatus;
  history: { status: OrderStatus; at: number }[];
  reason: string | null;
  prepMinutes: number;
  driverId: string | null;
}

export interface Driver {
  id: string;
  name: string;
}

export interface Voucher {
  code: string;
  kind: 'percent' | 'fixed' | 'freeDelivery';
  /** Percent (0-100) or pence, depending on kind. */
  value: number;
  minSpend: Pence;
  usageLimit: number;
  used: number;
  endsAt: number;
  active: boolean;
}

export interface Zone {
  prefix: string;
  fee: Pence;
  minOrder: Pence;
}

/** Minutes from midnight. close may be 1440 (midnight). */
export interface DayHours {
  open: number;
  close: number;
  closed: boolean;
}

export interface Settings {
  paused: boolean;
  /** Index 0 = Sunday, as in Date.getDay(). */
  hours: DayHours[];
  zones: Zone[];
  freeDeliveryOver: Pence;
  payments: Record<PaymentMethod, boolean>;
  scheduling: boolean;
  slotMinutes: number;
  slotCapacity: number;
  prepMinutes: number;
}

export interface Profile {
  signedIn: boolean;
  name: string;
  phone: string;
  addresses: Address[];
  favourites: string[];
}

export interface Notice {
  id: string;
  audience: 'customer' | 'staff';
  text: string;
  at: number;
}
