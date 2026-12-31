import {
  BasketLine, OrderLine, OrderType, Product, Selections, Settings, Totals, Voucher, Zone,
} from '../types';
import { money } from './format';

export const unitPrice = (product: Product, selections: Selections) =>
  product.groups.reduce(
    (sum, g) =>
      sum +
      g.options
        .filter(o => (selections[g.id] ?? []).includes(o.id))
        .reduce((s, o) => s + o.price, 0),
    product.price,
  );

export const optionNames = (product: Product, selections: Selections) =>
  product.groups.flatMap(g =>
    g.options.filter(o => (selections[g.id] ?? []).includes(o.id)).map(o => o.name),
  );

/** Names of groups whose min/max rule is not met. */
export const invalidGroups = (product: Product, selections: Selections) =>
  product.groups
    .filter(g => {
      const n = (selections[g.id] ?? []).length;
      return n < g.min || n > g.max;
    })
    .map(g => g.name);

export const toOrderLine = (line: BasketLine, product: Product): OrderLine => ({
  productId: product.id,
  name: product.name,
  qty: line.qty,
  unitPrice: unitPrice(product, line.selections),
  options: optionNames(product, line.selections),
  selections: line.selections,
  note: line.note,
});

export const linesTotal = (lines: { qty: number; unitPrice: number }[]) =>
  lines.reduce((s, l) => s + l.qty * l.unitPrice, 0);

/** Longest matching prefix on the outward code, so E1 does not match E17. */
export const findZone = (postcode: string, zones: Zone[]): Zone | null => {
  const clean = postcode.toUpperCase().replace(/\s/g, '');
  if (!/^[A-Z]{1,2}\d[A-Z\d]?\d[A-Z]{2}$/.test(clean)) {
    return null;
  }
  const outward = clean.slice(0, -3);
  return zones.find(z => z.prefix.toUpperCase() === outward) ?? null;
};

export const voucherProblem = (v: Voucher | undefined, subtotal: number, now: number) => {
  if (!v || !v.active) {
    return 'That code isn’t valid.';
  }
  if (now > v.endsAt) {
    return 'That code has expired.';
  }
  if (v.used >= v.usageLimit) {
    return 'That code has been fully used.';
  }
  if (subtotal < v.minSpend) {
    return `Spend ${money(v.minSpend)} or more to use this code.`;
  }
  return null;
};

export const computeTotals = (
  subtotal: number,
  type: OrderType,
  zone: Zone | null,
  settings: Settings,
  voucher: Voucher | null,
): Totals => {
  const deliveryFee =
    type === 'collection' || !zone || subtotal >= settings.freeDeliveryOver ? 0 : zone.fee;
  let discount = 0;
  if (voucher?.kind === 'percent') {
    discount = Math.round((subtotal * voucher.value) / 100);
  } else if (voucher?.kind === 'fixed') {
    discount = Math.min(voucher.value, subtotal);
  } else if (voucher?.kind === 'freeDelivery') {
    discount = deliveryFee;
  }
  return { subtotal, deliveryFee, discount, total: subtotal + deliveryFee - discount };
};
