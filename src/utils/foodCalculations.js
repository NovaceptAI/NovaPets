import ingredientMacros from '../data/ingredientMacros';
import proteinTiers from '../data/proteinTiers';
import southDelhiPincodes from '../data/southDelhiPincodes';
import delhiPincodes from '../data/delhiPincodes';
import proteinMultipliers from '../data/proteinMultipliers';
import { WHATSAPP_NUMBER } from '../data/contact';
import { BOWL_PROMO_PERCENT, getPromoDiscountAmount } from './promoPricing';

/**
 * Calculate total macros from selected ingredients
 * @param {Object} selections - { protein: {type, grams}, base: {type, grams}, vegetables: [{type, grams}], toppers: {broth_ml, butter} }
 * @returns {Object} - { protein_g, fat_g, carbs_g, fiber_g }
 */
export const calculateMacros = (selections) => {
  let totalProtein = 0;
  let totalFat = 0;
  let totalCarbs = 0;
  let totalFiber = 0;

  // Calculate protein contribution - support both old (protein) and new (proteins array) structure
  if (selections.proteins && Array.isArray(selections.proteins)) {
    selections.proteins.forEach(protein => {
      if (protein.type && protein.grams) {
        const proteinData = getIngredientData(protein.type);
        if (proteinData) {
          totalProtein += proteinData.protein_per_g * protein.grams;
          totalFat += proteinData.fat_per_g * protein.grams;
          totalCarbs += proteinData.carbs_per_g * protein.grams;
          totalFiber += proteinData.fiber_per_g * protein.grams;
        }
      }
    });
  } else if (selections.protein?.type && selections.protein?.grams) {
    // Backwards compatibility for old structure
    const proteinData = getIngredientData(selections.protein.type);
    if (proteinData) {
      totalProtein += proteinData.protein_per_g * selections.protein.grams;
      totalFat += proteinData.fat_per_g * selections.protein.grams;
      totalCarbs += proteinData.carbs_per_g * selections.protein.grams;
      totalFiber += proteinData.fiber_per_g * selections.protein.grams;
    }
  }

  // Calculate base contribution
  if (selections.base?.type && selections.base?.grams) {
    const baseData = getIngredientData(selections.base.type);
    if (baseData) {
      totalProtein += baseData.protein_per_g * selections.base.grams;
      totalFat += baseData.fat_per_g * selections.base.grams;
      totalCarbs += baseData.carbs_per_g * selections.base.grams;
      totalFiber += baseData.fiber_per_g * selections.base.grams;
    }
  }

  // Calculate vegetables contribution
  if (selections.vegetables && Array.isArray(selections.vegetables)) {
    selections.vegetables.forEach(veg => {
      if (veg.type && veg.grams) {
        const vegData = getIngredientData(veg.type);
        if (vegData) {
          totalProtein += vegData.protein_per_g * veg.grams;
          totalFat += vegData.fat_per_g * veg.grams;
          totalCarbs += vegData.carbs_per_g * veg.grams;
          totalFiber += vegData.fiber_per_g * veg.grams;
        }
      }
    });
  }

  // Calculate broth contribution (if any)
  if (selections.toppers?.broth_ml > 0) {
    const brothData = ingredientMacros.toppers.broth;
    totalProtein += brothData.protein_per_g * selections.toppers.broth_ml;
    totalFat += brothData.fat_per_g * selections.toppers.broth_ml;
    totalCarbs += brothData.carbs_per_g * selections.toppers.broth_ml;
    totalFiber += brothData.fiber_per_g * selections.toppers.broth_ml;
  }

  return {
    protein_g: Math.round(totalProtein * 10) / 10,
    fat_g: Math.round(totalFat * 10) / 10,
    carbs_g: Math.round(totalCarbs * 10) / 10,
    fiber_g: Math.round(totalFiber * 10) / 10
  };
};

