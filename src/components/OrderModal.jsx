import { useState } from 'react';
import { getDeliveryWindow, generateWhatsAppMessage, getWhatsAppURL } from '../utils/foodCalculations';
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

  const getQuantity = (item) => {
    const qty = Number(item.quantity);
    return Number.isFinite(qty) && qty > 0 ? qty : 1;
  };

  // Calculate totals
  const totalPrice = cartItems.reduce((sum, item) => sum + (item.price * getQuantity(item)), 0);
  const totalProtein = cartItems.reduce((sum, item) => sum + ((item.macros?.protein_g || 0) * getQuantity(item)), 0);
  const totalItems = cartItems.reduce((sum, item) => sum + getQuantity(item), 0);

  // Calculate delivery fee based on location and order amount
  const calculateDeliveryFee = () => {
    if (!deliveryWindow) return 0;
    
    // South Delhi: FREE above ₹100, ₹40 below ₹100
    if (deliveryWindow.isSouthDelhi) {
      return totalPrice < 100 ? 40 : 0;
    }
    
    // Outside South Delhi:
    if (totalPrice >= 500) return 0; // FREE above ₹500
    if (totalPrice < 200) return 60;  // ₹60 under ₹200
    return 40; // ₹40 between ₹200-500
  };

  const deliveryFee = calculateDeliveryFee();
  const finalTotal = totalPrice + deliveryFee;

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
      totalPrice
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
                    <span>Food Total</span>
                    <span>₹{totalPrice}</span>
                  </div>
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
                  <p><strong>Total Items:</strong> {cartItems.length}</p>
                  <p><strong>Total Protein:</strong> {Math.round(totalProtein * 10) / 10}g</p>
                  <p><strong>Total Amount:</strong> ₹{totalPrice}</p>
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
                  totalPrice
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
