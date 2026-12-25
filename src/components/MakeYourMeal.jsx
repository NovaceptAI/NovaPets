import { useMemo, useState } from 'react';
import ingredientMacros from '../data/ingredientMacros';
import proteinMultipliers from '../data/proteinMultipliers';
import { calculateMacros, classifyProteinTier, calculatePrice } from '../utils/foodCalculations';
import PricingChart from './PricingChart';
import './MakeYourMeal.css';

function MakeYourMeal({ onOrderClick }) {
  const [selections, setSelections] = useState({
    proteins: [],
    base: { type: 'rice_white', grams: 100 },
    vegetables: [],
    toppers: { broth_ml: 0, butter: false }
  });

  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [showPricing, setShowPricing] = useState(false);

  // Quick buttons for protein grams
  const proteinQuickButtons = [100, 150, 200, 250, 300, 400, 500];

  const macros = useMemo(() => calculateMacros(selections), [selections]);
  const tier = useMemo(() => classifyProteinTier(macros.protein_g), [macros.protein_g]);
  const totalPrice = useMemo(() => {
    const totalVegGrams = selections.vegetables.reduce((sum, veg) => sum + veg.grams, 0);
    return calculatePrice(
      selections.proteins,
      0,
      selections.toppers,
      selections.base.grams,
      totalVegGrams
    );
  }, [selections]);

  const handleProteinAdd = (type) => {
    if (selections.proteins.length >= 4) return;
    // For eggs, initialize with count (number of eggs), otherwise use grams
    const isEgg = type.includes('egg');
    setSelections(prev => ({ 
      ...prev, 
      proteins: [...prev.proteins, { 
        type, 
        grams: isEgg ? 100 : 200, // 2 eggs, about 50g each
        count: isEgg ? 2 : undefined // 2 eggs as default
      }] 
    }));
  };

  const handleProteinRemove = (index) => {
    setSelections(prev => ({ ...prev, proteins: prev.proteins.filter((_, i) => i !== index) }));
  };

  const handleProteinGrams = (index, grams) => {
    const gramsNum = parseInt(grams) || 0;
    const limitedGrams = Math.min(gramsNum, 500);
    setSelections(prev => ({
      ...prev,
      proteins: prev.proteins.map((protein, i) => i === index ? { ...protein, grams: limitedGrams } : protein)
    }));
  };

  const handleProteinCount = (index, count) => {
    const countNum = parseInt(count) || 0;
    const limitedCount = Math.min(countNum, 10); // max 10 eggs
    const gramsFromCount = limitedCount * 50; // 1 egg ≈ 50g
    setSelections(prev => ({
      ...prev,
      proteins: prev.proteins.map((protein, i) => 
        i === index ? { ...protein, count: limitedCount, grams: gramsFromCount } : protein
      )
    }));
  };

  const handleBaseChange = (type) => {
    setSelections(prev => ({ ...prev, base: { ...prev.base, type } }));
  };

  const handleBaseGrams = (grams) => {
    const gramsNum = parseInt(grams) || 0;
    const limitedGrams = Math.min(gramsNum, 500);
    setSelections(prev => ({ ...prev, base: { ...prev.base, grams: limitedGrams } }));
  };

  const handleVegAdd = (type) => {
    setSelections(prev => ({ ...prev, vegetables: [...prev.vegetables, { type, grams: 0 }] }));
  };

  const handleVegRemove = (index) => {
    setSelections(prev => ({ ...prev, vegetables: prev.vegetables.filter((_, i) => i !== index) }));
  };

  const handleVegGrams = (index, grams) => {
    const gramsNum = parseInt(grams) || 0;
    const limitedGrams = Math.min(gramsNum, 500);
    setSelections(prev => ({
      ...prev,
      vegetables: prev.vegetables.map((veg, i) => i === index ? { ...veg, grams: limitedGrams } : veg)
    }));
  };

  const handleBrothChange = (ml) => {
    setSelections(prev => ({ ...prev, toppers: { ...prev.toppers, broth_ml: ml } }));
  };

  const handleButterToggle = () => {
    setSelections(prev => ({ ...prev, toppers: { ...prev.toppers, butter: !prev.toppers.butter } }));
  };

  // Calculate individual ingredient prices
  const calculateProteinPrice = (type, grams) => {
    const multiplier = proteinMultipliers.multipliers[type]?.multiplier || 1.0;
    const baseRate = proteinMultipliers.base_rate;
    return Math.round((grams / 100) * baseRate * multiplier);
  };

  const calculateBasePrice = (grams) => {
    return Math.round(grams * 0.04); // ₹1 per 25g = ₹0.04 per gram
  };

  const calculateVegPrice = (grams) => {
    return Math.round(grams * 0.04); // ₹1 per 25g = ₹0.04 per gram
  };

  const allProteins = {
    ...ingredientMacros.proteins,
    ...ingredientMacros.fish,
    ...ingredientMacros.eggs
  };

  const availableProteins = Object.keys(allProteins).filter(
    proteinKey => !selections.proteins.some(p => p.type === proteinKey)
  );

  const availableVegetables = Object.keys(ingredientMacros.vegetables).filter(
    vegKey => !selections.vegetables.some(v => v.type === vegKey)
  );

  return (
    <div className="make-your-meal">
      {/* Pricing Info Button */}
      <button className="info-button" onClick={() => setShowPricing(true)} title="View Pricing Guide">
        <span>ℹ️</span>
      </button>

      {/* Pricing Chart Modal */}
      <PricingChart isOpen={showPricing} onClose={() => setShowPricing(false)} />
      <div className="meal-builder-container">
        {/* Left Side - Builder Steps */}
        <div className="builder-steps">

          {/* Step 1: Protein */}
          <div className="builder-step">
            <div className="step-header">
              <span className="step-number">1</span>
              <h3>Choose Your Protein(s)</h3>
              <span style={{ fontSize: '0.85rem', color: '#6B5D52', fontWeight: 'normal' }}>(Max 4)</span>
            </div>
            <div className="step-content">
              {selections.proteins.map((protein, index) => {
                const isEgg = protein.type.includes('egg');
                return (
                <div key={index} className="veggie-item">
                  <div className="veggie-header">
                    <span className="protein-number">{index + 1}</span>
                    <span className="veg-label">{allProteins[protein.type]?.label}</span>
                    <button onClick={() => handleProteinRemove(index)} className="remove-veg-btn">×</button>
                  </div>
                  {isEgg ? (
                    /* Egg Count Input */
                    <div className="grams-input-section">
                      <label>Number of Eggs (max 10)</label>
                      <div className="quick-buttons">
                        {[1, 2, 3, 4, 5, 6].map(count => (
                          <button
                            key={count}
                            onClick={() => handleProteinCount(index, count)}
                            className={`quick-btn ${protein.count === count ? 'active' : ''}`}
                          >
                            {count} egg{count > 1 ? 's' : ''}
                          </button>
                        ))}
                      </div>
                      <input
                        type="number"
                        value={protein.count || ''}
                        onChange={(e) => handleProteinCount(index, e.target.value)}
                        placeholder="Enter number of eggs"
                        className="grams-input"
                        min="0"
                        max="10"
                      />
                      <p style={{ fontSize: '0.8rem', color: '#6B5D52', marginTop: '0.5rem' }}>
                        ≈ {protein.grams}g total
                      </p>
                    </div>
                  ) : (
                    /* Regular Grams Input */
                    <div className="grams-input-section">
                      <div className="quick-buttons">
                        {proteinQuickButtons.map(amount => (
                          <button
                            key={amount}
                            onClick={() => handleProteinGrams(index, amount)}
                            className={`quick-btn ${protein.grams === amount ? 'active' : ''}`}
                          >
                            {amount}g
                          </button>
                        ))}
                      </div>
                      <input
                        type="number"
                        value={protein.grams || ''}
                        onChange={(e) => handleProteinGrams(index, e.target.value)}
                        placeholder="Enter grams (max 500)"
                        className="grams-input"
                        min="0"
                        max="500"
                      />
                    </div>
                  )}
                </div>
              )})}

              {availableProteins.length > 0 && selections.proteins.length < 4 && (
                <>
                  <p style={{ marginBottom: '0.5rem', fontSize: '0.9rem', color: '#6B5D52' }}>
                    {selections.proteins.length === 0 ? 'Select your protein(s):' : 'Add more proteins:'}
                  </p>
                  <div className="ingredient-grid">
                    {availableProteins.map(proteinKey => (
                      <button
                        key={proteinKey}
                        onClick={() => handleProteinAdd(proteinKey)}
                        className="ingredient-box"
                      >
                        <div className="ingredient-icon">
                          {proteinKey.includes('chicken') && '🐔'}
                          {(proteinKey.includes('goat') || proteinKey.includes('lamb') || proteinKey.includes('mutton')) && '🐑'}
                          {(proteinKey.includes('salmon') || proteinKey.includes('tuna')) && '🍣'}
                          {proteinKey.includes('basa') && '🐠'}
                          {(proteinKey.includes('mackerel') || proteinKey.includes('sardines') || proteinKey.includes('sole')) && '🐟'}
                          {proteinKey.includes('egg') && '🥚'}
                          {proteinKey.includes('paneer') && '🧀'}
                          {proteinKey.includes('liver') && '🫀'}
                        </div>
                        <div className="ingredient-label">{allProteins[proteinKey].label}</div>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Step 2: Base (Rice) */}
          <div className="builder-step">
            <div className="step-header">
              <span className="step-number">2</span>
              <h3>Choose Your Base</h3>
            </div>
            <div className="step-content">
              <div className="ingredient-grid">
                {Object.entries(ingredientMacros.bases).map(([key, data]) => (
                  <button
                    key={key}
                    onClick={() => handleBaseChange(key)}
                    className={`ingredient-box ${selections.base.type === key ? 'selected' : ''}`}
                  >
                    <div className="ingredient-icon">
                      {key.includes('rice') && '🍚'}
                      {key.includes('quinoa') && '🌾'}
                      {key.includes('oats') && '🥣'}
                    </div>
                    <div className="ingredient-label">{data.label}</div>
                  </button>
                ))}
              </div>

              <div className="grams-input-section">
                <label>Base Amount (grams, max 500)</label>
                <input
                  type="number"
                  value={selections.base.grams || ''}
                  onChange={(e) => handleBaseGrams(e.target.value)}
                  placeholder="Enter grams (max 500)"
                  className="grams-input"
                  min="0"
                  max="500"
                />
              </div>
            </div>
          </div>

          {/* Step 3: Vegetables */}
          <div className="builder-step">
            <div className="step-header">
              <span className="step-number">3</span>
              <h3>Add Vegetables</h3>
            </div>
            <div className="step-content">
              {selections.vegetables.map((veg, index) => (
                <div key={index} className="veggie-item">
                  <div className="veggie-header">
                    <span className="veg-label">{ingredientMacros.vegetables[veg.type]?.label}</span>
                    <button onClick={() => handleVegRemove(index)} className="remove-veg-btn">×</button>
                  </div>
                  <input
                    type="number"
                    value={veg.grams || ''}
                    onChange={(e) => handleVegGrams(index, e.target.value)}
                    placeholder="Enter grams (max 500)"
                    className="grams-input"
                    min="0"
                    max="500"
                  />
                </div>
              ))}

              {availableVegetables.length > 0 && (
                <>
                  <p style={{ marginBottom: '0.5rem', fontSize: '0.9rem', color: '#6B5D52' }}>Add more vegetables:</p>
                  <div className="ingredient-grid">
                    {availableVegetables.map(vegKey => (
                      <button
                        key={vegKey}
                        onClick={() => handleVegAdd(vegKey)}
                        className="ingredient-box"
                      >
                        <div className="ingredient-icon">
                          {vegKey.includes('pumpkin') && '🎃'}
                          {vegKey.includes('carrot') && '🥕'}
                          {vegKey.includes('sweet') && '🍠'}
                          {vegKey.includes('green') && '🫛'}
                          {vegKey.includes('lauki') && '🥒'}
                          {vegKey.includes('spinach') && '🥬'}
                          {vegKey.includes('broccoli') && '🥦'}
                        </div>
                        <div className="ingredient-label">{ingredientMacros.vegetables[vegKey].label}</div>
                      </button>
                    ))}
                  </div>
                </>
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
                  <button onClick={() => handleBrothChange(0)} className={`topper-btn ${selections.toppers.broth_ml === 0 ? 'active' : ''}`}>None</button>
                  <button onClick={() => handleBrothChange(100)} className={`topper-btn ${selections.toppers.broth_ml === 100 ? 'active' : ''}`}>100ml</button>
                  <button onClick={() => handleBrothChange(200)} className={`topper-btn ${selections.toppers.broth_ml === 200 ? 'active' : ''}`}>200ml</button>
                </div>
              </div>

              <div className="topper-section">
                <label className="topper-label">
                  <input type="checkbox" checked={selections.toppers.butter} onChange={handleButterToggle} className="topper-checkbox" />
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

            {selections.proteins.length > 0 && selections.proteins.some(p => p.grams > 0) ? (
              <>
                <div className="output-section">
                  <h4>Ingredients</h4>
                  <ul className="ingredients-list">
                    {selections.proteins.map((protein, index) => {
                      const proteinPrice = protein.grams > 0 ? calculateProteinPrice(protein.type, protein.grams) : 0;
                      return protein.grams > 0 && (
                        <li key={index}>
                          <span>{allProteins[protein.type]?.label}: {protein.grams}g</span>
                          <span className="ingredient-price">₹{proteinPrice}</span>
                        </li>
                      );
                    })}
                    {selections.base.type && selections.base.grams > 0 && (
                      <li>
                        <span>{ingredientMacros.bases[selections.base.type]?.label}: {selections.base.grams}g</span>
                        <span className="ingredient-price">₹{calculateBasePrice(selections.base.grams)}</span>
                      </li>
                    )}
                    {selections.vegetables.map((veg, index) => {
                      const vegPrice = veg.grams > 0 ? calculateVegPrice(veg.grams) : 0;
                      return veg.grams > 0 && (
                        <li key={index}>
                          <span>{ingredientMacros.vegetables[veg.type]?.label}: {veg.grams}g</span>
                          <span className="ingredient-price">₹{vegPrice}</span>
                        </li>
                      );
                    })}
                    {selections.toppers.broth_ml > 0 && (
                      <li>
                        <span>Bone Broth: {selections.toppers.broth_ml}ml</span>
                        <span className="ingredient-price">FREE</span>
                      </li>
                    )}
                    {selections.toppers.butter && (
                      <li>
                        <span>Butter: Yes</span>
                        <span className="ingredient-price">₹10</span>
                      </li>
                    )}
                  </ul>
                  <p
                    className="summary-basis-note"
                    title="Weights follow the basis shown in the list: proteins and veggies are raw-weight references, rice is cooked-weight, and the final bowl is fully cooked/boiled."
                  >
                    <span className="summary-basis-note-icon" aria-hidden="true">i</span>
                    Weights follow the list basis shown; final bowl is fully cooked/boiled.
                  </p>
                </div>

                <div className="output-section">
                  <h4>Nutritional Info</h4>
                  <p className="macros-note">(Proteins/veggies raw basis, rice cooked basis)</p>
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
                    <p className="tier-explanation">Based on {macros.protein_g}g total protein</p>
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
                <p>👈 Start by selecting your protein(s)</p>
                <p style={{ fontSize: '0.85rem', color: '#6B5D52', marginTop: '0.5rem' }}>You can add up to 4 different proteins</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default MakeYourMeal;
