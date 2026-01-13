import { useState, useEffect } from 'react';
import NovaPetsMenuDisplay from '../components/NovaPetsMenuDisplay';
import OrderModal from '../components/OrderModal';
import OrderCart from '../components/OrderCart';
import WhatsAppFloat from '../components/WhatsAppFloat';
import './NovaPetsMenu.css';

const CART_STORAGE_KEY = 'novapets-cart';

function NovaPetsMenu() {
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
  const [cartOpen, setCartOpen] = useState(false);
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
        <div className="container container-narrow">
          <h1 className="text-center">NovaPets Menu</h1>
          <p className="subtitle text-center">
            Pre-designed balanced bowls — pick your size, choose your protein
          </p>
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
