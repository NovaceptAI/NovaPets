import './PortionTransparency.css';

function PortionTransparency() {
  return (
    <div className="portion-transparency">
      <div className="transparency-header">
        <h2>🥘 Plain Food, Clear Portions</h2>
        <p>What we cook, how we cook it, and why it matters.</p>
      </div>

      <div className="transparency-grid">
        <div className="transparency-card">
          <div className="card-icon">🚫</div>
          <h3>No Spices, No Shortcuts</h3>
          <p>
            Every meal is plain food—no spices, no onion or garlic, no salt, no oil.
            Just clean, natural ingredients your pet's body can process easily.
          </p>
        </div>

        <div className="transparency-card">
          <div className="card-icon">⚖️</div>
          <h3>Macros Calculated from RAW</h3>
          <p>
            All nutritional values you see are based on RAW ingredient weights.
            We cook with care, but the grams you select are what goes in the pot before cooking.
          </p>
        </div>

        <div className="transparency-card">
          <div className="card-icon">🧈</div>
          <h3>Optional Toppers Only</h3>
          <p>
            Want to add richness? Choose bone broth or butter as toppers.
            Otherwise, the meal stays completely plain—gentle on digestion, easy on the stomach.
          </p>
        </div>
      </div>
    </div>
  );
}

export default PortionTransparency;
