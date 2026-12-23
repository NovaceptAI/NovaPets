import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import NovaPetsMenuDisplay from '../components/NovaPetsMenuDisplay';
import OrderModal from '../components/OrderModal';
import OrderCart from '../components/OrderCart';
import WhatsAppFloat from '../components/WhatsAppFloat';
import { loadCartWithExpiry, saveCartWithExpiry } from '../utils/cartStorage';
import { BOWL_PROMO_PERCENT } from '../utils/promoPricing';
import './NovaPetsMenu.css';

const CART_STORAGE_KEY = 'novapets-cart';

function NovaPetsMenu() {
  const location = useLocation();
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [cartItems, setCartItems] = useState(() => {
    // Load cart from localStorage with expiry check
    return loadCartWithExpiry(CART_STORAGE_KEY);
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Save cart to localStorage with expiry whenever it changes
  useEffect(() => {
    saveCartWithExpiry(CART_STORAGE_KEY, cartItems);
  }, [cartItems]);

  const handleAddToCart = (data) => {
    setCartItems(prev => [...prev, data]);
    setToastMessage(`${data.displayName} added to cart!`);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleRemoveFromCart = (index) => {
    setCartItems(prev => prev.filter((_, i) => i !== index));
  };

  const handleCheckout = () => {
    setOrderModalOpen(true);
  };

  const handleCloseModal = () => {
    setOrderModalOpen(false);
  };

  const handleOrderComplete = () => {
    setCartItems([]);
    setOrderModalOpen(false);
  };

  return (
    <div className="novapets-menu-page">
      <section className="menu-hero">
        <div className="container">
          <h2 className="menu-header">Daily Nutrition Bowls</h2>
          <div className="promo-banner">🔥 Limited Offer: {BOWL_PROMO_PERCENT}% OFF on S, M & L bowls</div>
        </div>
      </section>

      {/* Menu Display */}
      <NovaPetsMenuDisplay onAddToCart={handleAddToCart} />

      {/* Toast Notification */}
      {showToast && (
        <div className="toast-notification">
          {toastMessage}
        </div>
      )}

      {/* Order Cart */}
      <OrderCart
        cartItems={cartItems}
        onRemoveItem={handleRemoveFromCart}
        onCheckout={handleCheckout}
        onClose={() => {}}
        onCartOpenChange={setCartOpen}
        defaultOpen={Boolean(location.state?.openCart)}
      />

      {/* WhatsApp Float - hidden when cart is open */}
      <WhatsAppFloat isHidden={cartOpen} />

      {/* Order Modal */}
      {orderModalOpen && cartItems.length > 0 && (
        <OrderModal
          cartItems={cartItems}
          onClose={handleCloseModal}
          onOrderComplete={handleOrderComplete}
        />
      )}
    </div>
  );
}

export default NovaPetsMenu;
