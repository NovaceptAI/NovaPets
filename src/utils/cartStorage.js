// Cart storage utility with expiration support
// Carts expire after 24 hours to prevent stale data

const CART_EXPIRY_HOURS = 24;

/**
 * Save cart data with expiration timestamp
 * @param {string} key - Storage key
 * @param {Array} cartItems - Cart items to save
 */
export const saveCartWithExpiry = (key, cartItems) => {
  try {
    const now = new Date();
    const expiryTime = now.getTime() + (CART_EXPIRY_HOURS * 60 * 60 * 1000);
    
    const cartData = {
      items: cartItems,
      expiry: expiryTime,
      savedAt: now.toISOString()
    };
    
    localStorage.setItem(key, JSON.stringify(cartData));
  } catch (error) {
    console.error('Error saving cart to localStorage:', error);
  }
};

/**
 * Load cart data and check if it's expired
 * @param {string} key - Storage key
 * @returns {Array} - Cart items or empty array if expired
 */
export const loadCartWithExpiry = (key) => {
  try {
    const savedData = localStorage.getItem(key);
    
    if (!savedData) {
      return [];
    }
    
    const cartData = JSON.parse(savedData);
    
    // Check if cart data has the new format with expiry
    if (!cartData.expiry) {
      // Old format - migrate to new format
      const items = Array.isArray(cartData) ? cartData : [];
      saveCartWithExpiry(key, items);
      return items;
    }
    
    const now = new Date().getTime();
    
    // Check if cart has expired
    if (now > cartData.expiry) {
      console.log('Cart data expired, clearing...');
      localStorage.removeItem(key);
      return [];
    }
    
    return cartData.items || [];
  } catch (error) {
    console.error('Error loading cart from localStorage:', error);
    return [];
  }
};

/**
 * Clear expired cart data
 * @param {string} key - Storage key
 */
export const clearExpiredCart = (key) => {
  try {
    const savedData = localStorage.getItem(key);
    
    if (!savedData) {
      return;
    }
    
    const cartData = JSON.parse(savedData);
    
    if (cartData.expiry) {
      const now = new Date().getTime();
      
      if (now > cartData.expiry) {
        localStorage.removeItem(key);
        console.log('Expired cart cleared');
      }
    }
  } catch (error) {
    console.error('Error clearing expired cart:', error);
  }
};

/**
 * Get cart info including expiry time
 * @param {string} key - Storage key
 * @returns {Object} - Cart info with expiry details
 */
export const getCartInfo = (key) => {
  try {
    const savedData = localStorage.getItem(key);
    
    if (!savedData) {
      return { exists: false, items: 0, expiry: null };
    }
    
    const cartData = JSON.parse(savedData);
    
    if (!cartData.expiry) {
      return { exists: true, items: cartData.length || 0, expiry: null };
    }
    
    const now = new Date().getTime();
    const timeLeft = cartData.expiry - now;
    const hoursLeft = Math.floor(timeLeft / (60 * 60 * 1000));
    
    return {
      exists: true,
      items: cartData.items?.length || 0,
      expiry: new Date(cartData.expiry),
      hoursLeft: Math.max(0, hoursLeft),
      isExpired: timeLeft <= 0,
      savedAt: cartData.savedAt
    };
  } catch (error) {
    console.error('Error getting cart info:', error);
    return { exists: false, items: 0, expiry: null };
  }
};
