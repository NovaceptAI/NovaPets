import { useState, useEffect } from 'react';
import MakeYourMeal from '../components/MakeYourMeal';
import OrderCart from '../components/OrderCart';
import OrderModal from '../components/OrderModal';
import { loadCartWithExpiry, saveCartWithExpiry } from '../utils/cartStorage';
import { BOWL_PROMO_PERCENT } from '../utils/promoPricing';
import './MakeYourMealPage.css';

const CART_STORAGE_KEY = 'novapets-custom-cart';

function MakeYourMealPage() {
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [cartItems, setCartItems] = useState(() => {
    // Load cart from localStorage with expiry check
    return loadCartWithExpiry(CART_STORAGE_KEY);
  });
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Save cart to localStorage with expiry whenever it changes
  useEffect(() => {
    saveCartWithExpiry(CART_STORAGE_KEY, cartItems);
  }, [cartItems]);

  const handleAddToCart = (data) => {
    setCartItems(prev => [...prev, data]);
    setToastMessage(`Custom meal added to cart!`);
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
    <div className="make-your-meal-page">
      <section className="page-hero">
        <div className="container container-narrow">
          <h1 className="text-center">🍲 Make Your Meal</h1>
          <p className="subtitle text-center">
            Build a custom meal for your pet, gram by gram. Choose your protein, base, veggies, and toppers.
          </p>
          <div className="promo-banner">🔥 Limited Offer: {BOWL_PROMO_PERCENT}% OFF on S, M & L bowls</div>
        </div>
      </section>

      <section className="meal-builder-section">
        <div className="container">
          <MakeYourMeal onOrderClick={handleAddToCart} />
        </div>
      </section>

      {/* Order Cart */}
      <OrderCart
        cartItems={cartItems}
        onRemoveItem={handleRemoveFromCart}
        onCheckout={handleCheckout}
        onClose={() => {}}
      />

      {/* Order Modal */}
      {orderModalOpen && cartItems.length > 0 && (
        <OrderModal
          cartItems={cartItems}
          onClose={handleCloseModal}
          onOrderComplete={handleOrderComplete}
        />
      )}

      {/* Toast Notification */}
      {showToast && (
        <div className="toast-notification">
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default MakeYourMealPage;