/**
 * Get ingredient data from any category
 * @param {String} ingredientKey - e.g., "chicken_leg", "rice_white", "pumpkin"
 * @returns {Object|null} - Ingredient macro data or null
 */
const getIngredientData = (ingredientKey) => {
  // Search in all categories
  const categories = ['proteins', 'fish', 'eggs', 'bases', 'vegetables', 'toppers'];

  for (let category of categories) {
    if (ingredientMacros[category] && ingredientMacros[category][ingredientKey]) {
      return ingredientMacros[category][ingredientKey];
    }
  }

  return null;
};

/**
 * Classify protein tier based on total protein grams
 * @param {Number} proteinGrams - Total protein in grams
 * @returns {Object} - { tier: "S"|"M"|"L", label: "Tier S", price: 199 }
 */
export const classifyProteinTier = (proteinGrams) => {
  const tiers = ['S', 'M', 'L'];

  for (let tier of tiers) {
    const tierData = proteinTiers[tier];
    if (tierData && proteinGrams >= tierData.min_protein_g && proteinGrams <= tierData.max_protein_g) {
      return {
        tier,
        label: tierData.label,
        price: tierData.price
      };
    }
  }

  // Default to L if exceeds max
  return {
    tier: 'L',
    label: proteinTiers.L.label,
    price: proteinTiers.L.price
  };
};

const getProteinMultiplier = (proteinType) => (
  proteinMultipliers.multipliers[proteinType]?.multiplier || 1.0
);

const getItemQuantity = (item) => {
  const quantity = Number(item.quantity);
  return Number.isFinite(quantity) && quantity > 0 ? quantity : 1;
};

const getLinePrice = (item) => item.price * getItemQuantity(item);
const getLineProtein = (item) => (item.macros?.protein_g || 0) * getItemQuantity(item);

/**
 * Calculate total price using variable pricing
 * Price = protein_price + base_price + veg_price + add-ons
 * Supports both legacy single protein and mixed-protein pricing.
 * @param {String|Array} proteinInput - protein type string, or [{ type, grams }]
 * @param {Number} proteinGrams - Legacy single-protein grams
 * @param {Object} toppers - { broth_ml, butter }
 * @param {Number} baseGrams - Grams of base (rice, etc.) - optional
 * @param {Number} vegGrams - Total grams of vegetables - optional
 * @returns {Number} - Total price
 */
export const calculatePrice = (proteinInput, proteinGrams = 0, toppers = {}, baseGrams = 0, vegGrams = 0) => {
  const baseRate = proteinMultipliers.base_rate;
  let proteinPrice = 0;

  if (Array.isArray(proteinInput)) {
    proteinPrice = proteinInput.reduce((sum, protein) => {
      if (!protein?.type || !protein?.grams) {
        return sum;
      }
      return sum + ((protein.grams / 100) * baseRate * getProteinMultiplier(protein.type));
    }, 0);
  } else {
    const multiplier = getProteinMultiplier(proteinInput);
    proteinPrice = (proteinGrams / 100) * baseRate * multiplier;
  }

  let totalPrice = proteinPrice;

  // Base (rice, etc.): ₹1 per 25g = ₹0.04 per gram
  if (baseGrams > 0) {
    totalPrice += baseGrams * 0.04;
  }

  // Vegetables: ₹1 per 25g = ₹0.04 per gram
  if (vegGrams > 0) {
    totalPrice += vegGrams * 0.04;
  }

  // Broth is FREE now (removed pricing)

  // Butter: ₹10
  if (toppers.butter === true) {
    totalPrice += 10;
  }

  return Math.round(totalPrice);
};

/**
 * Determine delivery window based on pincode and selected time
 * @param {String|Number} pincode - User's pincode
 * @param {String} deliveryTime - "lunch" or "dinner"
 * @returns {Object} - { isValid: boolean, isSouthDelhi: boolean, window: string, error: string }
 */
