// When we take food orders and how fast they arrive.
// The backend has the same numbers in backend/app/constants/delivery.py
const OPEN_HOUR = 8;
const CLOSE_HOUR = 20;
export const OPENING_HOURS = '8 AM to 8 PM';
export const OPENS_AT = '8 AM';
export const DELIVERY_PROMISE = 'within 2 hours';

const DELHI_OFFSET_MS = 5.5 * 60 * 60 * 1000;

/** Uses Delhi time, wherever the customer's phone thinks it is. */
export const isKitchenOpen = (now = Date.now()) => {
  const hour = new Date(now + DELHI_OFFSET_MS).getUTCHours();
  return hour >= OPEN_HOUR && hour < CLOSE_HOUR;
};
