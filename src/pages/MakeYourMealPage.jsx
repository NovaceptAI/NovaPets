import { useState } from 'react';
import MakeYourMeal from '../components/MakeYourMeal';
import OrderCart from '../components/OrderCart';
import OrderModal from '../components/OrderModal';
import './MakeYourMealPage.css';

function MakeYourMealPage() {
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [cartItems, setCartItems] = useState([]);

  const handleAddToCart = (data) => {
    setCartItems(prev => [...prev, data]);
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
    </div>
  );
}

export default MakeYourMealPage;