export const getDeliveryWindow = (pincode, deliveryTime) => {
  const pincodeNum = parseInt(pincode);
  
  // Check if pincode is in Delhi
  const isValidDelhi = delhiPincodes.includes(pincodeNum);
  
  if (!isValidDelhi) {
    return {
      isValid: false,
      isSouthDelhi: false,
      window: '',
      error: 'Sorry, we currently deliver only within Delhi. Please enter a valid Delhi pincode.'
    };
  }
  
  const isSouthDelhi = southDelhiPincodes.includes(pincodeNum);

  let window = '';

  if (deliveryTime === 'lunch') {
    window = isSouthDelhi ? '11am-1pm' : '1pm-3pm';
  } else if (deliveryTime === 'dinner') {
    window = isSouthDelhi ? '6pm-8pm' : '8pm-10pm';
  }

  return {
    isValid: true,
    isSouthDelhi,
    window
  };
};

/**
 * Generate WhatsApp message with order details (supports multiple items)
 * @param {Object} orderData - Complete order data with cartItems array
 * @returns {String} - Formatted WhatsApp message
 */
export const generateWhatsAppMessage = (orderData) => {
  const {
    cartItems,
    name,
    address,
    pincode,
    deliveryTime,
    deliveryWindow,
    totalPrice
  } = orderData;

  let message = `🐾 *NovaPets Food Order*\n\n`;

  // Customer Details
  message += `*Customer Details:*\n`;
  message += `• Name: ${name}\n`;
  message += `• Address: ${address}\n`;
  message += `• Pincode: ${pincode}${deliveryWindow.isSouthDelhi ? ' (South Delhi)' : ''}\n`;
  message += `\n`;

  const totalItems = cartItems.reduce((sum, item) => sum + getItemQuantity(item), 0);

  // Order Items
  message += `*Your Order (${totalItems} ${totalItems === 1 ? 'item' : 'items'}):*\n\n`;

  cartItems.forEach((item, index) => {
    const quantity = getItemQuantity(item);
    const linePrice = Math.round(getLinePrice(item));
    const lineProtein = Math.round(getLineProtein(item) * 10) / 10;

    // Check if it's a menu item or custom meal
    if (item.menuItem) {
      // Menu item from NovaPets Menu
      message += `*Meal #${index + 1}* - ${item.displayName}\n`;
      message += `• Size: ${item.displaySize}\n`;
      if (quantity > 1) {
        message += `• Quantity: ${quantity}\n`;
      }
      
      if (item.description) {
        message += `• ${item.description}\n`;
      }
      
      if (item.toppers && (item.toppers.eggs > 0 || item.toppers.fruit)) {
        message += `• Toppers: `;
        if (item.toppers.eggs > 0) {
          message += `${item.toppers.eggs}x Egg${item.toppers.eggs > 1 ? 's' : ''}`;
        }
        if (item.toppers.eggs > 0 && item.toppers.fruit) {
          message += ', ';
        }
        if (item.toppers.fruit) {
          message += 'Fruit';
        }
        message += `\n`;
      }
      
      message += `Protein: ${lineProtein}g | ₹${linePrice}\n\n`;
    } else {
      // Custom meal
      message += `*Meal #${index + 1}* - ${item.tier.label}\n`;
      if (quantity > 1) {
        message += `• Quantity: ${quantity}\n`;
      }

      if (item.selections.proteins && Array.isArray(item.selections.proteins)) {
        item.selections.proteins.forEach((protein) => {
          if (protein.type && protein.grams) {
            const proteinData = getIngredientData(protein.type);
            message += `• ${proteinData?.label || protein.type}: ${protein.grams}g\n`;
          }
        });
      }

      if (item.selections.protein?.type && item.selections.protein?.grams) {
        const proteinData = getIngredientData(item.selections.protein.type);
        message += `• ${proteinData?.label || item.selections.protein.type}: ${item.selections.protein.grams}g\n`;
      }

      if (item.selections.base?.type && item.selections.base?.grams) {
        const baseData = getIngredientData(item.selections.base.type);
        message += `• ${baseData?.label || item.selections.base.type}: ${item.selections.base.grams}g\n`;
      }

      if (item.selections.vegetables && item.selections.vegetables.length > 0) {
        item.selections.vegetables.forEach(veg => {
          const vegData = getIngredientData(veg.type);
          message += `• ${vegData?.label || veg.type}: ${veg.grams}g\n`;
        });
      }

      if (item.selections.toppers?.broth_ml > 0) {
        message += `• Bone Broth: ${item.selections.toppers.broth_ml}ml\n`;
      }

      if (item.selections.toppers?.butter) {
        message += `• Butter: Yes\n`;
      }

      message += `Protein: ${lineProtein}g | ₹${linePrice}\n\n`;
    }
  });

  // Order Summary
  const computedSubtotal = Math.round(cartItems.reduce((sum, item) => sum + getLinePrice(item), 0));
  const bowlsSubtotal = typeof totalPrice === 'number' ? totalPrice : computedSubtotal;
  // Only apply promo to non-XS items
  const promoEligibleSubtotal = cartItems.reduce((sum, item) => {
    if (item.size === 'XS') return sum;
    return sum + getLinePrice(item);
  }, 0);
  const hasPromoEligibleItems = promoEligibleSubtotal > 0;
  const promoDiscount = getPromoDiscountAmount(promoEligibleSubtotal);
  const foodTotal = bowlsSubtotal - promoDiscount;
  const totalProtein = cartItems.reduce((sum, item) => sum + getLineProtein(item), 0);
  
  // Calculate delivery fee with new logic
  let deliveryFee = 0;
  if (deliveryWindow.isSouthDelhi) {
    // South Delhi: FREE above ₹100, ₹60 below ₹100
    deliveryFee = bowlsSubtotal < 100 ? 60 : 0;
  } else {
    // Outside South Delhi
    if (bowlsSubtotal >= 500) {
      deliveryFee = 0; // FREE above ₹500
    } else if (bowlsSubtotal < 200) {
      deliveryFee = 60; // ₹60 under ₹200
    } else {
      deliveryFee = 40; // ₹40 between ₹200-500
    }
  }
  const finalTotal = foodTotal + deliveryFee;

  message += `*Order Summary:*\n`;
  message += `• Total Items: ${totalItems}\n`;
  message += `• Total Protein: ${Math.round(totalProtein * 10) / 10}g\n`;
  message += `• Bowls Subtotal: ₹${bowlsSubtotal}\n`;
  if (hasPromoEligibleItems) {
    message += `• Promo (${BOWL_PROMO_PERCENT}% OFF): -₹${promoDiscount}\n`;
    message += `• Food Total: ₹${foodTotal}\n`;
  } else {
    message += `• Promo: Not applicable on XS bowls\n`;
  }
  message += `• Delivery Fee: ${deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}\n`;
  message += `• *Total Payable: ₹${finalTotal}*\n`;
  message += `\n`;

  // Delivery
  message += `*Delivery Details:*\n`;
  message += `• Time Slot: ${deliveryTime === 'lunch' ? 'Lunch (12–3 PM)' : 'Dinner (6–9 PM)'}\n`;
  message += `• Expected Window: ${deliveryWindow.window}\n`;
  message += `\n`;

  message += `Hi! I'd like to order these items. Please let me know the next steps. Thank you! 🐾`;

  return message;
};

/**
 * Get WhatsApp URL with pre-filled message
 * @param {String} message - Message to send
 * @param {String} phoneNumber - WhatsApp number (default: NovaPets)
 * @returns {String} - WhatsApp URL
 */
export const getWhatsAppURL = (message, phoneNumber = WHATSAPP_NUMBER) => {
  // Simple encoding that works better on mobile
  const encodedMessage = encodeURIComponent(message);
  
  // Always use api.whatsapp.com - works on both mobile and desktop
  return `https://api.whatsapp.com/send?phone=${phoneNumber}&text=${encodedMessage}`;
};
