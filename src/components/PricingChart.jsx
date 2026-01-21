import { useState } from 'react';
import proteinMultipliers from '../data/proteinMultipliers';
import './PricingChart.css';

function PricingChart({ isOpen, onClose }) {
  if (!isOpen) return null;

  // Calculate price based on base_rate and multiplier
  const calculatePrice = (multiplier) => {
    return Math.round(proteinMultipliers.base_rate * multiplier);
  };

  return (
    <>
      <div className="pricing-overlay" onClick={onClose} />
      <div className="pricing-modal">
        <div className="pricing-header">
          <h2>🏷️ NovaPets Pricing Guide</h2>
          <button className="pricing-close" onClick={onClose}>×</button>
        </div>

        <div className="pricing-content">
          {/* Proteins Section */}
          <div className="pricing-section">
            <h3 className="section-title">🥩 Proteins (per 100g)</h3>
            
            <div className="pricing-category">
              <h4>🐔 Chicken</h4>
              <div className="price-grid">
                <div className="price-item">
                  <span className="item-name">{proteinMultipliers.multipliers.chicken_mixed.label}</span>
                  <span className="item-price">₹{calculatePrice(proteinMultipliers.multipliers.chicken_mixed.multiplier)}</span>
                </div>
                <div className="price-item">
                  <span className="item-name">{proteinMultipliers.multipliers.chicken_breast.label}</span>
                  <span className="item-price">₹{calculatePrice(proteinMultipliers.multipliers.chicken_breast.multiplier)}</span>
                </div>
                <div className="price-item">
                  <span className="item-name">{proteinMultipliers.multipliers.chicken_leg.label}</span>
                  <span className="item-price">₹{calculatePrice(proteinMultipliers.multipliers.chicken_leg.multiplier)}</span>
                </div>
                <div className="price-item">
                  <span className="item-name">{proteinMultipliers.multipliers.chicken_liver.label}</span>
                  <span className="item-price">₹{calculatePrice(proteinMultipliers.multipliers.chicken_liver.multiplier)}</span>
                </div>
              </div>
            </div>

            <div className="pricing-category">
              <h4>🐟 Fish</h4>
              <div className="price-grid">
                <div className="price-item">
                  <span className="item-name">{proteinMultipliers.multipliers.sardines.label}</span>
                  <span className="item-price">₹{calculatePrice(proteinMultipliers.multipliers.sardines.multiplier)}</span>
                </div>
                <div className="price-item">
                  <span className="item-name">{proteinMultipliers.multipliers.mackerel.label}</span>
                  <span className="item-price">₹{calculatePrice(proteinMultipliers.multipliers.mackerel.multiplier)}</span>
                </div>
                <div className="price-item">
                  <span className="item-name">{proteinMultipliers.multipliers.basa.label}</span>
                  <span className="item-price">₹{calculatePrice(proteinMultipliers.multipliers.basa.multiplier)}</span>
                </div>
                <div className="price-item">
                  <span className="item-name">{proteinMultipliers.multipliers.tuna.label}</span>
                  <span className="item-price">₹{calculatePrice(proteinMultipliers.multipliers.tuna.multiplier)}</span>
                </div>
                <div className="price-item">
                  <span className="item-name">{proteinMultipliers.multipliers.sole.label}</span>
                  <span className="item-price">₹{calculatePrice(proteinMultipliers.multipliers.sole.multiplier)}</span>
                </div>
                <div className="price-item">
                  <span className="item-name">{proteinMultipliers.multipliers.salmon.label}</span>
                  <span className="item-price">₹{calculatePrice(proteinMultipliers.multipliers.salmon.multiplier)}</span>
                </div>
              </div>
            </div>

            <div className="pricing-category">
              <h4>🐑 Mutton</h4>
              <div className="price-grid">
                <div className="price-item">
                  <span className="item-name">{proteinMultipliers.multipliers.lamb_fatty.label}</span>
                  <span className="item-price">₹{calculatePrice(proteinMultipliers.multipliers.lamb_fatty.multiplier)}</span>
                </div>
                <div className="price-item">
                  <span className="item-name">{proteinMultipliers.multipliers.goat_lean.label}</span>
                  <span className="item-price">₹{calculatePrice(proteinMultipliers.multipliers.goat_lean.multiplier)}</span>
                </div>
                <div className="price-item">
                  <span className="item-name">{proteinMultipliers.multipliers.mutton_liver.label}</span>
                  <span className="item-price">₹{calculatePrice(proteinMultipliers.multipliers.mutton_liver.multiplier)}</span>
                </div>
              </div>
            </div>

            <div className="pricing-category">
              <h4>🥚 Eggs & Vegetarian</h4>
              <div className="price-grid">
                <div className="price-item">
                  <span className="item-name">{proteinMultipliers.multipliers.egg_whole.label} / per piece</span>
                  <span className="item-price">₹{calculatePrice(proteinMultipliers.multipliers.egg_whole.multiplier)}</span>
                </div>
                <div className="price-item">
                  <span className="item-name">{proteinMultipliers.multipliers.egg_white.label} / per piece</span>
                  <span className="item-price">₹{calculatePrice(proteinMultipliers.multipliers.egg_white.multiplier)}</span>
                </div>
                <div className="price-item">
                  <span className="item-name">{proteinMultipliers.multipliers.paneer.label}</span>
                  <span className="item-price">₹{calculatePrice(proteinMultipliers.multipliers.paneer.multiplier)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bases & Vegetables Section */}
          <div className="pricing-section">
            <h3 className="section-title">🍚 Bases & Vegetables</h3>
            
            <div className="pricing-category">
              <div className="price-grid">
                <div className="price-item highlight">
                  <span className="item-name">All Rice Types</span>
                  <span className="item-price">₹4/100g</span>
                </div>
                <div className="price-item highlight">
                  <span className="item-name">All Vegetables</span>
                  <span className="item-price">₹4/100g</span>
                </div>
              </div>
            </div>
          </div>

          {/* Toppers Section */}
          <div className="pricing-section">
            <h3 className="section-title">✨ Toppers & Add-ons</h3>
            
            <div className="pricing-category">
              <div className="price-grid">
                <div className="price-item free">
                  <span className="item-name">Bone Broth (any amount)</span>
                  <span className="item-price">FREE</span>
                </div>
                <div className="price-item">
                  <span className="item-name">Butter</span>
                  <span className="item-price">₹10</span>
                </div>
                <div className="price-item">
                  <span className="item-name">Boiled Egg (menu)</span>
                  <span className="item-price">₹20 each</span>
                </div>
                <div className="price-item">
                  <span className="item-name">Fruit Topper</span>
                  <span className="item-price">₹20</span>
                </div>
              </div>
            </div>
          </div>

          {/* Info Note */}
          <div className="pricing-note">
            <p><strong>💡 How it works:</strong></p>
            <p>For custom meals: Protein Price = (grams ÷ 100) × ₹{proteinMultipliers.base_rate} × Quality Multiplier</p>
            <p>Example: 200g Chicken Breast = (200 ÷ 100) × ₹{proteinMultipliers.base_rate} × {proteinMultipliers.multipliers.chicken_breast.multiplier} = ₹{calculatePrice(proteinMultipliers.multipliers.chicken_breast.multiplier) * 2}</p>
          </div>
        </div>
      </div>
    </>
  );
}

export default PricingChart;
