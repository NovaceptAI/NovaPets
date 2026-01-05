import { useState, useEffect } from 'react';
import ingredientMacros from '../data/ingredientMacros';
import { calculateMacros, classifyProteinTier, calculatePrice } from '../utils/foodCalculations';
import './MakeYourMeal.css';

function MakeYourMeal({ onOrderClick }) {
  const [selections, setSelections] = useState({
    protein: { type: '', grams: 0 },
    base: { type: '', grams: 0 },
    vegetables: [],
    toppers: { broth_ml: 0, butter: false }
  });

  const [macros, setMacros] = useState({ protein_g: 0, fat_g: 0, carbs_g: 0, fiber_g: 0 });
  const [tier, setTier] = useState(null);
  const [totalPrice, setTotalPrice] = useState(0);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);

  // Quick buttons for protein grams
  const proteinQuickButtons = [100, 150, 200, 250, 300, 400, 500];

  // Recalculate macros and price whenever selections change
  useEffect(() => {
    const calculatedMacros = calculateMacros(selections);
    setMacros(calculatedMacros);

    const proteinTier = classifyProteinTier(calculatedMacros.protein_g);
    setTier(proteinTier);

    // Calculate total vegetable grams
    const totalVegGrams = selections.vegetables.reduce((sum, veg) => sum + veg.grams, 0);

    // Calculate price using new variable pricing
    const price = calculatePrice(
      selections.protein.type,
      selections.protein.grams,
      selections.toppers,
      selections.base.grams,
      totalVegGrams
    );
    setTotalPrice(price);
  }, [selections]);

  // Update protein selection
  const handleProteinChange = (type) => {
    setSelections(prev => ({
      ...prev,
      protein: { ...prev.protein, type }
    }));
  };

  const handleProteinGrams = (grams) => {
    setSelections(prev => ({
      ...prev,
      protein: { ...prev.protein, grams: parseInt(grams) || 0 }
    }));
  };

  // Update base selection
  const handleBaseChange = (type) => {
    setSelections(prev => ({
      ...prev,
      base: { ...prev.base, type }
    }));
  };

  const handleBaseGrams = (grams) => {
    setSelections(prev => ({
      ...prev,
      base: { ...prev.base, grams: parseInt(grams) || 0 }
    }));
  };

  // Update vegetable selection
  const handleVegAdd = (type) => {
    setSelections(prev => ({
      ...prev,
      vegetables: [...prev.vegetables, { type, grams: 0 }]
    }));
  };

  const handleVegRemove = (index) => {
    setSelections(prev => ({
      ...prev,
      vegetables: prev.vegetables.filter((_, i) => i !== index)
    }));
  };

  const handleVegGrams = (index, grams) => {
    setSelections(prev => ({
      ...prev,
      vegetables: prev.vegetables.map((veg, i) =>
        i === index ? { ...veg, grams: parseInt(grams) || 0 } : veg
      )
    }));
  };

  // Update toppers
  const handleBrothChange = (ml) => {
    setSelections(prev => ({
      ...prev,
      toppers: { ...prev.toppers, broth_ml: ml }
    }));
  };

  const handleButterToggle = () => {
    setSelections(prev => ({
      ...prev,
      toppers: { ...prev.toppers, butter: !prev.toppers.butter }
    }));
  };

  // Get all available proteins (combining proteins, fish, eggs)
  const allProteins = {
    ...ingredientMacros.proteins,
    ...ingredientMacros.fish,
    ...ingredientMacros.eggs
  };

  // Get available vegetables not already selected
  const availableVegetables = Object.keys(ingredientMacros.vegetables).filter(
    vegKey => !selections.vegetables.some(v => v.type === vegKey)
  );

  return (
    <div className="make-your-meal">
      <div className="meal-builder-header">
        <h2>🍲 Make Your Meal</h2>
        <p>Build a custom meal, gram by gram. Choose your protein, base, veggies, and toppers.</p>
      </div>

      <div className="meal-builder-container">
        {/* Left Side - Builder Steps */}
        <div className="builder-steps">

          {/* Step 1: Protein */}
          <div className="builder-step">
            <div className="step-header">
              <span className="step-number">1</span>
              <h3>Choose Your Protein</h3>
            </div>
            <div className="step-content">
              <select
                value={selections.protein.type}
                onChange={(e) => handleProteinChange(e.target.value)}
                className="ingredient-select"
              >
                <option value="">Select protein...</option>
                {Object.entries(allProteins).map(([key, data]) => (
                  <option key={key} value={key}>{data.label}</option>
                ))}
              </select>

              {selections.protein.type && (
                <div className="grams-input-section">
                  <label>How many grams? (50-500g)</label>
                  <div className="quick-buttons">
                    {proteinQuickButtons.map(amount => (
                      <button
                        key={amount}
                        onClick={() => handleProteinGrams(amount)}
                        className={`quick-btn ${selections.protein.grams === amount ? 'active' : ''}`}
                      >
                        {amount}g
                      </button>
                    ))}
                  </div>
                  <input
                    type="range"
                    value={selections.protein.grams || 50}
                    onChange={(e) => handleProteinGrams(e.target.value)}
                    className="grams-slider"
                    min="50"
                    max="500"
                    step="10"
                  />
                  <input
                    type="number"
                    value={selections.protein.grams || ''}
                    onChange={(e) => {
                      const val = parseInt(e.target.value) || 0;
                      handleProteinGrams(Math.min(Math.max(val, 50), 500));
                    }}
                    placeholder="Or enter custom (50-500g)"
                    className="grams-input"
                    min="50"
                    max="500"
                    step="10"
                  />
                  {selections.protein.grams >= 500 && (
                    <p className="max-protein-note">
                      ⚠️ Max 500g per meal. Need more? Add another meal to cart!
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Step 2: Base */}
          <div className="builder-step">
            <div className="step-header">
              <span className="step-number">2</span>
              <h3>Choose Your Base</h3>
            </div>
            <div className="step-content">
              <select
                value={selections.base.type}
                onChange={(e) => handleBaseChange(e.target.value)}
                className="ingredient-select"
              >
                <option value="">Select base...</option>
                {Object.entries(ingredientMacros.bases).map(([key, data]) => (
                  <option key={key} value={key}>{data.label}</option>
                ))}
              </select>

              {selections.base.type && (
                <div className="grams-input-section">
                  <label>How many grams?</label>
                  <div className="quick-buttons">
                    {[20, 30, 40, 50, 60, 80].map(amount => (
                      <button
                        key={amount}
                        onClick={() => handleBaseGrams(amount)}
                        className={`quick-btn ${selections.base.grams === amount ? 'active' : ''}`}
                      >
                        {amount}g
                      </button>
                    ))}
                  </div>
                  <input
                    type="number"
                    value={selections.base.grams || ''}
                    onChange={(e) => handleBaseGrams(e.target.value)}
                    placeholder="Or enter custom amount"
                    className="grams-input"
                    min="0"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Step 3: Vegetables */}
          <div className="builder-step">
            <div className="step-header">
              <span className="step-number">3</span>
              <h3>Add Vegetables (Optional)</h3>
            </div>
            <div className="step-content">
              {selections.vegetables.map((veg, index) => (
                <div key={index} className="veg-item">
                  <div className="veg-header">
                    <span className="veg-label">
                      {ingredientMacros.vegetables[veg.type]?.label}
                    </span>
                    <button
                      onClick={() => handleVegRemove(index)}
                      className="remove-veg-btn"
                      aria-label="Remove vegetable"
                    >
                      ×
                    </button>
                  </div>
                  <div className="grams-input-section">
                    <input
                      type="number"
                      value={veg.grams || ''}
                      onChange={(e) => handleVegGrams(index, e.target.value)}
                      placeholder="Enter grams"
                      className="grams-input"
                      min="0"
                    />
                  </div>
                </div>
              ))}

              {availableVegetables.length > 0 && (
                <select
                  onChange={(e) => {
                    if (e.target.value) {
                      handleVegAdd(e.target.value);
                      e.target.value = '';
                    }
                  }}
                  className="ingredient-select"
                >
                  <option value="">+ Add a vegetable</option>
                  {availableVegetables.map(vegKey => (
                    <option key={vegKey} value={vegKey}>
                      {ingredientMacros.vegetables[vegKey].label}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {/* Step 4: Toppers */}
          <div className="builder-step">
            <div className="step-header">
              <span className="step-number">4</span>
              <h3>Add Toppers (Optional)</h3>
            </div>
            <div className="step-content">
              <div className="topper-section">
                <label className="topper-label">Bone Broth (FREE)</label>
                <div className="topper-options">
                  <button
                    onClick={() => handleBrothChange(0)}
                    className={`topper-btn ${selections.toppers.broth_ml === 0 ? 'active' : ''}`}
                  >
                    None
                  </button>
                  <button
                    onClick={() => handleBrothChange(100)}
                    className={`topper-btn ${selections.toppers.broth_ml === 100 ? 'active' : ''}`}
                  >
                    100ml
                  </button>
                  <button
                    onClick={() => handleBrothChange(200)}
                    className={`topper-btn ${selections.toppers.broth_ml === 200 ? 'active' : ''}`}
                  >
                    200ml
                  </button>
                </div>
              </div>

              <div className="topper-section">
                <label className="topper-label">
                  <input
                    type="checkbox"
                    checked={selections.toppers.butter}
                    onChange={handleButterToggle}
                    className="topper-checkbox"
                  />
                  Add Butter (+₹10)
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Live Output */}
        <div className="meal-output">
          <div className="output-card">
            <h3>Your Meal Summary</h3>

            {selections.protein.type && selections.protein.grams > 0 ? (
              <>
                <div className="output-section">
                  <h4>Ingredients</h4>
                  <ul className="ingredients-list">
                    {selections.protein.type && selections.protein.grams > 0 && (
                      <li>
                        {allProteins[selections.protein.type]?.label}: {selections.protein.grams}g
                      </li>
                    )}
                    {selections.base.type && selections.base.grams > 0 && (
                      <li>
                        {ingredientMacros.bases[selections.base.type]?.label}: {selections.base.grams}g
                      </li>
                    )}
                    {selections.vegetables.map((veg, index) => (
                      veg.grams > 0 && (
                        <li key={index}>
                          {ingredientMacros.vegetables[veg.type]?.label}: {veg.grams}g
                        </li>
                      )
                    ))}
                    {selections.toppers.broth_ml > 0 && (
                      <li>Bone Broth: {selections.toppers.broth_ml}ml</li>
                    )}
                    {selections.toppers.butter && <li>Butter: Yes</li>}
                  </ul>
                </div>

                <div className="output-section">
                  <h4>Nutritional Info</h4>
                  <p className="macros-note">(Calculated from RAW ingredients)</p>
                  <div className="macros-grid">
                    <div className="macro-item">
                      <span className="macro-label">Protein</span>
                      <span className="macro-value">{macros.protein_g}g</span>
                    </div>
                    <div className="macro-item">
                      <span className="macro-label">Carbs</span>
                      <span className="macro-value">{macros.carbs_g}g</span>
                    </div>
                    <div className="macro-item">
                      <span className="macro-label">Fiber</span>
                      <span className="macro-value">{macros.fiber_g}g</span>
                    </div>
                  </div>
                </div>

                {tier && (
                  <div className="output-section">
                    <h4>Pricing</h4>
                    <div className="tier-badge">{tier.label}</div>
                    <p className="tier-explanation">
                      Based on {macros.protein_g}g total protein
                    </p>
                    <div className="price-display">
                      <span className="price-amount">₹{totalPrice}</span>
                      <span className="price-label">per meal</span>
                    </div>
                  </div>
                )}

                <button
                  onClick={() => {
                    onOrderClick({ selections, macros, tier, price: totalPrice });
                    setShowSuccessMessage(true);
                    setTimeout(() => setShowSuccessMessage(false), 3000);
                  }}
                  className="order-btn"
                >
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
                <p>👈 Start by selecting a protein and amount</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default MakeYourMeal;
