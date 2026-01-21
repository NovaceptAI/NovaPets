import { useState } from 'react';
import menuData from '../../NOVAPETS_MENU.json';
import PricingChart from './PricingChart';
import CustomizationModal from './CustomizationModal';
import ItemDetailModal from './ItemDetailModal';
import './NovaPetsMenuDisplay.css';

function NovaPetsMenuDisplay({ onAddToCart }) {
  const [selectedSize, setSelectedSize] = useState(menuData.ui_rules.default_size);
  const [selectedItems, setSelectedItems] = useState({});
  const [showPricing, setShowPricing] = useState(false);
  const [customizationModal, setCustomizationModal] = useState(null);
  const [detailModal, setDetailModal] = useState(null);

  // Helper function to get item image
  const getItemImage = (itemId, categoryId) => {
    // Return path to actual image - will be replaced by placeholder on error
    return `/images/menu-items/${itemId}.jpg`;
  };

  // Helper function to get placeholder image
  const getPlaceholderImage = (itemId, categoryId) => {
    const colors = {
      chicken_bowls: '#FFA726',
      mutton_bowls: '#EF5350',
      fish_bowls: '#42A5F5',
      egg_bowls: '#FDD835',
      paneer_tofu_bowls: '#66BB6A',
      veggie_bowls: '#8BC34A'
    };
    const bgColor = colors[categoryId] || '#9E9E9E';
    return `https://placehold.co/400x400/${bgColor.slice(1)}/FFF?text=${encodeURIComponent(itemId.split('_')[0].toUpperCase())}`;
  };

  const openCustomizationModal = (item, categoryId) => {
    setDetailModal(null); // Close detail modal if open
    setCustomizationModal({ item, categoryId });
  };

  const openDetailModal = (item, categoryId) => {
    setDetailModal({ item, categoryId });
  };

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

    const basePrice = price;
    const topperPrice = (toppers.eggs * menuData.toppers.boiled_egg.price_per_egg) + 
                        (toppers.fruit ? menuData.toppers.fruit_toppers.price_per_addon : 0);

    const cartItem = {
      categoryId,
      itemId,
      name: itemName,
      description,
      size: selectedSize,
      sizeLabel: menuData.size_model.sizes[selectedSize].label,
      price: totalPrice,
      basePrice: basePrice,
      topperPrice: topperPrice,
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
      {/* Pricing Info Button */}
      <button className="info-button" onClick={() => setShowPricing(true)} title="View Pricing Guide">
        <span>ℹ️</span>
      </button>

      {/* Pricing Chart Modal */}
      <PricingChart isOpen={showPricing} onClose={() => setShowPricing(false)} />
      
      {/* Category Navigation - Right Sidebar */}
      <div className="category-sidebar-fixed">
        <div className="category-sidebar-header">Categories</div>
        <div className="category-sidebar-grid">
          {menuData.categories.map((category) => (
            <button
              key={category.id}
              className="category-sidebar-btn"
              onClick={() => scrollToCategory(category.id)}
            >
              <span className="category-icon-sidebar">
                {category.id === 'chicken_bowls' && '🐔'}
                {category.id === 'mutton_bowls' && '🐑'}
                {category.id === 'fish_bowls' && '🐟'}
                {category.id === 'egg_bowls' && '🥚'}
                {category.id === 'paneer_tofu_bowls' && '🧀'}
                {category.id === 'veggie_bowls' && '🥕'}
              </span>
              <span className="category-name-sidebar">{category.label}</span>
            </button>
          ))}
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

      {/* Mobile Category Navigation */}
      <div className="mobile-category-nav">
        <div className="container">
          <div className="mobile-category-scroll">
            {menuData.categories.map((category) => (
              <button
                key={category.id}
                className="mobile-category-btn"
                onClick={() => scrollToCategory(category.id)}
              >
                <span className="mobile-cat-icon">
                  {category.id === 'chicken_bowls' && '\ud83d\udc14'}
                  {category.id === 'mutton_bowls' && '\ud83d\udc11'}
                  {category.id === 'fish_bowls' && '\ud83d\udc1f'}
                  {category.id === 'egg_bowls' && '\ud83e\udd5a'}
                  {category.id === 'paneer_tofu_bowls' && '\ud83e\uddc0'}
                  {category.id === 'veggie_bowls' && '\ud83e\udd55'}
                </span>
                <span className="mobile-cat-label">{category.label}</span>
              </button>
            ))}
          </div>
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
                        
                        return (
                          <div key={item.id} className="menu-item-compact">
                            <div className="item-card-content" onClick={() => openDetailModal(item, category.id)}>
                              <div className="item-thumbnail">
                                <img 
                                  src={getItemImage(item.id, category.id)} 
                                  alt={item.name}
                                  className="item-image"
                                  onError={(e) => e.target.src = getPlaceholderImage(item.id, category.id)}
                                />
                              </div>
                              <h4 className="item-name">{item.name}</h4>
                              <div className="item-price-compact">₹{price}</div>
                            </div>
                            <button
                              className="btn-add-compact"
                              onClick={(e) => {
                                e.stopPropagation();
                                openCustomizationModal(item, category.id);
                              }}
                            >
                              ADD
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

                    return (
                      <div key={item.id} className="menu-item-compact">
                        <div className="item-card-content" onClick={() => openDetailModal(item, category.id)}>
                          <div className="item-thumbnail">
                            <img 
                              src={getItemImage(item.id, category.id)} 
                              alt={item.name}
                              className="item-image"
                              onError={(e) => e.target.src = getPlaceholderImage(item.id, category.id)}
                            />
                          </div>
                          <h4 className="item-name">{item.name}</h4>
                          <div className="item-price-compact">₹{vegPrice}</div>
                        </div>
                        <button
                          className="btn-add-compact"
                          onClick={(e) => {
                            e.stopPropagation();
                            openCustomizationModal(item, category.id);
                          }}
                        >
                          ADD
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                /* Regular items */
                <div className="menu-items-grid">
                  {category.items.filter(item => isItemAvailableForSize(item)).map((item) => {
                    const price = getItemPrice(item);
                    
                    return (
                      <div key={item.id} className="menu-item-compact">
                        <div className="item-card-content" onClick={() => openDetailModal(item, category.id)}>
                          <div className="item-thumbnail">
                            <img 
                              src={getItemImage(item.id, category.id)} 
                              alt={item.name}
                              className="item-image"
                              onError={(e) => e.target.src = getPlaceholderImage(item.id, category.id)}
                            />
                          </div>
                          <h4 className="item-name">{item.name}</h4>
                          <div className="item-price-compact">₹{price}</div>
                        </div>
                        <button
                          className="btn-add-compact"
                          onClick={(e) => {
                            e.stopPropagation();
                            openCustomizationModal(item, category.id);
                          }}
                        >
                          ADD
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

      {/* Modals */}
      {customizationModal && (
        <CustomizationModal
          item={customizationModal.item}
          categoryId={customizationModal.categoryId}
          onClose={() => setCustomizationModal(null)}
          onAddToCart={onAddToCart}
        />
      )}

      {detailModal && (
        <ItemDetailModal
          item={detailModal.item}
          categoryId={detailModal.categoryId}
          onClose={() => setDetailModal(null)}
          onOpenCustomization={openCustomizationModal}
        />
      )}
    </div>
  );
}

export default NovaPetsMenuDisplay;
