import { useState, useEffect } from 'react';
import ingredientMacros from '../data/ingredientMacros';
import { BOWL_PROMO_PERCENT, getPromoDiscountAmount } from '../utils/promoPricing';
import './OrderCart.css';

function OrderCart({ cartItems, onRemoveItem, onCheckout, onCartOpenChange, defaultOpen = false }) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [expandedItems, setExpandedItems] = useState({});

  useEffect(() => {
    if (onCartOpenChange) {
      onCartOpenChange(isOpen);
    }
  }, [isOpen, onCartOpenChange]);

  const getQuantity = (item) => {
    const qty = Number(item.quantity);
    return Number.isFinite(qty) && qty > 0 ? qty : 1;
  };

  // Calculate totals
  const totalItemCount = cartItems.reduce((sum, item) => sum + getQuantity(item), 0);
  const subtotalPrice = cartItems.reduce((sum, item) => sum + (item.price * getQuantity(item)), 0);
  // Only apply promo to non-XS items
  const promoEligibleSubtotal = cartItems.reduce((sum, item) => {
    if (item.size === 'XS') return sum;
    return sum + (item.price * getQuantity(item));
  }, 0);
  const hasPromoEligibleItems = promoEligibleSubtotal > 0;
  const promoDiscount = getPromoDiscountAmount(promoEligibleSubtotal);
  const totalPrice = subtotalPrice - promoDiscount;
  const totalProtein = cartItems.reduce((sum, item) => sum + ((item.macros?.protein_g || 0) * getQuantity(item)), 0);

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

  const toggleExpandedItem = (index) => {
    setExpandedItems((prev) => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  const getMenuMeta = (item, quantity) => {
    const metaParts = [item.displaySize];

    if (item.macros?.protein_g > 0) {
      metaParts.push(`${Math.round(item.macros.protein_g * 10) / 10}g protein`);
    }

    if (quantity > 1) {
      metaParts.push(`Qty ${quantity}`);
    }

    return metaParts.join(' · ');
  };

  const getCustomMeta = (item, quantity) => {
    const metaParts = [];

    if (item.tier?.label) {
      metaParts.push(item.tier.label);
    }

    if (item.macros?.protein_g > 0) {
      metaParts.push(`${Math.round(item.macros.protein_g * 10) / 10}g protein`);
    }

    if (quantity > 1) {
      metaParts.push(`Qty ${quantity}`);
    }

    return metaParts.join(' · ');
  };

  if (cartItems.length === 0) {
    return null;
  }

  return (
    <>
      {/* Floating Cart Button */}
      <div className="cart-float-button" onClick={() => setIsOpen(!isOpen)}>
        <span className="cart-icon">🛒</span>
        <span className="cart-count">{totalItemCount}</span>
      </div>

      {/* Cart Sidebar */}
      {isOpen && (
        <>
          <div className="cart-overlay" onClick={() => setIsOpen(false)} />
          <div className="cart-sidebar">
            <div className="cart-header">
              <h3>Your Order ({totalItemCount} {totalItemCount === 1 ? 'item' : 'items'})</h3>
              <button className="cart-close" onClick={() => setIsOpen(false)}>×</button>
            </div>

            {cartItems.length > 1 && (
              <div className="cart-scroll-hint" aria-hidden="true">
                <span className="cart-scroll-arrow">↓</span>
                <span>Scroll to review more items, totals, and checkout</span>
              </div>
            )}

            <div className="cart-items">
              {cartItems.map((item, index) => {
                const quantity = getQuantity(item);
                const linePrice = item.price * quantity;
                const isExpanded = expandedItems[index] ?? (cartItems.length === 1);
                const compactMeta = item.menuItem
                  ? getMenuMeta(item, quantity)
                  : getCustomMeta(item, quantity);
                const detailCount = item.menuItem
                  ? Number(!!item.description) + Number(!!(item.toppers && (item.toppers.eggs > 0 || item.toppers.fruit)))
                  : Number(!!(item.selections.proteins?.length || item.selections.protein?.type))
                    + Number(!!(item.selections.base?.type && item.selections.base?.grams > 0))
                    + Number(!!(item.selections.vegetables && item.selections.vegetables.length > 0))
                    + Number(!!(item.selections.toppers?.broth_ml > 0))
                    + Number(!!item.selections.toppers?.butter);

                return (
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

                    <div className="cart-item-primary">
                      <div className="cart-item-main">
                        <div className="cart-item-title-row">
                          <h4 className="cart-item-name">{item.displayName || item.name || `Item ${index + 1}`}</h4>
                          {quantity > 1 && <span className="cart-item-qty">x{quantity}</span>}
                        </div>
                        {compactMeta && <p className="cart-item-meta">{compactMeta}</p>}
                      </div>
                      <div className="cart-item-price-block">
                        <span className="cart-item-price">
                          {quantity > 1 ? `₹${linePrice}` : `₹${item.price}`}
                        </span>
                        {quantity > 1 && <span className="cart-item-unit-price">₹{item.price} each</span>}
                      </div>
                    </div>

                    {detailCount > 0 && (
                      <button
                        type="button"
                        className="cart-item-toggle"
                        onClick={() => toggleExpandedItem(index)}
                        aria-expanded={isExpanded}
                      >
                        {isExpanded ? 'Hide details' : 'View details'}
                      </button>
                    )}

                    {isExpanded && (
                      <div className="cart-item-details">
                        {item.menuItem ? (
                          <>
                            {item.description && (
                              <div className="cart-item-row cart-item-row-detail">
                                <span className="cart-description">{item.description}</span>
                              </div>
                            )}
                            <div className="cart-item-row">
                              <span className="cart-label">Base bowl</span>
                              <span className="cart-value">₹{item.basePrice}</span>
                            </div>
                            {item.toppers && (item.toppers.eggs > 0 || item.toppers.fruit) && (
                              <div className="cart-item-row">
                                <span className="cart-label">Toppers</span>
                                <span className="cart-value">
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
                              <div className="cart-item-row">
                                <span className="cart-label">Proteins</span>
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
                                <span className="cart-label">Protein</span>
                                <span className="cart-value">
                                  {getProteinLabel(item.selections.protein.type)} ({item.selections.protein.grams}g)
                                </span>
                              </div>
                            ) : null}

                            {item.selections.base?.type && item.selections.base?.grams > 0 && (
                              <div className="cart-item-row">
                                <span className="cart-label">Base</span>
                                <span className="cart-value">
                                  {getBaseLabel(item.selections.base.type)} ({item.selections.base.grams}g)
                                </span>
                              </div>
                            )}

                            {item.selections.vegetables && item.selections.vegetables.length > 0 && (
                              <div className="cart-item-row">
                                <span className="cart-label">Veggies</span>
                                <span className="cart-value">
                                  {item.selections.vegetables.map(v => `${v.grams}g`).join(', ')}
                                </span>
                              </div>
                            )}

                            {item.selections.toppers?.broth_ml > 0 && (
                              <div className="cart-item-row">
                                <span className="cart-label">Broth</span>
                                <span className="cart-value">{item.selections.toppers.broth_ml}ml</span>
                              </div>
                            )}

                            {item.selections.toppers?.butter && (
                              <div className="cart-item-row">
                                <span className="cart-label">Butter</span>
                                <span className="cart-value">Yes</span>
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

            <div className="cart-summary">
              <div className="cart-summary-row">
                <span>Total Items:</span>
                <span>{totalItemCount}</span>
              </div>
              <div className="cart-summary-row">
                <span>Total Protein</span>
                <span>{Math.round(totalProtein * 10) / 10}g</span>
              </div>
              <div className="cart-summary-row">
                <span>Bowls Subtotal</span>
                <span>₹{subtotalPrice}</span>
              </div>
              {hasPromoEligibleItems && (
                <div className="cart-summary-row">
                  <span>Promo ({BOWL_PROMO_PERCENT}% OFF)</span>
                  <span>-₹{promoDiscount}</span>
                </div>
              )}
              <div className="cart-summary-row cart-total">
                <span>Total Amount</span>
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
