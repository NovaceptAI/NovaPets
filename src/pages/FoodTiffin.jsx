import { Link } from 'react-router-dom';
import './FoodTiffin.css';

function FoodTiffin() {
  return (
    <div className="food-tiffin-page">
      <section className="tiffin-hero">
        <div className="container container-narrow">
          <h1 className="text-center">Food Service</h1>
          <p className="subtitle text-center">
            Choose how you want to order — full control or quick & easy
          </p>
        </div>
      </section>

      <section className="options-section">
        <div className="container">
          <div className="options-grid">
            {/* Option 1: NovaPets Menu */}
            <div className="option-card card">
              <div className="option-header">
                <div className="option-icon">⚡</div>
                <h2>NovaPets Menu</h2>
                <p className="option-tagline">Pre-Designed Balanced Bowls</p>
              </div>
              
              <Link to="/novapets-menu" className="btn btn-primary btn-large">
                View Menu →
              </Link>
              
              <div className="option-features">
                <ul>
                  <li>✓ Pre-designed balanced bowls</li>
                  <li>✓ Simple size selection (S / M / L)</li>
                  <li>✓ Quick protein customization</li>
                  <li>✓ Trusted portions for every pet size</li>
                </ul>
              </div>

              <div className="option-description">
                <p>
                  <strong>Best for:</strong> Quick ordering with pre-portioned meals. 
                  Just pick your pet's size, choose the protein, and you're done. Perfectly balanced every time.
                </p>
              </div>
            </div>

            {/* Option 2: Custom Meal Builder */}
            <div className="option-card card">
              <div className="option-header">
                <div className="option-icon">🎯</div>
                <h2>Customize Your Meal</h2>
                <p className="option-tagline">Have Control</p>
              </div>
              
              <Link to="/make-your-meal" className="btn btn-primary btn-large">
                Start Building →
              </Link>
              
              <div className="option-features">
                <ul>
                  <li>✓ Choose exact protein type (chicken, fish, egg)</li>
                  <li>✓ Control every gram — protein, base, veggies</li>
                  <li>✓ See real-time macros & pricing</li>
                  <li>✓ Perfect for specific dietary needs</li>
                </ul>
              </div>

              <div className="option-description">
                <p>
                  <strong>Best for:</strong> Pet parents who want complete control over ingredients and portions. 
                  Ideal if your pet has specific dietary requirements or you prefer to fine-tune every detail.
                </p>
              </div>
            </div>
          </div>

          {/* Info Banner */}
          <div className="info-banner">
            <p>
              🏠 <strong>Both options:</strong> Same fresh ingredients, same home-cooked quality, delivered across Delhi within 2 hours
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default FoodTiffin;
