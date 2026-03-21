import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import menuData from '../../NOVAPETS_MENU.json';
import PricingChart from './PricingChart';
import CustomizationModal from './CustomizationModal';
import ItemDetailModal from './ItemDetailModal';
import { BOWL_PROMO_PERCENT, getPromoPrice } from '../utils/promoPricing';
import './NovaPetsMenuDisplay.css';

function NovaPetsMenuDisplay({ onAddToCart }) {
  const location = useLocation();
  const [selectedSize] = useState(menuData.ui_rules.default_size);
  const [showPricing, setShowPricing] = useState(false);
  const [customizationModal, setCustomizationModal] = useState(null);
  const [detailModal, setDetailModal] = useState(null);

  // Helper function to get item image
  const getItemImage = (itemId) => {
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

  const getItemPrice = (item) => {
    // Return item-level price if size exists
    return item.prices && item.prices[selectedSize] ? item.prices[selectedSize] : 0;
  };

  const isItemAvailableForSize = (item) => {
    // Check if the item has the selected size in its prices
    return item.prices && item.prices[selectedSize] !== undefined;
  };

  const isVeggieItemAvailableForSize = (item) => {
    // For veggie items, check veg_only prices
    return item.veg_only && item.veg_only.prices && item.veg_only.prices[selectedSize] !== undefined;
  };

  const scrollToCategory = (categoryId) => {
    const element = document.getElementById(categoryId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  useEffect(() => {
    if (!location.hash) return;

    const categoryId = location.hash.replace('#', '');
    const timer = setTimeout(() => {
      const element = document.getElementById(categoryId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 120);

    return () => clearTimeout(timer);
  }, [location.hash]);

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
                                  src={getItemImage(item.id)} 
                                  alt={item.name}
                                  className="item-image"
                                  loading="lazy"
                                  onError={(e) => e.target.src = getPlaceholderImage(item.id, category.id)}
                                />
                              </div>
                              <h4 className="item-name">{item.name}</h4>
                              <div className="item-price-row">
                                <div className="item-price-compact">
                                  {selectedSize !== 'XS' ? (
                                    <>
                                      <span className="item-price-original">₹{price}</span>
                                      <span className="item-price-promo">₹{getPromoPrice(price)}</span>
                                    </>
                                  ) : (
                                    <span className="item-price-promo">₹{price}</span>
                                  )}
                                </div>
                                {selectedSize === 'XS' && <span className="xs-badge">XS · {menuData.size_model.sizes.XS.grams}g</span>}
                              </div>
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
                    const vegPrice = item.veg_only.prices[selectedSize] || 0;

                    return (
                      <div key={item.id} className="menu-item-compact">
                        <div className="item-card-content" onClick={() => openDetailModal(item, category.id)}>
                          <div className="item-thumbnail">
                            <img 
                              src={getItemImage(item.id)} 
                              alt={item.name}
                              className="item-image"
                              loading="lazy"
                              onError={(e) => e.target.src = getPlaceholderImage(item.id, category.id)}
                            />
                          </div>
                          <h4 className="item-name">{item.name}</h4>
                          <div className="item-price-row">
                            <div className="item-price-compact">
                              {selectedSize !== 'XS' ? (
                                <>
                                  <span className="item-price-original">₹{vegPrice}</span>
                                  <span className="item-price-promo">₹{getPromoPrice(vegPrice)}</span>
                                </>
                              ) : (
                                <span className="item-price-promo">₹{vegPrice}</span>
                              )}
                            </div>
                            {selectedSize === 'XS' && <span className="xs-badge">XS · {menuData.size_model.sizes.XS.grams}g</span>}
                          </div>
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
                              src={getItemImage(item.id)} 
                              alt={item.name}
                              className="item-image"
                              loading="lazy"
                              onError={(e) => e.target.src = getPlaceholderImage(item.id, category.id)}
                            />
                          </div>
                          <h4 className="item-name">{item.name}</h4>
                          <div className="item-price-row">
                            <div className="item-price-compact">
                              {selectedSize !== 'XS' ? (
                                <>
                                  <span className="item-price-original">₹{price}</span>
                                  <span className="item-price-promo">₹{getPromoPrice(price)}</span>
                                </>
                              ) : (
                                <span className="item-price-promo">₹{price}</span>
                              )}
                            </div>
                            {selectedSize === 'XS' && <span className="xs-badge">XS · {menuData.size_model.sizes.XS.grams}g</span>}
                          </div>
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
          selectedSize={selectedSize}
          onClose={() => setDetailModal(null)}
          onOpenCustomization={openCustomizationModal}
        />
      )}
    </div>
  );
}

export default NovaPetsMenuDisplay;
