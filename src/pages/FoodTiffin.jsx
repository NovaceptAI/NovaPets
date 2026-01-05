import { useState } from 'react';
import { Link } from 'react-router-dom';
import ChooseFromTiers from '../components/ChooseFromTiers';
import PortionTransparency from '../components/PortionTransparency';
import OrderModal from '../components/OrderModal';
import OrderCart from '../components/OrderCart';
import './FoodTiffin.css';

function FoodTiffin() {
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [cartItems, setCartItems] = useState([]);

  const handleAddToCart = (data) => {
    setCartItems(prev => [...prev, data]);
    // Show success message or animation here if needed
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
    // Clear cart after successful order
    setCartItems([]);
    setOrderModalOpen(false);
  };

  return (
    <div className="food-tiffin-page">
      <section className="tiffin-hero">
        <div className="container container-narrow">
          <h1 className="text-center">Food Tiffin & Medicine Services</h1>
          <p className="subtitle text-center">
            Fresh, home-cooked meals and reliable medicine delivery for your pets
          </p>
        </div>
      </section>

      <section className="tiffin-intro">
        <div className="container container-narrow">
          <div className="intro-content card">
            <p className="lead-text">
              Good nutrition is the foundation of health. We provide home-style, nutritious
              meals for pets and community animals, along with medicine delivery and
              administration support.
            </p>
            <p>
              Whether you need regular meal service for your pet or want to help feed
              community animals, we're here with consistent, caring support.
            </p>
          </div>
        </div>
      </section>

      {/* Call to Action for Custom Meals */}
      <section className="custom-meal-cta">
        <div className="container">
          <div className="cta-card card">
            <h2>🍲 Build Your Custom Meal</h2>
            <p>Want complete control? Create a custom meal gram by gram with our interactive meal builder.</p>
            <Link to="/make-your-meal" className="btn btn-primary">Make Your Meal →</Link>
          </div>
        </div>
      </section>

      {/* Food Builder Sections */}
      <section className="food-builder-section">
        <div className="container">
          <ChooseFromTiers onOrderClick={handleAddToCart} />
        </div>
      </section>

      <section className="food-builder-section">
        <div className="container">
          <PortionTransparency />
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

      <section className="tiffin-services">
        <div className="container">
          <h2 className="text-center mb-4">What We Offer</h2>

          <div className="services-grid">
            <div className="service-card card-soft">
              <div className="service-icon">🍽️</div>
              <h3>Home-Cooked Pet Meals</h3>
              <p>
                Fresh, nutritious meals prepared with care. No preservatives, no fillers—
                just wholesome food your pet will love.
              </p>
              <ul className="service-list">
                <li>Daily or weekly meal plans</li>
                <li>Fresh ingredients, home-cooked</li>
                <li>Portion-controlled for your pet's needs</li>
                <li>Delivered on schedule</li>
              </ul>
            </div>

            <div className="service-card card-soft">
              <div className="service-icon">🥗</div>
              <h3>Custom Diet Options</h3>
              <p>
                If your pet has specific dietary needs, allergies, or preferences,
                we can customize meals accordingly.
              </p>
              <ul className="service-list">
                <li>Allergy-friendly options</li>
                <li>Senior pet diets</li>
                <li>Weight management meals</li>
                <li>Vet-recommended diets</li>
              </ul>
            </div>

            <div className="service-card card-soft">
              <div className="service-icon">💊</div>
              <h3>Medicine Delivery & Support</h3>
              <p>
                We help ensure your pet gets their medication on time, whether through
                delivery or administration assistance.
              </p>
              <ul className="service-list">
                <li>Regular medicine delivery</li>
                <li>Administration support (if needed)</li>
                <li>Reminders and schedules</li>
                <li>Reliable, on-time service</li>
              </ul>
            </div>

            <div className="service-card card-soft">
              <div className="service-icon">🐕</div>
              <h3>Community Animal Feeding</h3>
              <p>
                We also support feeding programs for street animals and community pets
                who need consistent nourishment.
              </p>
              <ul className="service-list">
                <li>Regular feeding schedules</li>
                <li>Nutritious, safe food</li>
                <li>Support for rescue groups</li>
                <li>Compassionate service for all animals</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="food-philosophy">
        <div className="container container-narrow">
          <div className="philosophy-box card">
            <h2 className="text-center">Our Food Philosophy</h2>
            <div className="philosophy-content">
              <div className="philosophy-item">
                <h4>Fresh & Simple</h4>
                <p>
                  We believe in real food. No mystery ingredients, no complicated additives.
                  Just fresh, wholesome meals made with care.
                </p>
              </div>

              <div className="philosophy-item">
                <h4>Consistency Matters</h4>
                <p>
                  Animals thrive on routine. We stick to schedules, deliver on time,
                  and maintain quality every single day.
                </p>
              </div>

              <div className="philosophy-item">
                <h4>Respect for All Lives</h4>
                <p>
                  Whether it's a family pet or a community animal, every being deserves
                  nourishment and care. We don't discriminate.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="how-it-works">
        <div className="container container-narrow">
          <h2 className="text-center mb-4">How It Works</h2>

          <div className="steps">
            <div className="step-item">
              <div className="step-number">1</div>
              <div className="step-content">
                <h3>Get In Touch</h3>
                <p>
                  Reach out via WhatsApp or contact form. Tell us about your pet's
                  dietary needs, schedule, and preferences.
                </p>
              </div>
            </div>

            <div className="step-item">
              <div className="step-number">2</div>
              <div className="step-content">
                <h3>Customize Your Plan</h3>
                <p>
                  We'll work with you to create a meal plan that fits your pet's
                  needs and your schedule.
                </p>
              </div>
            </div>

            <div className="step-item">
              <div className="step-number">3</div>
              <div className="step-content">
                <h3>Regular Delivery</h3>
                <p>
                  Meals are prepared fresh and delivered on schedule. Consistent,
                  reliable, and stress-free.
                </p>
              </div>
            </div>

            <div className="step-item">
              <div className="step-number">4</div>
              <div className="step-content">
                <h3>Adjust As Needed</h3>
                <p>
                  Your pet's needs might change. We're flexible and ready to adjust
                  portions, ingredients, or schedules anytime.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="tiffin-cta">
        <div className="container container-narrow">
          <div className="cta-box card-soft text-center">
            <h2>Ready to Get Started?</h2>
            <p>
              Let's talk about your pet's nutritional needs and how we can help.
            </p>
            <div className="cta-buttons">
              <Link to="/contact" className="btn btn-primary">Contact Us</Link>
              <Link to="/about" className="btn btn-secondary">Learn More About Us</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default FoodTiffin;
