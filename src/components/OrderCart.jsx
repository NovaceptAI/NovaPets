import { useState, useEffect } from 'react';
import ingredientMacros from '../data/ingredientMacros';
import './OrderCart.css';

function OrderCart({ cartItems, onRemoveItem, onCheckout, onClose, onCartOpenChange }) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (onCartOpenChange) {
      onCartOpenChange(isOpen);
    }
  }, [isOpen, onCartOpenChange]);

  // Calculate total
  const totalPrice = cartItems.reduce((sum, item) => sum + item.price, 0);
  const totalProtein = cartItems.reduce((sum, item) => sum + (item.macros?.protein_g || 0), 0);

  // Get all available proteins (combining proteins, fish, eggs)
  const allProteins = {
    ...ingredientMacros.proteins,
    ...ingredientMacros.fish,
    ...ingredientMacros.eggs
  };

  const getProteinLabel = (type) => {
    // Search in all categories
    const categories = ['proteins', 'fish', 'eggs'];
    for (let category of categories) {
      if (ingredientMacros[category] && ingredientMacros[category][type]) {
        return ingredientMacros[category][type].label;
      }
    }
    return type;
  };

  const getBaseLabel = (type) => {
    return ingredientMacros.bases[type]?.label || type;
  };

  if (cartItems.length === 0) {
    return null;
  }

  return (
    <>
      {/* Floating Cart Button */}
      <div className="cart-float-button" onClick={() => setIsOpen(!isOpen)}>
        <span className="cart-icon">🛒</span>
        <span className="cart-count">{cartItems.length}</span>
      </div>

      {/* Cart Sidebar */}
      {isOpen && (
        <>
          <div className="cart-overlay" onClick={() => setIsOpen(false)} />
          <div className="cart-sidebar">
            <div className="cart-header">
              <h3>Your Order ({cartItems.length} {cartItems.length === 1 ? 'item' : 'items'})</h3>
              <button className="cart-close" onClick={() => setIsOpen(false)}>×</button>
            </div>

            <div className="cart-items">
              {cartItems.map((item, index) => (
                <div key={index} className="cart-item">
                  <div className="cart-item-header">
                    <span className="cart-item-number">#{index + 1}</span>
                    <button
                      className="cart-item-remove"
                      onClick={() => onRemoveItem(index)}
                      aria-label="Remove item"
                    >
                      ×
                    </button>
                  </div>

                  {/* Check if it's a menu item or custom meal */}
                  {item.menuItem ? (
                    /* Menu Item Display */
                    <div className="cart-item-details">
                      <div className="cart-item-row">
                        <span className="cart-label">Item:</span>
                        <span className="cart-value">{item.displayName}</span>
                      </div>
                      {item.description && (
                        <div className="cart-item-row">
                          <span className="cart-description">{item.description}</span>
                        </div>
                      )}
                      <div className="cart-item-row">
                        <span className="cart-label">Size:</span>
                        <span className="cart-value">{item.displaySize} - ₹{item.basePrice}</span>
                      </div>
                      {item.toppers && (item.toppers.eggs > 0 || item.toppers.fruit) && (
                        <div className="cart-item-row">
                          <span className="cart-label">Toppers:</span>
                          <span className="cart-value">
                            {item.toppers.eggs > 0 && `${item.toppers.eggs}x Egg${item.toppers.eggs > 1 ? 's' : ''}`}
                            {item.toppers.eggs > 0 && item.toppers.fruit && ', '}
                            {item.toppers.fruit && 'Fruit'}
                            {' '}- ₹{item.topperPrice || 0}
                          </span>
                        </div>
                      )}
                    </div>
                  ) : (
                    /* Custom Meal Display */
                    <div className="cart-item-details">
                      {/* Support both old (protein object) and new (proteins array) structure */}
                      {item.selections.proteins && item.selections.proteins.length > 0 ? (
                        <div className="cart-item-row">
                          <span className="cart-label">Protein{item.selections.proteins.length > 1 ? 's' : ''}:</span>
                          <span className="cart-value">
                            {item.selections.proteins.map((p, i) => (
                              <span key={i}>
                                {getProteinLabel(p.type)} ({p.grams}g)
                                {i < item.selections.proteins.length - 1 ? ', ' : ''}
                              </span>
                            ))}
                          </span>
                        </div>
                      ) : item.selections.protein?.type ? (
                        <div className="cart-item-row">
                          <span className="cart-label">Protein:</span>
                          <span className="cart-value">
                            {getProteinLabel(item.selections.protein.type)} ({item.selections.protein.grams}g)
                          </span>
                        </div>
                      ) : null}

                      {item.selections.base?.type && item.selections.base?.grams > 0 && (
                        <div className="cart-item-row">
                          <span className="cart-label">Base:</span>
                          <span className="cart-value">
                            {getBaseLabel(item.selections.base.type)} ({item.selections.base.grams}g)
                          </span>
                        </div>
                      )}

                      {item.selections.vegetables && item.selections.vegetables.length > 0 && (
                        <div className="cart-item-row">
                          <span className="cart-label">Veggies:</span>
                          <span className="cart-value">
                            {item.selections.vegetables.map(v => `${v.grams}g`).join(', ')}
                          </span>
                        </div>
                      )}

                      {item.selections.toppers?.broth_ml > 0 && (
                        <div className="cart-item-row">
                          <span className="cart-label">Broth:</span>
                          <span className="cart-value">{item.selections.toppers.broth_ml}ml</span>
                        </div>
                      )}

                      {item.selections.toppers?.butter && (
                        <div className="cart-item-row">
                          <span className="cart-label">Butter:</span>
                          <span className="cart-value">Yes</span>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="cart-item-footer">
                    {item.tier && <span className="cart-item-tier">{item.tier.label}</span>}
                    {item.macros?.protein_g > 0 && <span className="cart-item-protein">{item.macros.protein_g}g protein</span>}
                    <span className="cart-item-price">₹{item.price}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="cart-summary">
              <div className="cart-summary-row">
                <span>Total Items:</span>
                <span>{cartItems.length}</span>
              </div>
              <div className="cart-summary-row">
                <span>Total Protein:</span>
                <span>{Math.round(totalProtein * 10) / 10}g</span>
              </div>
              <div className="cart-summary-row cart-total">
                <span>Total Amount:</span>
                <span>₹{totalPrice}</span>
              </div>
            </div>

            <div className="cart-actions">
              <button className="btn btn-ghost" onClick={() => setIsOpen(false)}>
                Continue Shopping
              </button>
              <button className="btn btn-primary" onClick={() => { onCheckout(); setIsOpen(false); }}>
                Proceed to Order
              </button>
            </div>
          </div>
        </>
      )}
    </>
  );
}

export default OrderCart;
