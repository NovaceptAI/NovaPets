import { useState } from 'react';
import tierDefaults from '../data/tierDefaults';
import proteinTiers from '../data/proteinTiers';
import ingredientMacros from '../data/ingredientMacros';
import { calculateMacros, calculatePrice } from '../utils/foodCalculations';
import './ChooseFromTiers.css';

function ChooseFromTiers({ onOrderClick }) {
  const [selectedTier, setSelectedTier] = useState(null);
  const [customizing, setCustomizing] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [customSelections, setCustomSelections] = useState({
    protein: { type: '', grams: 0 },
    base: { type: 'rice_white', grams: 0 },
    vegetables: [{ type: 'pumpkin', grams: 0 }, { type: 'carrot', grams: 0 }],
    toppers: { broth_ml: 0, butter: false }
  });

  // Get all available proteins (combining proteins, fish, eggs)
  const allProteins = {
    ...ingredientMacros.proteins,
    ...ingredientMacros.fish,
    ...ingredientMacros.eggs
  };

  const handleTierSelect = (tierKey) => {
    setSelectedTier(tierKey);
    setCustomizing(true);

    const defaults = tierDefaults[tierKey];

    // Split veg grams equally between pumpkin and carrot
    const vegGramsEach = Math.floor(defaults.veg_g / 2);

    setCustomSelections({
      protein: { type: '', grams: defaults.protein_g },
      base: { type: 'rice_white', grams: defaults.base_g },
      vegetables: [
        { type: 'pumpkin', grams: vegGramsEach },
        { type: 'carrot', grams: defaults.veg_g - vegGramsEach }
      ],
      toppers: { broth_ml: 0, butter: false }
    });
  };

  const handleProteinTypeChange = (type) => {
    setCustomSelections(prev => ({
      ...prev,
      protein: { ...prev.protein, type }
    }));
  };

  const handleBrothChange = (ml) => {
    setCustomSelections(prev => ({
      ...prev,
      toppers: { ...prev.toppers, broth_ml: ml }
    }));
  };

  const handleButterToggle = () => {
    setCustomSelections(prev => ({
      ...prev,
      toppers: { ...prev.toppers, butter: !prev.toppers.butter }
    }));
  };

  const handleOrder = () => {
    const macros = calculateMacros(customSelections);
    const tierData = proteinTiers[selectedTier];
    const totalVegGrams = customSelections.vegetables.reduce((sum, veg) => sum + veg.grams, 0);
    const price = calculatePrice(
      customSelections.protein.type,
      customSelections.protein.grams,
      customSelections.toppers,
      customSelections.base.grams,
      totalVegGrams
    );

    onOrderClick({
      selections: customSelections,
      macros,
      tier: { tier: selectedTier, label: tierData.label, price: tierData.price },
      price
    });

    setShowSuccessMessage(true);
    setTimeout(() => setShowSuccessMessage(false), 3000);
  };

  const tierCards = [
    { key: 'S', emoji: '🐱', title: 'Small', subtitle: 'Small Pets (Cats, Small Dogs)' },
    { key: 'M', emoji: '🐕', title: 'Medium', subtitle: 'Medium Dogs' },
    { key: 'L', emoji: '🦮', title: 'Large', subtitle: 'Large Dogs' }
  ];

  // Calculate current macros if customizing
  const currentMacros = customizing ? calculateMacros(customSelections) : null;
  const currentPrice = customizing && customSelections.protein.type
    ? calculatePrice(
        customSelections.protein.type,
        customSelections.protein.grams,
        customSelections.toppers,
        customSelections.base.grams,
        customSelections.vegetables.reduce((sum, veg) => sum + veg.grams, 0)
      )
    : 0;

  return (
    <div className="choose-from-tiers">
      <div className="tiers-header">
        <h2>🍽️ NovaPets Menu</h2>
        <p>Pre-designed balanced bowls based on your pet's size. Select a size, then choose your protein.</p>
      </div>

      {!customizing ? (
        <div className="tier-cards-grid">
          {tierCards.map(({ key, emoji, title, subtitle }) => {
            const tierData = proteinTiers[key];
            const defaults = tierDefaults[key];

            return (
              <div key={key} className="tier-card" onClick={() => handleTierSelect(key)}>
                <div className="tier-emoji">{emoji}</div>
                <h3>{title}</h3>
                <p className="tier-subtitle">{subtitle}</p>

                <div className="tier-portions">
                  <div className="portion-item">
                    <span className="portion-label">Protein</span>
                    <span className="portion-value">{defaults.protein_g}g</span>
                  </div>
                  <div className="portion-item">
                    <span className="portion-label">Base</span>
                    <span className="portion-value">{defaults.base_g}g</span>
                  </div>
                  <div className="portion-item">
                    <span className="portion-label">Veggies</span>
                    <span className="portion-value">{defaults.veg_g}g</span>
                  </div>
                </div>

                <div className="tier-price">
                  <span className="price-from">from</span>
                  <span className="price-amount">₹{tierData.price}</span>
                </div>

                <button className="tier-select-btn">Select & Customize</button>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="tier-customization">
          <div className="customization-header">
            <button onClick={() => setCustomizing(false)} className="back-btn">
              ← Back to Menu
            </button>
            <h3>Customize Your {proteinTiers[selectedTier].label} Bowl</h3>
          </div>

          <div className="customization-container">
            {/* Left - Customization Form */}
            <div className="customization-form">
              <div className="custom-section">
                <h4>Default Portions</h4>
                <ul className="portions-list">
                  <li>Protein: {customSelections.protein.grams}g</li>
                  <li>
                    {ingredientMacros.bases[customSelections.base.type]?.label}: {customSelections.base.grams}g
                  </li>
                  {customSelections.vegetables.map((veg, index) => (
                    <li key={index}>
                      {ingredientMacros.vegetables[veg.type]?.label}: {veg.grams}g
                    </li>
                  ))}
                </ul>
              </div>

              <div className="custom-section">
                <h4>Choose Your Protein Type</h4>
                <select
                  value={customSelections.protein.type}
                  onChange={(e) => handleProteinTypeChange(e.target.value)}
                  className="protein-select"
                >
                  <option value="">Select protein...</option>
                  {Object.entries(allProteins).map(([key, data]) => (
                    <option key={key} value={key}>{data.label}</option>
                  ))}
                </select>
              </div>

              <div className="custom-section">
                <h4>Add Toppers (Optional)</h4>

                <div className="topper-section">
                  <label className="topper-label">Bone Broth (FREE)</label>
                  <div className="topper-options">
                    <button
                      onClick={() => handleBrothChange(0)}
                      className={`topper-btn ${customSelections.toppers.broth_ml === 0 ? 'active' : ''}`}
                    >
                      None
                    </button>
                    <button
                      onClick={() => handleBrothChange(100)}
                      className={`topper-btn ${customSelections.toppers.broth_ml === 100 ? 'active' : ''}`}
                    >
                      100ml
                    </button>
                    <button
                      onClick={() => handleBrothChange(200)}
                      className={`topper-btn ${customSelections.toppers.broth_ml === 200 ? 'active' : ''}`}
                    >
                      200ml
                    </button>
                  </div>
                </div>

                <div className="topper-section">
                  <label className="topper-label">
                    <input
                      type="checkbox"
                      checked={customSelections.toppers.butter}
                      onChange={handleButterToggle}
                      className="topper-checkbox"
                    />
                    Add Butter (+₹10)
                  </label>
                </div>
              </div>
            </div>

            {/* Right - Summary */}
            <div className="tier-summary">
              <div className="summary-card">
                <h4>Your {proteinTiers[selectedTier].label} Bowl</h4>

                {customSelections.protein.type ? (
                  <>
                    <div className="summary-section">
                      <h5>Ingredients</h5>
                      <ul className="ingredients-list">
                        <li>
                          {allProteins[customSelections.protein.type]?.label}: {customSelections.protein.grams}g
                        </li>
                        <li>
                          {ingredientMacros.bases[customSelections.base.type]?.label}: {customSelections.base.grams}g
                        </li>
                        {customSelections.vegetables.map((veg, index) => (
                          <li key={index}>
                            {ingredientMacros.vegetables[veg.type]?.label}: {veg.grams}g
                          </li>
                        ))}
                        {customSelections.toppers.broth_ml > 0 && (
                          <li>Bone Broth: {customSelections.toppers.broth_ml}ml</li>
                        )}
                        {customSelections.toppers.butter && <li>Butter: Yes</li>}
                      </ul>
                      <p
                        className="summary-basis-note"
                        title="Weights follow the basis shown in the list: proteins and veggies are raw-weight references, rice is cooked-weight, and the final bowl is fully cooked/boiled."
                      >
                        <span className="summary-basis-note-icon" aria-hidden="true">i</span>
                        Weights follow the list basis shown; final bowl is fully cooked/boiled.
                      </p>
                    </div>

                    <div className="summary-section">
                      <h5>Nutritional Info</h5>
                      <p className="macros-note">(Proteins/veggies raw basis, rice cooked basis)</p>
                      <div className="macros-grid">
                        <div className="macro-item">
                          <span className="macro-label">Protein</span>
                          <span className="macro-value">{currentMacros.protein_g}g</span>
                        </div>
                        <div className="macro-item">
                          <span className="macro-label">Carbs</span>
                          <span className="macro-value">{currentMacros.carbs_g}g</span>
                        </div>
                        <div className="macro-item">
                          <span className="macro-label">Fiber</span>
                          <span className="macro-value">{currentMacros.fiber_g}g</span>
                        </div>
                      </div>
                    </div>

                    <div className="summary-section">
                      <div className="price-display">
                        <span className="price-amount">₹{currentPrice}</span>
                        <span className="price-label">per meal</span>
                      </div>
                    </div>

                    <button onClick={handleOrder} className="order-btn">
                      Add to Cart
                    </button>

                    {showSuccessMessage && (
                      <div className="success-message">
                        ✓ Added to cart! Continue adding more meals or checkout.
                      </div>
                    )}
                  </>
                ) : (
                  <div className="empty-state">
                    <p>👈 Select a protein type to continue</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ChooseFromTiers;
