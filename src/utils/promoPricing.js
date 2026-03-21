export const BOWL_PROMO_PERCENT = 30;
const BOWL_PROMO_FACTOR = (100 - BOWL_PROMO_PERCENT) / 100;

export const roundCurrency = (amount) => Math.round(amount);

export const getPromoDiscountAmount = (amount) => roundCurrency(amount * (BOWL_PROMO_PERCENT / 100));

export const getPromoPrice = (amount) => {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  return Math.max(0, roundCurrency(safeAmount * BOWL_PROMO_FACTOR));
};
