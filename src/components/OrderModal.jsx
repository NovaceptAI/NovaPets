import { useState } from 'react';
import { getDeliveryWindow, generateWhatsAppMessage, getWhatsAppURL } from '../utils/foodCalculations';
import './OrderModal.css';

function OrderModal({ cartItems, onClose, onOrderComplete }) {
  const [pincode, setPincode] = useState('');
  const [deliveryTime, setDeliveryTime] = useState('lunch');
  const [deliveryWindow, setDeliveryWindow] = useState(null);
  const [showWhatsApp, setShowWhatsApp] = useState(false);

  // Calculate totals
  const totalPrice = cartItems.reduce((sum, item) => sum + item.price, 0);
  const totalProtein = cartItems.reduce((sum, item) => sum + item.macros.protein_g, 0);

  const handlePincodeChange = (value) => {
    setPincode(value);

    // Auto-calculate delivery window if pincode is valid (6 digits)
    if (value.length === 6) {
      const window = getDeliveryWindow(value, deliveryTime);
      setDeliveryWindow(window);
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
    if (pincode.length === 6 && deliveryWindow) {
      setShowWhatsApp(true);
    }
  };

  const handleWhatsAppClick = () => {
    const completeOrderData = {
      cartItems,
      pincode,
      deliveryTime,
      deliveryWindow
    };

    const message = generateWhatsAppMessage(completeOrderData);
    const whatsappURL = getWhatsAppURL(message);

    window.open(whatsappURL, '_blank');

    // Call onOrderComplete after opening WhatsApp
    if (onOrderComplete) {
      onOrderComplete();
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content order-modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close modal">×</button>

        {!showWhatsApp ? (
          <>
            <div className="modal-header">
              <h2>📍 Delivery Details</h2>
              <p>Enter your pincode and preferred delivery time</p>
            </div>

            <div className="modal-body">
              {/* Pincode Input */}
              <div className="form-section">
                <label htmlFor="pincode">Your Pincode</label>
                <input
                  id="pincode"
                  type="text"
                  value={pincode}
                  onChange={(e) => handlePincodeChange(e.target.value)}
                  placeholder="Enter 6-digit pincode"
                  maxLength="6"
                  className="pincode-input"
                />
                {pincode.length === 6 && deliveryWindow && (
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
                <label>Preferred Delivery Time</label>
                <div className="delivery-time-options">
                  <button
                    onClick={() => handleDeliveryTimeChange('lunch')}
                    className={`time-option ${deliveryTime === 'lunch' ? 'active' : ''}`}
                  >
                    <span className="time-icon">🌞</span>
                    <span className="time-label">Lunch</span>
                    {deliveryWindow && (
                      <span className="time-window">
                        {deliveryWindow.isSouthDelhi ? '11am-1pm' : '1pm-3pm'}
                      </span>
                    )}
                  </button>

                  <button
                    onClick={() => handleDeliveryTimeChange('dinner')}
                    className={`time-option ${deliveryTime === 'dinner' ? 'active' : ''}`}
                  >
                    <span className="time-icon">🌙</span>
                    <span className="time-label">Dinner</span>
                    {deliveryWindow && (
                      <span className="time-window">
                        {deliveryWindow.isSouthDelhi ? '6pm-8pm' : '8pm-10pm'}
                      </span>
                    )}
                  </button>
                </div>
              </div>

              {/* Delivery Window Display */}
              {deliveryWindow && (
                <div className="delivery-window-card">
                  <div className="window-icon">⏰</div>
                  <div className="window-info">
                    <h4>Your Delivery Window</h4>
                    <p className="window-time">{deliveryWindow.window}</p>
                    <p className="window-note">
                      {deliveryWindow.isSouthDelhi
                        ? 'Fresh meals delivered within 2 hours in South Delhi'
                        : 'Fresh meals delivered within 4 hours outside South Delhi'}
                    </p>
                  </div>
                </div>
              )}

              {/* Order Summary */}
              <div className="order-summary-section">
                <h4>Order Summary</h4>
                <div className="summary-items">
                  <div className="summary-row">
                    <span>Total Items</span>
                    <span>{cartItems.length}</span>
                  </div>
                  <div className="summary-row">
                    <span>Total Protein</span>
                    <span>{Math.round(totalProtein * 10) / 10}g</span>
                  </div>
                  <div className="summary-row total">
                    <span>Total Amount</span>
                    <span>₹{totalPrice}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button
                onClick={handleContinueToWhatsApp}
                disabled={pincode.length !== 6 || !deliveryWindow}
                className="btn btn-primary continue-btn"
              >
                Continue to WhatsApp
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
              <button onClick={() => setShowWhatsApp(false)} className="btn btn-ghost">
                ← Back
              </button>
              <button onClick={handleWhatsAppClick} className="btn btn-primary whatsapp-btn">
                <span className="whatsapp-icon">📱</span>
                Send via WhatsApp
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default OrderModal;
