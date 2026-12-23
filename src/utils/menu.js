import menuData from '../../NOVAPETS_MENU.json';
import { getPromoDiscountAmount, getPromoPrice } from './promoPricing';

export const CART_KEY = 'novapets-cart';

export const CATEGORIES = [
  { id: 'chicken_bowls', name: 'Chicken', image: 'chicken_classic_rice' },
  { id: 'mutton_bowls', name: 'Mutton', image: 'mutton_classic_rice' },
  { id: 'fish_bowls', name: 'Fish', image: 'fish_salmon_premium_coat' },
  { id: 'egg_bowls', name: 'Egg', image: 'egg_scrambled_rice' },
  { id: 'paneer_tofu_bowls', name: 'Paneer', image: 'paneer_beans' },
  { id: 'veggie_bowls', name: 'Veggie', image: 'veg_mixed_comfort' }
];

// The bowls shown before anyone picks a category or searches
const FAVOURITES = [
  'chicken_classic_rice',
  'mutton_beans_power',
  'fish_salmon_premium_coat',
  'paneer_rice',
  'chicken_pumpkin_comfort',
  'egg_scrambled_rice',
  'fish_basa_gentle',
  'veg_mixed_comfort'
];

export const SIZES = [
  { id: 'XS', name: 'First taste' },
  { id: 'S', name: 'Light meal' },
  { id: 'M', name: 'Daily meal' },
  { id: 'L', name: 'Big appetite' }
].map((size) => ({ ...size, grams: menuData.size_model.sizes[size.id].grams }));

const ALL_BOWLS = menuData.categories.flatMap((category) => {
  const items = category.subgroups ? category.subgroups.flatMap((group) => group.items) : category.items || [];
  return items.map((item) => ({ ...item, categoryId: category.id, image: `/images/menu-items/${item.id}.jpg` }));
});

export const findBowls = (categoryId, search) => {
  const words = search.trim().toLowerCase().split(/\s+/).filter(Boolean);

  if (words.length) {
    return ALL_BOWLS.filter((item) => {
      const text = `${item.name} ${item.description}`.toLowerCase();
      return words.every((word) => text.includes(word));
    });
  }

  if (categoryId) return ALL_BOWLS.filter((item) => item.categoryId === categoryId);
  return FAVOURITES.map((id) => ALL_BOWLS.find((item) => item.id === id)).filter(Boolean);
};

// The offer covers every size except the 100 g first taste, as in the cart
export const bowlPrice = (item, size) => {
  const full = (item.prices || item.veg_only?.prices)?.[size];
  if (full === undefined) return null;
  return { full, now: size === 'XS' ? full : getPromoPrice(full) };
};

// The same shape that the menu page puts in the cart
export const toCartItem = (item, size) => {
  const info = menuData.size_model.sizes[size];
  const { full } = bowlPrice(item, size);

  return {
    categoryId: item.categoryId,
    itemId: item.id,
    name: item.name,
    displayName: item.name,
    description: item.description,
    size,
    sizeLabel: info.label,
    price: full,
    basePrice: full,
    topperPrice: 0,
    quantity: 1,
    toppers: { eggs: 0, fruit: false },
    selections: { protein: { type: item.name, grams: 0 } },
    displaySize: `${info.label} (${info.grams}g)`,
    menuItem: true,
    macros: { protein_g: (item.protein_g || item.veg_only?.protein_g)?.[size] || 0, carbs: 0, fats: 0, calories: 0 }
  };
};

const isPlain = (entry, itemId, size) =>
  entry.itemId === itemId && entry.size === size && !entry.topperPrice;

export const countInCart = (cart, itemId, size) =>
  cart.reduce((sum, entry) => (isPlain(entry, itemId, size) ? sum + (entry.quantity || 1) : sum), 0);

export const addToCart = (cart, item, size) => {
  const index = cart.findIndex((entry) => isPlain(entry, item.id, size));
  if (index === -1) return [...cart, toCartItem(item, size)];
  return cart.map((entry, i) => (i === index ? { ...entry, quantity: (entry.quantity || 1) + 1 } : entry));
};

export const removeFromCart = (cart, itemId, size) => {
  const index = cart.findIndex((entry) => isPlain(entry, itemId, size));
  if (index === -1) return cart;
  if ((cart[index].quantity || 1) <= 1) return cart.filter((_, i) => i !== index);
  return cart.map((entry, i) => (i === index ? { ...entry, quantity: entry.quantity - 1 } : entry));
};

// Works out the total the way the cart itself does
export const cartSummary = (cart) => {
  const quantity = (entry) => entry.quantity || 1;
  const sum = (entries) => entries.reduce((total, entry) => total + entry.price * quantity(entry), 0);
  const discount = getPromoDiscountAmount(sum(cart.filter((entry) => entry.size !== 'XS')));
  return { count: cart.reduce((total, entry) => total + quantity(entry), 0), total: sum(cart) - discount };
};
