import { useState, useEffect } from 'react';
import MakeYourMeal from '../components/MakeYourMeal';
import OrderCart from '../components/OrderCart';
import OrderModal from '../components/OrderModal';
import './MakeYourMealPage.css';

const CART_STORAGE_KEY = 'novapets-custom-cart';

function MakeYourMealPage() {
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [cartItems, setCartItems] = useState(() => {
    // Load cart from localStorage on mount
    try {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      return savedCart ? JSON.parse(savedCart) : [];
    } catch (error) {
      console.error('Error loading cart from localStorage:', error);
      return [];
    }
  });
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch (error) {
      console.error('Error saving cart to localStorage:', error);
    }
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
