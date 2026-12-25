import { useEffect, useRef, useState } from 'react';
import ingredientMacros from '../data/ingredientMacros';
import { checkPincode, generateWhatsAppMessage, getWhatsAppURL } from '../utils/foodCalculations';
import { checkPayment, createOnlineOrder, loadPaymentConfig, openCheckout } from '../utils/onlinePayment';
import { DELIVERY_PROMISE, OPENING_HOURS } from '../data/delivery';
import { useKitchenOpen } from '../utils/useKitchenOpen';
import PaymentResult from './PaymentResult';
import './OrderModal.css';

// How long an unpaid order can be reopened instead of making a new one
const REUSE_ORDER_MS = 10 * 60 * 1000;

function OrderModal({ cartItems, onClose, onOrderComplete }) {
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [pincode, setPincode] = useState('');
  const [deliveryArea, setDeliveryArea] = useState(null);
  const [showWhatsApp, setShowWhatsApp] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [expandedItems, setExpandedItems] = useState({});

  // Online payment. paymentConfig stays null when it isn't on offer.
  const [paymentConfig, setPaymentConfig] = useState(null);
  const [phone, setPhone] = useState('');
  const [isPaying, setIsPaying] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const [paymentResult, setPaymentResult] = useState(null);
  const unpaidOrder = useRef(null);

  const isOpen = useKitchenOpen();
  // Test payments work at any hour
  const canPayNow = isOpen || paymentConfig?.test_mode;

  useEffect(() => {
    let isMounted = true;
    loadPaymentConfig().then((config) => {
      if (isMounted) setPaymentConfig(config);
    });
    return () => { isMounted = false; };
  }, []);

  const getQuantity = (item) => {
    const qty = Number(item.quantity);
    return Number.isFinite(qty) && qty > 0 ? qty : 1;
  };

  // Calculate totals
  const subtotalPrice = cartItems.reduce((sum, item) => sum + (item.price * getQuantity(item)), 0);
  const totalProtein = cartItems.reduce((sum, item) => sum + ((item.macros?.protein_g || 0) * getQuantity(item)), 0);
  const totalItems = cartItems.reduce((sum, item) => sum + getQuantity(item), 0);

  // Calculate delivery fee based on location and order amount
  const calculateDeliveryFee = () => {
    if (!deliveryArea) return 0;
    
    // South Delhi: FREE above ₹100, ₹60 below ₹100
    if (deliveryArea.isSouthDelhi) {
      return subtotalPrice < 100 ? 60 : 0;
    }
    
    // Outside South Delhi:
    if (subtotalPrice >= 500) return 0; // FREE above ₹500
    if (subtotalPrice < 200) return 60;  // ₹60 under ₹200
    return 40; // ₹40 between ₹200-500
  };

  const deliveryFee = calculateDeliveryFee();
  const finalTotal = subtotalPrice + deliveryFee;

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

    // Check the area once the pincode is complete
    if (numericValue.length === 6) {
      const area = checkPincode(numericValue);
      setDeliveryArea(area);

      if (!area.isValid) {
        setErrors(prev => ({ ...prev, pincode: area.error }));
      }
    } else {
      setDeliveryArea(null);
    }
  };

  const findErrors = () => {
    const newErrors = {};

    if (!name.trim()) {
      newErrors.name = 'Please enter your name';
    }

    if (!address.trim()) {
      newErrors.address = 'Please enter delivery address';
    }

    if (pincode.length !== 6) {
      newErrors.pincode = 'Please enter a valid 6-digit pincode';
    } else if (!deliveryArea || !deliveryArea.isValid) {
      newErrors.pincode = deliveryArea?.error || 'Invalid pincode for delivery';
    }

    return newErrors;
  };

  // The buttons are at the bottom, so bring the first problem into view
  const showErrors = (newErrors) => {
    setErrors(newErrors);
    requestAnimationFrame(() => {
      const field = document.querySelector('.order-modal .input-error');
      field?.focus({ preventScroll: true });
      field?.scrollIntoView({ block: 'center' });
    });
  };

  const handleContinueToWhatsApp = () => {
    const newErrors = findErrors();
    if (Object.keys(newErrors).length > 0) {
      showErrors(newErrors);
      return;
    }

    setShowWhatsApp(true);
  };

  const phoneDigits = phone.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');

  const handlePayOnline = async () => {
    const newErrors = findErrors();
    if (!/^[6-9]\d{9}$/.test(phoneDigits)) {
      newErrors.phone = 'Please enter a valid 10-digit mobile number';
    }
    if (Object.keys(newErrors).length > 0) {
      showErrors(newErrors);
      return;
    }

    const details = {
      customer: { name: name.trim(), phone: phoneDigits, address: address.trim(), pincode },
      expectedTotal: finalTotal,
      cartItems
    };

    setPaymentError('');
    setIsPaying(true);
    try {
      // Paying again for the same details reopens the same order, so nobody pays twice
      const key = JSON.stringify(details);
      const last = unpaidOrder.current;
      const isSame = last && last.key === key && Date.now() - last.madeAt < REUSE_ORDER_MS;
      const { order, payment } = isSame ? last : await createOnlineOrder(details);
      if (!isSame) unpaidOrder.current = { key, order, payment, madeAt: Date.now() };

      const proof = await openCheckout({ order, payment, name: details.customer.name, phone: phoneDigits });
      const status = await checkPayment(payment.razorpay_order_id, proof || {});

      if (proof || status?.paid || status?.in_progress) {
        setPaymentResult({ paid: Boolean(status?.paid), order, delivery: status?.delivery_window });
      } else {
        setPaymentError(
          `You closed the payment window, so this order isn\u2019t paid. If money has left your account, don\u2019t pay again. Message us with order number ${order.public_order_id}.`
        );
      }
    } catch (error) {
      setPaymentError(error.message);
    } finally {
      setIsPaying(false);
    }
  };

  // Closing the form after paying also empties the cart, so it can't be ordered twice
  const handleClose = () => {
    if (isPaying) return;
    if (paymentResult && onOrderComplete) onOrderComplete();
    else onClose();
  };

  const handleWhatsAppClick = () => {
    setIsSubmitting(true);

    const completeOrderData = {
      cartItems,
      name,
      address,
      pincode,
      deliveryArea,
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
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal-content order-modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={handleClose} disabled={isPaying} aria-label="Close modal">×</button>

        {paymentResult ? (
          <PaymentResult {...paymentResult} testMode={paymentConfig?.test_mode} onDone={handleClose} />
        ) : !showWhatsApp ? (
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

              {/* Phone Input: only online orders need it, WhatsApp already gives us the number */}
              {paymentConfig && (
                <div className="form-section">
                  <label htmlFor="customer-phone">Mobile number (to pay online)</label>
                  <input
                    id="customer-phone"
                    type="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (errors.phone) setErrors(prev => ({ ...prev, phone: null }));
                    }}
                    placeholder="10-digit mobile number"
                    className={`form-input ${errors.phone ? 'input-error' : ''}`}
                  />
                  {errors.phone && <p className="error-message">{errors.phone}</p>}
                </div>
              )}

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
                {pincode.length === 6 && deliveryArea && !errors.pincode && (
                  <p className="pincode-status">
                    <span className="status-success">✓ We deliver to you {DELIVERY_PROMISE}</span>
                  </p>
                )}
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
                  {deliveryArea && (
                    <div className="summary-row">
                      <span>Delivery Fee</span>
                      <span>{deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}</span>
                    </div>
                  )}
                  {deliveryArea && deliveryArea.isSouthDelhi && deliveryFee > 0 && (
                    <div className="summary-note">
                      <small>💡 Delivery free above ₹100</small>
                    </div>
                  )}
                  {deliveryArea && !deliveryArea.isSouthDelhi && deliveryFee > 0 && (
                    <div className="summary-note">
                      <small>💡 Delivery free above ₹500</small>
                    </div>
                  )}
                  {deliveryArea && (
                    <div className="summary-row total">
                      <span>Total Payable</span>
                      <span>₹{finalTotal}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {!isOpen && (
              <p className="kitchen-closed-note" role="status">
                We take orders from {OPENING_HOURS}. Your cart is saved, so you can come back when we open.
              </p>
            )}
            {paymentConfig ? (
              <div className="modal-footer payment-footer">
                {paymentConfig.test_mode && <p className="payment-test-note">Test mode. No money will be taken.</p>}
                {paymentError && <p className="error-message" role="alert">{paymentError}</p>}
                <button type="button" onClick={handlePayOnline} disabled={isPaying || !canPayNow} className="btn btn-primary">
                  {isPaying ? 'Please wait\u2026' : deliveryArea?.isValid ? `Pay \u20b9${finalTotal} online` : 'Pay online'}
                </button>
                <button type="button" onClick={handleContinueToWhatsApp} disabled={isPaying} className="btn btn-secondary">
                  Order on WhatsApp instead
                </button>
                <p className="payment-note">
                  By paying you agree to our <a href="/terms" target="_blank">terms</a> and <a href="/refund-policy" target="_blank">refund rules</a>.
                </p>
              </div>
            ) : (
              <div className="modal-footer">
                <button
                  onClick={handleContinueToWhatsApp}
                  className="btn btn-primary continue-btn"
                >
                  Confirm & Continue to WhatsApp →
                </button>
              </div>
            )}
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
                  <p><strong>Delivery:</strong> {isOpen ? DELIVERY_PROMISE : `We take orders from ${OPENING_HOURS}. We’ll reply when we open.`}</p>
                  <p><strong>Location:</strong> {pincode} {deliveryArea.isSouthDelhi ? '(South Delhi)' : ''}</p>
                  <p><strong>Total Items:</strong> {totalItems}</p>
                  <p><strong>Total Protein:</strong> {Math.round(totalProtein * 10) / 10}g</p>
                  <p><strong>Bowls Subtotal:</strong> ₹{subtotalPrice}</p>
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
                  deliveryArea,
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
