import { useState, useEffect } from 'react';
import menuData from '../../NOVAPETS_MENU.json';
import './CustomizationModal.css';

function CustomizationModal({ item, categoryId, onClose, onAddToCart }) {
  const [selectedSize, setSelectedSize] = useState(menuData.ui_rules.default_size);
  const [eggCount, setEggCount] = useState(0);
  const [fruitSelected, setFruitSelected] = useState(false);
  const [quantity, setQuantity] = useState(1);

  // Calculate price based on selections
  const getBasePrice = () => {
    if (selectedSize === 'XS' && menuData.xs_pricing_policy.enabled && 
        menuData.xs_pricing_policy.available_for_bowl_ids.includes(item.id)) {
      return menuData.xs_pricing_policy.flat_price;
    }
    return item.prices?.[selectedSize] || item.veg_only?.prices?.[selectedSize] || 0;
  };

  const basePrice = getBasePrice();
  const topperPrice = (eggCount * menuData.toppers.boiled_egg.price_per_egg) + 
                      (fruitSelected ? menuData.toppers.fruit_toppers.price_per_addon : 0);
  const totalPrice = (basePrice + topperPrice) * quantity;

  const maxEggs = menuData.toppers.boiled_egg.max_per_size[selectedSize] || 5;

  const handleAddToCart = () => {
    const sizeLabel = menuData.size_model.sizes[selectedSize].label;
    const grams = menuData.size_model.sizes[selectedSize].grams;
    const displaySize = `${sizeLabel} (${grams}g)`;

    const cartItem = {
      categoryId,
      itemId: item.id,
      name: item.name,
      displayName: item.name,
      description: item.description,
      size: selectedSize,
      sizeLabel: sizeLabel,
      price: basePrice + topperPrice,
      basePrice: basePrice,
      topperPrice: topperPrice,
      quantity: quantity,
      toppers: {
        eggs: eggCount,
        fruit: fruitSelected
      },
      selections: {
        protein: { type: item.name, grams: 0 },
      },
      displaySize: displaySize,
      menuItem: true,
      macros: {
        protein_g: item.protein_g?.[selectedSize] || 0,
        carbs: 0,
        fats: 0,
        calories: 0
      }
    };

    onAddToCart(cartItem);
    onClose();
  };

  return (
    <div className="customization-modal-overlay" onClick={onClose}>
      <div className="customization-modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close-btn" onClick={onClose}>✕</button>
        
        <div className="modal-header">
          <div className="modal-item-thumbnail">
            <img 
              src={`/images/menu-items/${item.id}.jpg`}
              alt={item.name}
              onError={(e) => {
                const colors = {
                  chicken_bowls: '#FFA726',
                  mutton_bowls: '#EF5350',
                  fish_bowls: '#42A5F5',
                  egg_bowls: '#FDD835',
                  paneer_tofu_bowls: '#66BB6A',
                  veggie_bowls: '#8BC34A'
                };
                const bgColor = colors[categoryId] || '#9E9E9E';
                e.target.src = `https://placehold.co/80x80/${bgColor.slice(1)}/FFF?text=${encodeURIComponent(item.id.split('_')[0].toUpperCase())}`;
              }}
            />
          </div>
          <div className="modal-item-info">
            <h3>{item.name}</h3>
          </div>
        </div>

        <div className="modal-body">
          {/* Size Selection */}
          <div className="modal-section">
            <h4>Select Size</h4>
            <div className="size-buttons">
              {Object.entries(menuData.size_model.sizes).map(([size, sizeInfo]) => {
                const price = size === 'XS' && menuData.xs_pricing_policy.enabled && 
                             menuData.xs_pricing_policy.available_for_bowl_ids.includes(item.id)
                  ? menuData.xs_pricing_policy.flat_price
                  : item.prices?.[size] || item.veg_only?.prices?.[size];
                
                if (!price) return null;

                return (
                  <button
                    key={size}
                    className={`size-btn ${selectedSize === size ? 'selected' : ''}`}
                    onClick={() => {
                      setSelectedSize(size);
                      // Reset egg count if exceeds new max
                      if (eggCount > (menuData.toppers.boiled_egg.max_per_size[size] || 5)) {
                        setEggCount(menuData.toppers.boiled_egg.max_per_size[size] || 5);
                      }
                    }}
                  >
                    <div className="size-label">{size}</div>
                    <div className="size-grams">{sizeInfo.grams}g</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Add-ons Section */}
          <div className="modal-section">
            <div className="section-header">
              <h4>Add on</h4>
              <span className="section-optional">Select upto 9</span>
            </div>

            {/* Eggs */}
            {menuData.toppers.boiled_egg.enabled && (
              <div className="addon-item">
                <div className="addon-info">
                  <div className="addon-icon">🥚</div>
                  <div className="addon-details">
                    <div className="addon-name">Boiled Eggs</div>
                    <div className="addon-note">Max {maxEggs}</div>
                  </div>
                </div>
                <div className="addon-controls">
                  <span className="addon-price">+ ₹{menuData.toppers.boiled_egg.price_per_egg}</span>
                  <div className="counter-controls">
                    <button 
                      className="counter-btn"
                      onClick={() => setEggCount(Math.max(0, eggCount - 1))}
                      disabled={eggCount === 0}
                    >
                      −
                    </button>
                    <span className="counter-value">{eggCount}</span>
                    <button 
                      className="counter-btn"
                      onClick={() => setEggCount(Math.min(maxEggs, eggCount + 1))}
                      disabled={eggCount >= maxEggs}
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Fruit Topper */}
            {menuData.toppers.fruit_toppers.enabled && (
              <div className="addon-item">
                <div className="addon-info">
                  <div className="addon-icon">🍓</div>
                  <div className="addon-details">
                    <div className="addon-name">Fruit Topper</div>
                    <div className="addon-note">Small quantity, optional</div>
                  </div>
                </div>
                <div className="addon-controls">
                  <span className="addon-price">+ ₹{menuData.toppers.fruit_toppers.price_per_addon}</span>
                  <input 
                    type="checkbox"
                    className="addon-checkbox"
                    checked={fruitSelected}
                    onChange={(e) => setFruitSelected(e.target.checked)}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="modal-footer">
          <div className="quantity-selector">
            <button 
              className="qty-btn"
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              disabled={quantity === 1}
            >
              −
            </button>
            <span className="qty-value">{quantity}</span>
            <button 
              className="qty-btn"
              onClick={() => setQuantity(quantity + 1)}
            >
              +
            </button>
          </div>
          <button className="add-item-btn" onClick={handleAddToCart}>
            Add Item | ₹{totalPrice}
          </button>
        </div>
      </div>
    </div>
  );
}

export default CustomizationModal;
