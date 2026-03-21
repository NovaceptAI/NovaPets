import { getPromoPrice } from '../utils/promoPricing';
import './ItemDetailModal.css';

function ItemDetailModal({ item, categoryId, selectedSize = 'XS', onClose, onOpenCustomization }) {
  const handleAddClick = () => {
    onOpenCustomization(item, categoryId);
  };

  // Show price for currently selected menu size (defaults to XS)
  const defaultPrice = item.prices?.[selectedSize] || item.veg_only?.prices?.[selectedSize] || 0;

  return (
    <div className="item-detail-overlay" onClick={onClose}>
      <div className="item-detail-modal" onClick={(e) => e.stopPropagation()}>
        <button className="detail-close-btn" onClick={onClose}>✕</button>
        
        {/* Item Image */}
        <div className="detail-image-container">
          <img 
            src={`/images/menu-items/${item.id}.jpg`}
            alt={item.name}
            className="detail-image"
            loading="lazy"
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
              e.target.src = `https://placehold.co/600x400/${bgColor.slice(1)}/FFF?text=${encodeURIComponent(item.name)}`;
            }}
          />
        </div>

        {/* Item Info */}
        <div className="detail-content">
          <div className="detail-badges">
            <span className="badge-bestseller">⭐ Bestseller</span>
          </div>

          <h2 className="detail-title">{item.name}</h2>

          <div className="detail-price-row">
            <span className="detail-price">
              {selectedSize !== 'XS' ? (
                <>
                  <span className="detail-price-original">₹{defaultPrice}</span>
                  <span className="detail-price-promo">₹{getPromoPrice(defaultPrice)}</span>
                </>
              ) : (
                <span className="detail-price-promo">₹{defaultPrice}</span>
              )}
            </span>
            <span className="detail-customizable">Customisable</span>
          </div>

          <p className="detail-description">{item.description}</p>

          {/* Add Button */}
          <button className="detail-add-btn" onClick={handleAddClick}>
            ADD
          </button>
        </div>
      </div>
    </div>
  );
}

export default ItemDetailModal;
