import { useState } from 'react';
import ingredientMacros from '../data/ingredientMacros';
import { getDeliveryWindow, generateWhatsAppMessage, getWhatsAppURL } from '../utils/foodCalculations';
import { BOWL_PROMO_PERCENT, getPromoDiscountAmount } from '../utils/promoPricing';
import './OrderModal.css';

function OrderModal({ cartItems, onClose, onOrderComplete }) {
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [pincode, setPincode] = useState('');
  const [deliveryTime, setDeliveryTime] = useState('lunch');
  const [deliveryWindow, setDeliveryWindow] = useState(null);
  const [showWhatsApp, setShowWhatsApp] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [expandedItems, setExpandedItems] = useState({});

  const getQuantity = (item) => {
    const qty = Number(item.quantity);
    return Number.isFinite(qty) && qty > 0 ? qty : 1;
  };

  // Calculate totals
  const subtotalPrice = cartItems.reduce((sum, item) => sum + (item.price * getQuantity(item)), 0);
  // Only apply promo to non-XS items
  const promoEligibleSubtotal = cartItems.reduce((sum, item) => {
    if (item.size === 'XS') return sum;
    return sum + (item.price * getQuantity(item));
  }, 0);
  const hasPromoEligibleItems = promoEligibleSubtotal > 0;
  const promoDiscount = getPromoDiscountAmount(promoEligibleSubtotal);
  const discountedFoodTotal = subtotalPrice - promoDiscount;
  const totalProtein = cartItems.reduce((sum, item) => sum + ((item.macros?.protein_g || 0) * getQuantity(item)), 0);
  const totalItems = cartItems.reduce((sum, item) => sum + getQuantity(item), 0);

  // Calculate delivery fee based on location and order amount
  const calculateDeliveryFee = () => {
    if (!deliveryWindow) return 0;
    
    // South Delhi: FREE above ₹100, ₹60 below ₹100
    if (deliveryWindow.isSouthDelhi) {
      return subtotalPrice < 100 ? 60 : 0;
    }
    
    // Outside South Delhi:
    if (subtotalPrice >= 500) return 0; // FREE above ₹500
    if (subtotalPrice < 200) return 60;  // ₹60 under ₹200
    return 40; // ₹40 between ₹200-500
  };

  const deliveryFee = calculateDeliveryFee();
  const finalTotal = discountedFoodTotal + deliveryFee;

  const getProteinLabel = (type) => {
    const categories = ['proteins', 'fish', 'eggs'];

    for (let index = 0; index < categories.length; index += 1) {
      const category = categories[index];
      if (ingredientMacros[category] && ingredientMacros[category][type]) {
        return ingredientMacros[category][type].label;
      }
    }

    return type;
  };

  const getBaseLabel = (type) => ingredientMacros.bases[type]?.label || type;

  const toggleExpandedItem = (index) => {
    setExpandedItems((prev) => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  const getReviewMeta = (item, quantity) => {
    const parts = [];

    if (quantity > 1) {
      parts.push(`Qty ${quantity}`);
    }

    if (item.menuItem) {
      if (item.displaySize) {
        parts.push(item.displaySize);
      }
    } else if (item.tier?.label) {
      parts.push(item.tier.label);
    }

    if (item.macros?.protein_g > 0) {
      const protein = Math.round((item.macros.protein_g * quantity) * 10) / 10;
      parts.push(`${protein}g protein`);
    }

    return parts.join(' · ');
  };

  const handlePincodeChange = (value) => {
    // Only allow numeric input
    const numericValue = value.replace(/\D/g, '');
    setPincode(numericValue);

    // Clear pincode error if typing
    if (errors.pincode) {
      setErrors(prev => ({ ...prev, pincode: null }));
    }

    // Auto-calculate delivery window if pincode is valid (6 digits)
    if (numericValue.length === 6) {
      const window = getDeliveryWindow(numericValue, deliveryTime);
      setDeliveryWindow(window);
      
      // Show error if pincode is not in Delhi
      if (!window.isValid) {
        setErrors(prev => ({ ...prev, pincode: window.error }));
      }
    } else {
      setDeliveryWindow(null);
    }
  };

  const handleDeliveryTimeChange = (time) => {
    setDeliveryTime(time);

    // Recalculate window if pincode is already entered
    if (pincode.length === 6) {
      const window = getDeliveryWindow(pincode, time);
      setDeliveryWindow(window);
    }
  };

  const handleContinueToWhatsApp = () => {
    // Validate all fields
    const newErrors = {};

    if (!name.trim()) {
      newErrors.name = 'Please enter your name';
    }

    if (!address.trim()) {
      newErrors.address = 'Please enter delivery address';
    }

    if (pincode.length !== 6) {
      newErrors.pincode = 'Please enter a valid 6-digit pincode';
    } else if (!deliveryWindow || !deliveryWindow.isValid) {
      newErrors.pincode = deliveryWindow?.error || 'Invalid pincode for delivery';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setShowWhatsApp(true);
  };

  const handleWhatsAppClick = () => {
    setIsSubmitting(true);

    const completeOrderData = {
      cartItems,
      name,
      address,
      pincode,
      deliveryTime,
      deliveryWindow,
      totalPrice: subtotalPrice
    };

    const message = generateWhatsAppMessage(completeOrderData);
    const whatsappURL = getWhatsAppURL(message);

    // Create a temporary anchor element and click it - most reliable method
    const link = document.createElement('a');
    link.href = whatsappURL;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Small delay before completing order
    setTimeout(() => {
      setIsSubmitting(false);
      if (onOrderComplete) {
        onOrderComplete();
      }
    }, 800);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content order-modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close modal">×</button>

        {!showWhatsApp ? (
          <>
            <div className="modal-header">
              <h2>📋 Order Details</h2>
              <p>Please provide your delivery information</p>
            </div>

            <div className="modal-body">
              {/* Name Input */}
              <div className="form-section">
                <label htmlFor="customer-name">Name *</label>
                <input
                  id="customer-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors(prev => ({ ...prev, name: null }));
                  }}
                  placeholder="Pet parent's name"
                  className={`form-input ${errors.name ? 'input-error' : ''}`}
                />
                {errors.name && <p className="error-message">{errors.name}</p>}
              </div>

              {/* Address Input */}
              <div className="form-section">
                <label htmlFor="delivery-address">Delivery Address *</label>
                <textarea
                  id="delivery-address"
                  value={address}
                  onChange={(e) => {
                    setAddress(e.target.value);
                    if (errors.address) setErrors(prev => ({ ...prev, address: null }));
                  }}
                  placeholder="House / Flat No, Street, Area, Landmark"
                  rows="3"
                  className={`form-textarea ${errors.address ? 'input-error' : ''}`}
                />
                {errors.address && <p className="error-message">{errors.address}</p>}
              </div>

              {/* Pincode Input */}
              <div className="form-section">
                <label htmlFor="pincode">Pincode *</label>
                <input
                  id="pincode"
                  type="text"
                  inputMode="numeric"
                  value={pincode}
                  onChange={(e) => handlePincodeChange(e.target.value)}
                  placeholder="Enter 6-digit pincode"
                  maxLength="6"
                  className={`form-input ${errors.pincode ? 'input-error' : ''}`}
                />
                {errors.pincode && <p className="error-message">{errors.pincode}</p>}
                {pincode.length === 6 && deliveryWindow && !errors.pincode && (
                  <p className="pincode-status">
                    {deliveryWindow.isSouthDelhi ? (
                      <span className="status-success">✓ South Delhi - 2hr delivery available</span>
                    ) : (
                      <span className="status-info">✓ Outside South Delhi - 4hr delivery window</span>
                    )}
                  </p>
                )}
              </div>

              {/* Delivery Time Selection */}
              <div className="form-section">
                <label>Meal Slot *</label>
                <div className="delivery-time-options">
                  <button
                    onClick={() => {
                      handleDeliveryTimeChange('lunch');
                      if (errors.deliveryTime) setErrors(prev => ({ ...prev, deliveryTime: null }));
                    }}
                    className={`time-option ${deliveryTime === 'lunch' ? 'active' : ''} ${errors.deliveryTime ? 'input-error' : ''}`}
                  >
                    <span className="time-icon">🌞</span>
                    <span className="time-label">Lunch (12–3 PM)</span>
                  </button>

                  <button
                    onClick={() => {
                      handleDeliveryTimeChange('dinner');
                      if (errors.deliveryTime) setErrors(prev => ({ ...prev, deliveryTime: null }));
                    }}
                    className={`time-option ${deliveryTime === 'dinner' ? 'active' : ''} ${errors.deliveryTime ? 'input-error' : ''}`}
                  >
                    <span className="time-icon">🌙</span>
                    <span className="time-label">Dinner (6–9 PM)</span>
                  </button>
                </div>
                {errors.deliveryTime && <p className="error-message">{errors.deliveryTime}</p>}
              </div>

              <div className="order-review-section">
                <div className="review-section-header">
                  <h4>Review Your Items</h4>
                  <span>{totalItems} {totalItems === 1 ? 'item' : 'items'}</span>
                </div>
                <div className="review-items">
                  {cartItems.map((item, index) => {
                    const quantity = getQuantity(item);
                    const linePrice = item.price * quantity;
                    const isExpanded = expandedItems[index] ?? (cartItems.length === 1);
                    const hasDetails = item.menuItem
                      ? !!item.description || !!(item.toppers && (item.toppers.eggs > 0 || item.toppers.fruit))
                      : !!(item.selections.proteins?.length || item.selections.protein?.type)
                        || !!(item.selections.base?.type && item.selections.base?.grams > 0)
                        || !!(item.selections.vegetables && item.selections.vegetables.length > 0)
                        || !!(item.selections.toppers?.broth_ml > 0)
                        || !!item.selections.toppers?.butter;

                    return (
                      <div className="review-item-card" key={`${item.displayName || item.name}-${index}`}>
                        <div className="review-item-main">
                          <div className="review-item-copy">
                            <h5>{quantity > 1 ? `${quantity} x ${item.displayName || item.name}` : (item.displayName || item.name)}</h5>
                            <p>{getReviewMeta(item, quantity)}</p>
                          </div>
                          <div className="review-item-price">₹{linePrice}</div>
                        </div>

                        {hasDetails && (
                          <button
                            type="button"
                            className="review-item-toggle"
                            onClick={() => toggleExpandedItem(index)}
                            aria-expanded={isExpanded}
                          >
                            {isExpanded ? 'Hide details' : 'View details'}
                          </button>
                        )}

                        {isExpanded && (
                          <div className="review-item-details">
                            {item.menuItem ? (
                              <>
                                {item.description && <p className="review-item-description">{item.description}</p>}
                                <div className="review-detail-row">
                                  <span>Base bowl</span>
                                  <span>₹{item.basePrice}</span>
                                </div>
                                {item.toppers && (item.toppers.eggs > 0 || item.toppers.fruit) && (
                                  <div className="review-detail-row">
                                    <span>Toppers</span>
                                    <span>
                                      {item.toppers.eggs > 0 && `${item.toppers.eggs}x Egg${item.toppers.eggs > 1 ? 's' : ''}`}
                                      {item.toppers.eggs > 0 && item.toppers.fruit && ', '}
                                      {item.toppers.fruit && 'Fruit'}
                                      {' '}· ₹{item.topperPrice || 0}
                                    </span>
                                  </div>
                                )}
                              </>
                            ) : (
                              <>
                                {item.selections.proteins && item.selections.proteins.length > 0 ? (
                                  <div className="review-detail-row">
                                    <span>Proteins</span>
                                    <span>
                                      {item.selections.proteins.map((protein, proteinIndex) => (
                                        <span key={proteinIndex}>
                                          {getProteinLabel(protein.type)} ({protein.grams}g)
                                          {proteinIndex < item.selections.proteins.length - 1 ? ', ' : ''}
                                        </span>
                                      ))}
                                    </span>
                                  </div>
                                ) : item.selections.protein?.type ? (
                                  <div className="review-detail-row">
                                    <span>Protein</span>
                                    <span>{getProteinLabel(item.selections.protein.type)} ({item.selections.protein.grams}g)</span>
                                  </div>
                                ) : null}

                                {item.selections.base?.type && item.selections.base?.grams > 0 && (
                                  <div className="review-detail-row">
                                    <span>Base</span>
                                    <span>{getBaseLabel(item.selections.base.type)} ({item.selections.base.grams}g)</span>
                                  </div>
                                )}

                                {item.selections.vegetables && item.selections.vegetables.length > 0 && (
                                  <div className="review-detail-row">
                                    <span>Veggies</span>
                                    <span>{item.selections.vegetables.map((veg) => `${veg.grams}g`).join(', ')}</span>
                                  </div>
                                )}

                                {item.selections.toppers?.broth_ml > 0 && (
                                  <div className="review-detail-row">
                                    <span>Broth</span>
                                    <span>{item.selections.toppers.broth_ml}ml</span>
                                  </div>
                                )}

                                {item.selections.toppers?.butter && (
                                  <div className="review-detail-row">
                                    <span>Butter</span>
                                    <span>Yes</span>
                                  </div>
                                )}
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Order Summary */}
              <div className="order-summary-section">
                <h4>Order Summary</h4>
                <div className="summary-items">
                  <div className="summary-row">
                    <span>Total Items</span>
                    <span>{totalItems}</span>
                  </div>
                  <div className="summary-row">
                    <span>Total Protein</span>
                    <span>{Math.round(totalProtein * 10) / 10}g</span>
                  </div>
                  <div className="summary-row">
                    <span>Bowls Subtotal</span>
                    <span>₹{subtotalPrice}</span>
                  </div>
                  {hasPromoEligibleItems ? (
                    <>
                      <div className="summary-row">
                        <span>Promo ({BOWL_PROMO_PERCENT}% OFF)</span>
                        <span>-₹{promoDiscount}</span>
                      </div>
                      <div className="summary-row">
                        <span>Food Total</span>
                        <span>₹{discountedFoodTotal}</span>
                      </div>
                    </>
                  ) : (
                    <div className="summary-note">
                      <small>Promo is not applicable on XS bowls.</small>
                    </div>
                  )}
                  {deliveryWindow && (
                    <div className="summary-row">
                      <span>Delivery Fee</span>
                      <span>{deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}</span>
                    </div>
                  )}
                  {deliveryWindow && deliveryWindow.isSouthDelhi && deliveryFee > 0 && (
                    <div className="summary-note">
                      <small>💡 Delivery free above ₹100</small>
                    </div>
                  )}
                  {deliveryWindow && !deliveryWindow.isSouthDelhi && deliveryFee > 0 && (
                    <div className="summary-note">
                      <small>💡 Delivery free above ₹500</small>
                    </div>
                  )}
                  {deliveryWindow && (
                    <div className="summary-row total">
                      <span>Total Payable</span>
                      <span>₹{finalTotal}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button
                onClick={handleContinueToWhatsApp}
                className="btn btn-primary continue-btn"
              >
                Confirm & Continue to WhatsApp →
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="modal-header">
              <h2>✅ Ready to Order!</h2>
              <p>Click below to send your order via WhatsApp</p>
            </div>

            <div className="modal-body">
              <div className="whatsapp-preview">
                <h4>Your order details will be sent to NovaPets</h4>
                <div className="preview-card">
                  <p><strong>Delivery:</strong> {deliveryWindow.window}</p>
                  <p><strong>Location:</strong> {pincode} {deliveryWindow.isSouthDelhi ? '(South Delhi)' : ''}</p>
                  <p><strong>Total Items:</strong> {totalItems}</p>
                  <p><strong>Total Protein:</strong> {Math.round(totalProtein * 10) / 10}g</p>
                  <p><strong>Bowls Subtotal:</strong> ₹{subtotalPrice}</p>
                  {hasPromoEligibleItems ? (
                    <p><strong>Promo ({BOWL_PROMO_PERCENT}% OFF):</strong> -₹{promoDiscount}</p>
                  ) : (
                    <p><strong>Promo:</strong> Not applicable on XS bowls</p>
                  )}
                  <p><strong>Total Amount:</strong> ₹{finalTotal}</p>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button onClick={() => setShowWhatsApp(false)} className="btn btn-ghost" disabled={isSubmitting}>
                ← Back
              </button>
              <button onClick={handleWhatsAppClick} className="btn btn-primary whatsapp-btn" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <span className="spinner"></span>
                    Sending...
                  </>
                ) : (
                  <>
                    <span className="whatsapp-icon">📱</span>
                    Send via WhatsApp
                  </>
                )}
              </button>
              
              {/* Fallback direct link for mobile */}
              <a 
                href={getWhatsAppURL(generateWhatsAppMessage({
                  cartItems,
                  name,
                  address,
                  pincode,
                  deliveryTime,
                  deliveryWindow,
                  totalPrice: subtotalPrice
                }))}
                target="_blank"
                rel="noopener noreferrer"
                className="whatsapp-fallback-link"
              >
                Or tap here if button doesn't work
              </a>
            </div>
          </>
        )}
      </div>
    </div>
  );

}
export default OrderModal;
