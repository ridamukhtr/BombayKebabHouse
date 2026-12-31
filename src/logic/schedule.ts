import { Order, Settings } from '../types';
import { addDays, minutesToClock, startOfDay } from './format';

const minutesOf = (at: number) => {
  const d = new Date(at);
  return d.getHours() * 60 + d.getMinutes();
};

export const isOpen = (s: Settings, now: number) => {
  const h = s.hours[new Date(now).getDay()];
  const m = minutesOf(now);
  return !s.paused && !h.closed && m >= h.open && m < h.close;
};

export const openingLine = (s: Settings, now: number) => {
  if (s.paused) {
    return 'Not taking orders right now';
  }
  const h = s.hours[new Date(now).getDay()];
  if (isOpen(s, now)) {
    return `Open until ${minutesToClock(h.close)}`;
  }
  return !h.closed && minutesOf(now) < h.open
    ? `Closed. Opens at ${minutesToClock(h.open)}`
    : 'Closed for today';
};

/** Slots with space left, for today plus dayOffset. */
export const availableSlots = (s: Settings, orders: Order[], now: number, dayOffset: number) => {
  if (!s.scheduling || s.paused) {
    return [];
  }
  const day = startOfDay(addDays(now, dayOffset));
  const h = s.hours[new Date(day).getDay()];
  if (h.closed) {
    return [];
  }
  const earliest = now + s.prepMinutes * 60000;
  const slots: number[] = [];
  for (let m = h.open + s.slotMinutes; m < h.close; m += s.slotMinutes) {
    const d = new Date(day);
    d.setHours(0, m, 0, 0);
    const at = d.getTime();
    const booked = orders.filter(
      o => o.scheduledFor === at && o.status !== 'rejected' && o.status !== 'cancelled',
    ).length;
    if (at >= earliest && booked < s.slotCapacity) {
      slots.push(at);
    }
  }
  return slots;
};
