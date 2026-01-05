import { Link } from 'react-router-dom';
import { useEffect } from 'react';
import './Home.css';
import cat1 from '../assets/images/cat1.png';
import dog1 from '../assets/images/dog1.png';
import dog2 from '../assets/images/dog2.png';

function Home() {
  useEffect(() => {
    // Ingredient ambient layer animation - multiple ingredients around the section
    const ingredientImages = [
      '/images/ingredients/pumpkin.png',
      '/images/ingredients/carrot.png',
      '/images/ingredients/green-beans.png',
      '/images/ingredients/sweet-potato.png',
      '/images/ingredients/strawberries.png',
      '/images/ingredients/blueberries.png',
      '/images/ingredients/egg.png',
      '/images/ingredients/chicken.png',
      '/images/ingredients/fish.png'
    ];

    // Check for reduced motion preference
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    if (prefersReducedMotion) return;

    const layer = document.querySelector('.ingredient-layer');
    if (!layer) {
      console.log('Ingredient layer not found');
      return;
    }

    console.log('Starting ingredient animation');

    // Preload images
    ingredientImages.forEach(src => {
      const img = new Image();
      img.src = src;
    });

    // Position presets for ingredients (scattered around)
    const positions = [
      { x: '10%', y: '15%', rotation: -15, size: 0.8 },
      { x: '85%', y: '20%', rotation: 20, size: 0.7 },
      { x: '15%', y: '75%', rotation: 10, size: 0.9 },
      { x: '80%', y: '70%', rotation: -20, size: 0.75 },
      { x: '50%', y: '25%', rotation: 5, size: 0.85 },
      { x: '25%', y: '45%', rotation: -10, size: 0.8 },
      { x: '70%', y: '50%', rotation: 15, size: 0.7 },
      { x: '40%', y: '80%', rotation: -5, size: 0.85 }
    ];

    let activeImages = [];
    let timeouts = [];
    let isCancelled = false;

    const createIngredient = (imageSrc, position, delay) => {
      const timeoutId = setTimeout(() => {
        if (isCancelled) return;

        const img = document.createElement('img');
        img.src = imageSrc;
        img.className = 'ingredient-img scattered';
        img.alt = '';
        img.style.left = position.x;
        img.style.top = position.y;
        img.style.transform = `translate(-50%, -50%) rotate(${position.rotation}deg) scale(${position.size})`;
        
        layer.appendChild(img);
        activeImages.push(img);

        console.log('Added ingredient:', imageSrc);

        // Fade in
        const fadeInTimeout = setTimeout(() => {
          if (!isCancelled) {
            img.classList.add('show');
          }
        }, 50);
        timeouts.push(fadeInTimeout);

        // Fade out after hold time
        const fadeOutTimeout = setTimeout(() => {
          if (!isCancelled) {
            img.classList.remove('show');
            
            // Remove from DOM after fade out
            const removeTimeout = setTimeout(() => {
              if (layer.contains(img)) {
                layer.removeChild(img);
              }
              activeImages = activeImages.filter(i => i !== img);
            }, 1200);
            timeouts.push(removeTimeout);
          }
        }, delay + 4000);
        timeouts.push(fadeOutTimeout);
      }, delay);
      
      timeouts.push(timeoutId);
    };

    let cycleIndex = 0;
    let lastPositionIndex = -1;

    const cycleIngredients = () => {
      if (isCancelled) return;

      // Pick random position different from last one
      let positionIndex;
      do {
        positionIndex = Math.floor(Math.random() * positions.length);
      } while (positionIndex === lastPositionIndex && positions.length > 1);
      
      lastPositionIndex = positionIndex;
      const position = positions[positionIndex];
      const imageSrc = ingredientImages[cycleIndex % ingredientImages.length];
      
      createIngredient(imageSrc, position, 100);
      
      cycleIndex++;
      
      // Schedule next ingredient
      const nextTimeout = setTimeout(cycleIngredients, 1800);
      timeouts.push(nextTimeout);
    };

    // Start the cycle after initial delay
    const mainTimeout = setTimeout(() => {
      cycleIngredients();
    }, 500);
    timeouts.push(mainTimeout);

    // Cleanup
    return () => {
      console.log('Cleaning up ingredient animation');
      isCancelled = true;
      timeouts.forEach(timeout => clearTimeout(timeout));
      activeImages.forEach(img => {
        if (layer.contains(img)) {
          layer.removeChild(img);
        }
      });
    };
  }, []);

  return (
    <div className="home">
      {/* 1. HERO SECTION - Food First */}
      <section className="hero hero-food-first">
        <div className="ingredient-layer" aria-hidden="true">
          {/* Ingredients will be dynamically added here */}
        </div>
        <div className="container">
          <div className="hero-content">
            <h1 className="hero-headline fade-in">Would you eat what your pet eats?</h1>
            <p className="hero-subheadline fade-in">
              We didn't like the answer either.<br />
              So we started cooking.
            </p>
            <p className="hero-supporting fade-in">
              Fresh, home-cooked meals for pets in South Delhi. Made daily.
            </p>
            <div className="hero-buttons fade-in">
              <div className="button-with-pet">
                <img src={cat1} alt="" className="pet-beside-btn pet-left" />
                <Link to="/make-your-meal" className="btn btn-primary">Build Your Pet's Meal</Link>
              </div>
              <div className="button-with-pet">
                <a href="#belief-section" className="btn btn-secondary">Why We Don't Store Food</a>
                <img src={dog1} alt="" className="pet-beside-btn pet-right pet-right-1" />
                <img src={dog2} alt="" className="pet-beside-btn pet-right pet-right-2" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CORE DRIVERS SECTION */}
      <section className="core-drivers">
        <div className="container">
          <h2 className="text-center mb-4">What Drives NovaPets</h2>
          
          <div className="drivers-grid">
            <div className="driver-card card-soft">
              <div className="driver-icon">🍳</div>
              <h3>Cooked Like Home</h3>
              <p>Fresh meals prepared daily in a real kitchen — not processed, not stored.</p>
            </div>

            <div className="driver-card card-soft">
              <div className="driver-icon">⚖️</div>
              <h3>Protein-First, Measured</h3>
              <p>Every meal is built around raw protein grams — never padded with rice.</p>
            </div>

            <div className="driver-card card-soft">
              <div className="driver-icon">📝</div>
              <h3>Simple, Intentional Recipes</h3>
              <p>Short ingredient lists. No spices, no onion or garlic — just what pets need.</p>
            </div>

            <div className="driver-card card-soft">
              <div className="driver-icon">🎯</div>
              <h3>Consistency Over Convenience</h3>
              <p>Same recipes, same care, every single day — even when it's harder.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. BELIEF SECTION */}
      <section id="belief-section" className="belief-section">
        <div className="container container-narrow">
          <div className="belief-content card">
            <h2 className="belief-headline">Pet food shouldn't be shelf-stable.</h2>
            
            <ul className="belief-points">
              <li>If it lasts months, it's processed.</li>
              <li>If it's processed, nutrition is compromised.</li>
              <li>We choose fresh — even when it's harder.</li>
            </ul>

            <p className="belief-note">Limited batches. Limited delivery slots.</p>
          </div>
        </div>
      </section>

      {/* 4. TRANSPARENCY SECTION */}
      <section className="transparency-section">
        <div className="container">
          <h2 className="text-center mb-4">Every gram matters.</h2>
          
          <div className="transparency-grid">
            <div className="transparency-item">
              <div className="transparency-icon">⚖️</div>
              <h4>Protein is weighed raw</h4>
              <p>No guessing. No estimates. Every protein portion is measured before cooking.</p>
            </div>

            <div className="transparency-item">
              <div className="transparency-icon">✋</div>
              <h4>You choose the grams</h4>
              <p>Build meals exactly to your pet's needs. 50g to 500g — you decide.</p>
            </div>

            <div className="transparency-item">
              <div className="transparency-icon">💰</div>
              <h4>Price follows protein — not packaging</h4>
              <p>Fair pricing based on what you order, not marketing.</p>
            </div>
          </div>

          <div className="text-center mt-4">
            <Link to="/make-your-meal" className="btn btn-primary">Build a Meal by Grams</Link>
          </div>
        </div>
      </section>

      {/* 5. FREE VALUE / TRUST SECTION */}
      <section className="trust-value-section">
        <div className="container">
          <div className="trust-value-grid">
            <div className="trust-value-card card-soft">
              <h3>🥣 Bone broth is always complimentary</h3>
              <p>Added nutrition and hydration — on us.</p>
            </div>

            <div className="trust-value-card card-soft">
              <h3>🚫 Cooking rules:</h3>
              <ul className="cooking-rules">
                <li>No onion / garlic</li>
                <li>No spices</li>
                <li>No salt</li>
                <li>No oil</li>
              </ul>
            </div>

            <div className="trust-value-card card-soft">
              <h3>📏 Portion guidance</h3>
              <p>Small pets: 100-200g<br />
              Medium pets: 200-350g<br />
              Large pets: 350-500g</p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. LOCAL + HUMAN SECTION */}
      <section className="local-human-section">
        <div className="container container-narrow">
          <div className="local-content card">
            <h2 className="text-center">A real kitchen in South Delhi.</h2>
            <p className="local-copy text-center">
              Not a factory. Not a warehouse.<br />
              Just people cooking fresh meals every day.
            </p>
            <div className="text-center mt-3">
              <Link to="/cat-boarding" className="btn btn-secondary">See Our HomeCare & Day Stay</Link>
            </div>
          </div>
        </div>
      </section>

      {/* 7. ORDERING FLOW SECTION */}
      <section className="ordering-flow-section">
        <div className="container">
          <h2 className="text-center mb-4">How It Works</h2>
          
          <div className="flow-steps">
            <div className="flow-step">
              <div className="flow-number">1</div>
              <h4>Build your meal</h4>
              <p>Choose protein, base, and portions</p>
            </div>

            <div className="flow-step">
              <div className="flow-number">2</div>
              <h4>Choose delivery time</h4>
              <p>Lunch or dinner slots</p>
            </div>

            <div className="flow-step">
              <div className="flow-number">3</div>
              <h4>Confirm on WhatsApp</h4>
              <p>Quick, personal communication</p>
            </div>

            <div className="flow-step">
              <div className="flow-number">4</div>
              <h4>Pay via UPI after confirmation</h4>
              <p>Simple and secure</p>
            </div>
          </div>

          <p className="flow-note text-center">
            Fresh food. Same-day cooking. Limited slots.
          </p>
        </div>
      </section>

      {/* 8. FINAL CTA */}
      <section className="final-cta">
        <div className="container">
          <div className="cta-content">
            <h2>Ready to feed better?</h2>
            <div className="cta-buttons">
              <Link to="/make-your-meal" className="btn btn-primary">Build Your Pet's Meal</Link>
              <Link to="/contact" className="btn btn-ghost">Talk to Us First</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
