import ingredientMacros from '../data/ingredientMacros';
import proteinTiers from '../data/proteinTiers';
import southDelhiPincodes from '../data/southDelhiPincodes';
import proteinMultipliers from '../data/proteinMultipliers';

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

  // Calculate protein contribution
  if (selections.protein?.type && selections.protein?.grams) {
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

/**
 * Calculate total price using variable pricing
 * Price = (protein_grams / 100) × base_rate × protein_multiplier + base_price + add-ons
 * @param {String} proteinType - Type of protein (e.g., "chicken_leg", "salmon")
 * @param {Number} proteinGrams - Grams of protein
 * @param {Object} toppers - { broth_ml, butter }
 * @param {Number} baseGrams - Grams of base (rice, etc.) - optional
 * @param {Number} vegGrams - Total grams of vegetables - optional
 * @returns {Number} - Total price
 */
export const calculatePrice = (proteinType, proteinGrams, toppers = {}, baseGrams = 0, vegGrams = 0) => {
  // Get protein multiplier
  const multiplier = proteinMultipliers.multipliers[proteinType]?.multiplier || 1.0;
  const baseRate = proteinMultipliers.base_rate;

  // Calculate protein price: (grams / 100) × base_rate × multiplier
  let totalPrice = (proteinGrams / 100) * baseRate * multiplier;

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
 * @returns {Object} - { isSouthDelhi: boolean, window: "11am-1pm"|"6pm-8pm"|"1pm-3pm"|"8pm-10pm" }
 */
export const getDeliveryWindow = (pincode, deliveryTime) => {
  const pincodeNum = parseInt(pincode);
  const isSouthDelhi = southDelhiPincodes.includes(pincodeNum);

  let window = '';

  if (deliveryTime === 'lunch') {
    window = isSouthDelhi ? '11am-1pm' : '1pm-3pm';
  } else if (deliveryTime === 'dinner') {
    window = isSouthDelhi ? '6pm-8pm' : '8pm-10pm';
  }

  return {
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
    pincode,
    deliveryTime,
    deliveryWindow
  } = orderData;

  let message = `🐾 *NovaPets Food Order*\n\n`;

  // Order Items
  message += `*Your Order (${cartItems.length} ${cartItems.length === 1 ? 'item' : 'items'}):*\n\n`;

  cartItems.forEach((item, index) => {
    message += `*Meal #${index + 1}* - ${item.tier.label}\n`;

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

    message += `Protein: ${item.macros.protein_g}g | ₹${item.price}\n\n`;
  });

  // Order Summary
  const totalPrice = cartItems.reduce((sum, item) => sum + item.price, 0);
  const totalProtein = cartItems.reduce((sum, item) => sum + item.macros.protein_g, 0);

  message += `*Order Summary:*\n`;
  message += `• Total Items: ${cartItems.length}\n`;
  message += `• Total Protein: ${Math.round(totalProtein * 10) / 10}g\n`;
  message += `• Total Amount: ₹${totalPrice}\n`;
  message += `\n`;

  // Delivery
  message += `*Delivery Details:*\n`;
  message += `• Pincode: ${pincode}${deliveryWindow.isSouthDelhi ? ' (South Delhi)' : ''}\n`;
  message += `• Time Slot: ${deliveryTime === 'lunch' ? 'Lunch' : 'Dinner'}\n`;
  message += `• Window: ${deliveryWindow.window}\n`;
  message += `\n`;

  message += `Please confirm this order. Thank you! 🙏`;

  return message;
};

/**
 * Get WhatsApp URL with pre-filled message
 * @param {String} message - Message to send
 * @param {String} phoneNumber - WhatsApp number (default: NovaPets)
 * @returns {String} - WhatsApp URL
 */
export const getWhatsAppURL = (message, phoneNumber = '919650760614') => {
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
};
