import { useState } from 'react';
import menuData from '../../NOVAPETS_MENU.json';
import './NovaPetsMenuDisplay.css';

function NovaPetsMenuDisplay({ onAddToCart }) {
  const [selectedSize, setSelectedSize] = useState(menuData.ui_rules.default_size);
  const [selectedItems, setSelectedItems] = useState({});
  const [selectedToppers, setSelectedToppers] = useState({});

  const handleAddItem = (categoryId, itemId, itemName, item, price, proteinG, description) => {
    // Calculate topper additions
    const topperKey = `${categoryId}_${itemId}`;
    const toppers = selectedToppers[topperKey] || { eggs: 0, fruit: false };
    
    let totalPrice = price;
    let totalProtein = proteinG;
    
    if (toppers.eggs > 0) {
      totalPrice += toppers.eggs * menuData.toppers.boiled_egg.price_per_egg;
      totalProtein += toppers.eggs * menuData.toppers.boiled_egg.protein_per_egg_g;
    }
    if (toppers.fruit) {
      totalPrice += menuData.toppers.fruit_toppers.price_per_addon;
    }

    const cartItem = {
      categoryId,
      itemId,
      name: itemName,
      description,
      size: selectedSize,
      sizeLabel: menuData.size_model.sizes[selectedSize].label,
      price: totalPrice,
      quantity: 1,
      toppers: toppers,
      // Add selections and macros structure expected by OrderCart
      selections: {
        protein: { type: itemName, grams: 0 },
        base: { type: 'rice_white', grams: 0 },
        vegetables: [],
        toppers: { broth_ml: 0, butter: false }
      },
      macros: {
        protein_g: totalProtein,
        carbs_g: 0,
        fiber_g: 0
      },
      // Store menu item info for display
      menuItem: true,
      displayName: itemName,
      displaySize: `${menuData.size_model.sizes[selectedSize].label} (${menuData.size_model.sizes[selectedSize].grams}g)`
    };

    onAddToCart(cartItem);
    // Reset toppers after adding
    setSelectedToppers(prev => ({ ...prev, [topperKey]: { eggs: 0, fruit: false } }));
  };

  const getItemPrice = (item) => {
    // Check if XS size and item is eligible for flat pricing
    if (selectedSize === 'XS' && menuData.xs_pricing_policy.enabled && 
        menuData.xs_pricing_policy.available_for_bowl_ids.includes(item.id)) {
      return menuData.xs_pricing_policy.flat_price;
    }
    // Return item-level price if size exists
    return item.prices && item.prices[selectedSize] ? item.prices[selectedSize] : 0;
  };

  const getItemProtein = (item) => {
    return item.protein_g && item.protein_g[selectedSize] ? item.protein_g[selectedSize] : 0;
  };

  const isItemAvailableForSize = (item) => {
    // If XS is selected, only show items that are in the XS policy list
    if (selectedSize === 'XS') {
      return menuData.xs_pricing_policy.enabled && 
             menuData.xs_pricing_policy.available_for_bowl_ids.includes(item.id);
    }
    // For other sizes, check if the item has that size in its prices
    return item.prices && item.prices[selectedSize] !== undefined;
  };

  const isVeggieItemAvailableForSize = (item) => {
    // For veggie items, check veg_only prices
    if (selectedSize === 'XS') {
      return menuData.xs_pricing_policy.enabled && 
             menuData.xs_pricing_policy.available_for_bowl_ids.includes(item.id);
    }
    return item.veg_only && item.veg_only.prices && item.veg_only.prices[selectedSize] !== undefined;
  };

  const handleTopperChange = (categoryId, itemId, topperType, value) => {
    const key = `${categoryId}_${itemId}`;
    setSelectedToppers(prev => ({
      ...prev,
      [key]: {
        ...prev[key] || { eggs: 0, fruit: false },
        [topperType]: value
      }
    }));
  };

  const scrollToCategory = (categoryId) => {
    const element = document.getElementById(categoryId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="novapets-menu-display">
      {/* Fixed Size Selector - Right Side */}
      <div className="size-selector-fixed">
        <div className="size-selector-header">Bowl Size</div>
        {Object.entries(menuData.size_model.sizes).map(([key, size]) => (
          <button
            key={key}
            className={`size-btn-fixed ${selectedSize === key ? 'active' : ''}`}
            onClick={() => setSelectedSize(key)}
          >
            <div className="size-label-fixed">{key}</div>
            <div className="size-grams-fixed">{size.grams}g</div>
          </button>
        ))}
      </div>

      {/* Category Navigation Cards */}
      <div className="category-nav-section">
        <div className="container">
          <h2 className="text-center mb-3">Choose Your Category</h2>
          <div className="category-nav-grid">
            {menuData.categories.map((category) => (
              <button
                key={category.id}
                className="category-nav-card"
                onClick={() => scrollToCategory(category.id)}
              >
                <div className="category-icon">
                  {category.id === 'chicken_bowls' && '🐔'}
                  {category.id === 'mutton_bowls' && '🐑'}
                  {category.id === 'fish_bowls' && '🐟'}
                  {category.id === 'egg_bowls' && '🥚'}
                  {category.id === 'paneer_tofu_bowls' && '🧀'}
                  {category.id === 'veggie_bowls' && '🥕'}
                </div>
                <div className="category-name">{category.label}</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Inclusions Info */}
      <div className="inclusions-banner">
        <div className="container">
          <p>
            <strong>All bowls include:</strong> {menuData.inclusions.included_in_all_bowls.join(', ')} 
            {menuData.inclusions.broth_is_free && ' (bone broth FREE)'}
          </p>
          <p className="cooking-note">
            <em>Cooked without: onion, garlic, spices, oil, or salt</em>
          </p>
        </div>
      </div>

      {/* Menu Categories */}
      <div className="menu-categories">
        <div className="container">
          {menuData.categories.map((category) => (
            <div key={category.id} id={category.id} className="menu-category">
              <h2 className="category-title">{category.label}</h2>
              
              {/* Handle subgroups for fish */}
              {category.subgroups ? (
                category.subgroups.map((subgroup) => {
                  const availableItems = subgroup.items.filter(item => isItemAvailableForSize(item));
                  
                  // Skip rendering subgroup if no items available
                  if (availableItems.length === 0) return null;
                  
                  return (
                    <div key={subgroup.id} className="menu-subgroup">
                      <h3 className="subgroup-title">{subgroup.label}</h3>
                      <div className="menu-items-grid">
                        {availableItems.map((item) => {
                        const price = getItemPrice(item);
                        const proteinG = getItemProtein(item);
                        const topperKey = `${category.id}_${item.id}`;
                        const toppers = selectedToppers[topperKey] || { eggs: 0, fruit: false };
                        const maxEggs = menuData.toppers.boiled_egg.max_per_size[selectedSize] || 0;
                        
                        return (
                          <div key={item.id} className="menu-item card">
                            <h4>{item.name}</h4>
                            {item.description && <p className="item-description">{item.description}</p>}
                            <div className="item-price">₹{price}</div>
                            
                            {/* Toppers */}
                            {maxEggs > 0 && (
                              <div className="topper-section">
                                <label className="topper-label">
                                  🥚 Eggs (+₹{menuData.toppers.boiled_egg.price_per_egg} each)
                                  <input 
                                    type="number" 
                                    min="0" 
                                    max={maxEggs}
                                    value={toppers.eggs}
                                    onChange={(e) => handleTopperChange(category.id, item.id, 'eggs', parseInt(e.target.value) || 0)}
                                    className="topper-input"
                                  />
                                </label>
                              </div>
                            )}
                            <div className="topper-section">
                              <label className="topper-checkbox">
                                <input 
                                  type="checkbox"
                                  checked={toppers.fruit}
                                  onChange={(e) => handleTopperChange(category.id, item.id, 'fruit', e.target.checked)}
                                />
                                🍓 Fruit (+₹{menuData.toppers.fruit_toppers.price_per_addon})
                              </label>
                            </div>
                            
                            <button
                              className="btn btn-primary btn-small"
                              onClick={() => handleAddItem(category.id, item.id, item.name, item, price, proteinG, item.description)}
                            >
                              Add to Cart
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  );
                })
              ) : category.id === 'veggie_bowls' ? (
                /* Special handling for veggie bowls */
                <div className="menu-items-grid">
                  {category.items.filter(item => isVeggieItemAvailableForSize(item)).map((item) => {
                    // Check if XS and eligible for flat pricing
                    const isXSEligible = selectedSize === 'XS' && menuData.xs_pricing_policy.enabled && 
                                        menuData.xs_pricing_policy.available_for_bowl_ids.includes(item.id);
                    
                    const vegPrice = isXSEligible ? menuData.xs_pricing_policy.flat_price : (item.veg_only.prices[selectedSize] || 0);
                    const chickenAddPrice = isXSEligible ? 0 : (item.add_chicken.prices_add[selectedSize] || 0);
                    const vegProtein = item.veg_only.protein_g[selectedSize] || 0;
                    const chickenProtein = item.add_chicken.protein_g_total[selectedSize] || 0;
                    const topperKey = `${category.id}_${item.id}`;
                    const toppers = selectedToppers[topperKey] || { eggs: 0, fruit: false };
                    const maxEggs = menuData.toppers.boiled_egg.max_per_size[selectedSize] || 0;

                    return (
                      <div key={item.id} className="menu-item card veggie-item">
                        <h4>{item.name}</h4>
                        {item.description && <p className="item-description">{item.description}</p>}
                        <div className="veggie-prices">
                          <div className="price-option">
                            <span className="price-label">Veg Only:</span>
                            <span className="item-price">₹{vegPrice}</span>
                          </div>
                          <div className="price-option">
                            <span className="price-label">+ Chicken:</span>
                            <span className="item-price">+₹{chickenAddPrice}</span>
                          </div>
                        </div>
                        
                        {/* Toppers */}
                        {maxEggs > 0 && (
                          <div className="topper-section">
                            <label className="topper-label">
                              🥚 Eggs (+₹{menuData.toppers.boiled_egg.price_per_egg} each)
                              <input 
                                type="number" 
                                min="0" 
                                max={maxEggs}
                                value={toppers.eggs}
                                onChange={(e) => handleTopperChange(category.id, item.id, 'eggs', parseInt(e.target.value) || 0)}
                                className="topper-input"
                              />
                            </label>
                          </div>
                        )}
                        <div className="topper-section">
                          <label className="topper-checkbox">
                            <input 
                              type="checkbox"
                              checked={toppers.fruit}
                              onChange={(e) => handleTopperChange(category.id, item.id, 'fruit', e.target.checked)}
                            />
                            🍓 Fruit (+₹{menuData.toppers.fruit_toppers.price_per_addon})
                          </label>
                        </div>
                        
                        <div className="veggie-buttons">
                          <button
                            className="btn btn-secondary btn-small"
                            onClick={() => handleAddItem(category.id, item.id, `${item.name} (Veg)`, item, vegPrice, vegProtein, item.description)}
                          >
                            Veg Only
                          </button>
                          <button
                            className="btn btn-primary btn-small"
                            onClick={() => handleAddItem(category.id, item.id, `${item.name} (+ Chicken)`, item, vegPrice + chickenAddPrice, chickenProtein, item.description)}
                          >
                            + Chicken
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                /* Regular items */
                <div className="menu-items-grid">
                  {category.items.filter(item => isItemAvailableForSize(item)).map((item) => {
                    const price = getItemPrice(item);
                    const proteinG = getItemProtein(item);
                    const topperKey = `${category.id}_${item.id}`;
                    const toppers = selectedToppers[topperKey] || { eggs: 0, fruit: false };
                    const maxEggs = menuData.toppers.boiled_egg.max_per_size[selectedSize] || 0;
                    
                    return (
                      <div key={item.id} className="menu-item card">
                        <h4>{item.name}</h4>
                        {item.description && <p className="item-description">{item.description}</p>}
                        <div className="item-price">₹{price}</div>
                        
                        {/* Toppers */}
                        {maxEggs > 0 && (
                          <div className="topper-section">
                            <label className="topper-label">
                              🥚 Eggs (+₹{menuData.toppers.boiled_egg.price_per_egg} each)
                              <input 
                                type="number" 
                                min="0" 
                                max={maxEggs}
                                value={toppers.eggs}
                                onChange={(e) => handleTopperChange(category.id, item.id, 'eggs', parseInt(e.target.value) || 0)}
                                className="topper-input"
                              />
                            </label>
                          </div>
                        )}
                        <div className="topper-section">
                          <label className="topper-checkbox">
                            <input 
                              type="checkbox"
                              checked={toppers.fruit}
                              onChange={(e) => handleTopperChange(category.id, item.id, 'fruit', e.target.checked)}
                            />
                            🍓 Fruit (+₹{menuData.toppers.fruit_toppers.price_per_addon})
                          </label>
                        </div>
                        
                        <button
                          className="btn btn-primary btn-small"
                          onClick={() => handleAddItem(category.id, item.id, item.name, item, price, proteinG, item.description)}
                        >
                          Add to Cart
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Toppers Section */}
      <div className="toppers-section">
        <div className="container">
          <h2 className="text-center mb-3">Optional Toppers</h2>
          <div className="toppers-grid">
            <div className="topper-card card-soft">
              <h4>🥚 Boiled Egg</h4>
              <p>₹{menuData.toppers.boiled_egg.price_per_egg} per egg</p>
              <p className="topper-note">{menuData.toppers.boiled_egg.note}</p>
            </div>
            <div className="topper-card card-soft">
              <h4>🍓 Fruit Toppers</h4>
              <p>₹{menuData.toppers.fruit_toppers.price_per_addon} per addon</p>
              <p className="topper-options">Options: {menuData.toppers.fruit_toppers.options.join(', ')}</p>
              <p className="topper-note">{menuData.toppers.fruit_toppers.note}</p>
            </div>
            <div className="topper-card card-soft">
              <h4>🍖 Bone Broth</h4>
              <p className="topper-free">FREE (Included)</p>
              <p className="topper-note">{menuData.toppers.bone_broth.note}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default NovaPetsMenuDisplay;
