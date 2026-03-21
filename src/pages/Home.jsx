import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import menuData from '../../NOVAPETS_MENU.json';
import { BOWL_PROMO_PERCENT, getPromoPrice } from '../utils/promoPricing';
import './Home.css';

const FEATURED_FIXED_ITEM_ID = 'chicken_classic_rice';

const getLocalDayKey = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const createSeedFromString = (value) => {
  let seed = 0;

  for (let index = 0; index < value.length; index += 1) {
    seed = (seed * 31 + value.charCodeAt(index)) >>> 0;
  }

  return seed || 1;
};

const createSeededRandom = (seed) => {
  let current = seed >>> 0;

  return () => {
    current = (current * 1664525 + 1013904223) >>> 0;
    return current / 4294967296;
  };
};

const shuffleWithSeed = (items, seedKey) => {
  const shuffled = [...items];
  const random = createSeededRandom(createSeedFromString(seedKey));

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }

  return shuffled;
};

const getItemPriceForSize = (item, size) => {
  if (item.prices?.[size] !== undefined) {
    return item.prices[size];
  }

  if (item.veg_only?.prices?.[size] !== undefined) {
    return item.veg_only.prices[size];
  }

  return null;
};

const getFlattenedMenuItems = () => (
  menuData.categories.flatMap((category) => {
    if (category.subgroups) {
      return category.subgroups.flatMap((subgroup) => (
        subgroup.items.map((item) => ({
          ...item,
          categoryId: category.id
        }))
      ));
    }

    return (category.items || []).map((item) => ({
      ...item,
      categoryId: category.id
    }));
  })
);

const buildFeaturedMenuItems = (dayKey) => {
  const defaultSize = menuData.ui_rules.default_size;
  const allItems = getFlattenedMenuItems()
    .map((item) => {
      const price = getItemPriceForSize(item, defaultSize);

      if (price === null) {
        return null;
      }

      const isPromoEligible = defaultSize !== 'XS';

      return {
        id: item.id,
        name: item.name,
        description: item.description,
        categoryId: item.categoryId,
        link: `/novapets-menu#${item.categoryId}`,
        imageSrc: `/images/menu-items/${item.id}.jpg`,
        size: defaultSize,
        price,
        promoPrice: isPromoEligible ? getPromoPrice(price) : price,
        showPromo: isPromoEligible
      };
    })
    .filter(Boolean);

  const fixedItem = allItems.find((item) => item.id === FEATURED_FIXED_ITEM_ID) || null;
  const rotatingItems = allItems.filter((item) => item.id !== FEATURED_FIXED_ITEM_ID);
  const shuffledRotatingItems = shuffleWithSeed(rotatingItems, `${dayKey}:${defaultSize}`);

  if (!fixedItem) {
    return shuffledRotatingItems.slice(0, 3);
  }

  return [fixedItem, ...shuffledRotatingItems.slice(0, 2)];
};

function Home() {
  const [kitchenStatus, setKitchenStatus] = useState('live');
  const [orderCount, setOrderCount] = useState(0);
  const featuredMenuItems = buildFeaturedMenuItems(getLocalDayKey());

  // Order counter: starts at 0, +1 per hour between 9am-7pm (today only)
  useEffect(() => {
    const calcOrders = () => {
      const now = new Date();
      const hour = now.getHours();
      let todayOrders = 0;
      if (hour >= 9 && hour < 19) {
        todayOrders = hour - 9;
      } else if (hour >= 19) {
        todayOrders = 10;
      }
      setOrderCount(todayOrders);
    };

    calcOrders();
    const interval = setInterval(calcOrders, 60000);
    return () => clearInterval(interval);
  }, []);

  // Check kitchen hours (closed 10pm-8am)
  useEffect(() => {
    const checkKitchenStatus = () => {
      const now = new Date();
      const hour = now.getHours();
      // Closed between 22:00 (10pm) and 8:00 (8am)
      if (hour >= 22 || hour < 8) {
        setKitchenStatus('closed');
      } else {
        setKitchenStatus('live');
      }
    };
    
    checkKitchenStatus();
    // Check every minute
    const interval = setInterval(checkKitchenStatus, 60000);
    
    return () => clearInterval(interval);
  }, []);
  useEffect(() => {
    // Ambient layer animation - food items, dogs and cats
    const ambientImages = [
      '/images/menu-items/chicken_classic_rice.jpg',
      '/images/menu-items/fish_salmon_premium_coat.jpg',
      '/images/menu-items/mutton_classic_rice.jpg',
      '/images/menu-items/egg_scrambled_rice.jpg',
      '/images/pets/cat-1.jpg',
      '/images/menu-items/chicken_pumpkin_comfort.jpg'
    ];

    // Check for reduced motion preference
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    if (prefersReducedMotion) return;

    let isCancelled = false;
    let activeImages = [];
    let timeouts = [];

    const startAnimation = () => {
      const layer = document.querySelector('.ingredient-layer');
      if (!layer) {
        return;
      }

      // Clear any existing ingredients first
      layer.innerHTML = '';

      // Preload images
      ambientImages.forEach(src => {
        const img = new Image();
        img.src = src;
      });

      // Position presets for ingredients (more positions for fuller background)
      const positions = [
        { x: '10%', y: '15%', rotation: -15, size: 0.75 },
        { x: '88%', y: '18%', rotation: 20, size: 0.65 },
        { x: '12%', y: '78%', rotation: 10, size: 0.8 },
        { x: '82%', y: '72%', rotation: -20, size: 0.7 },
        { x: '50%', y: '22%', rotation: 5, size: 0.75 },
        { x: '22%', y: '42%', rotation: -10, size: 0.75 },
        { x: '72%', y: '48%', rotation: 15, size: 0.65 },
        { x: '35%', y: '82%', rotation: -5, size: 0.8 },
        { x: '62%', y: '80%', rotation: 12, size: 0.7 }
      ];

      const addIngredient = (index) => {
        if (isCancelled || index >= ambientImages.length) return;

        const timeoutId = setTimeout(() => {
          if (isCancelled) return;

          const img = document.createElement('img');
          img.src = ambientImages[index];
          img.className = 'ingredient-img scattered permanent';
          img.alt = '';
          const position = positions[index % positions.length];
          img.style.left = position.x;
          img.style.top = position.y;
          img.style.transform = `translate(-50%, -50%) rotate(${position.rotation}deg) scale(${position.size})`;
          
          layer.appendChild(img);
          activeImages.push(img);

          // Fade in
          setTimeout(() => {
            if (!isCancelled) {
              img.classList.add('show');
            }
          }, 50);

          // Add next ingredient after delay
          if (index + 1 < ambientImages.length) {
            addIngredient(index + 1);
          }
        }, 800); // Stagger appearance by 800ms
        
        timeouts.push(timeoutId);
      };

      // Start adding ingredients from index 0
      addIngredient(0);
    };

    // Start animation after a small delay to ensure DOM is ready
    const initTimeout = setTimeout(startAnimation, 200);

    // Cleanup
    return () => {
      isCancelled = true;
      clearTimeout(initTimeout);
      timeouts.forEach(timeout => clearTimeout(timeout));
      
      const layer = document.querySelector('.ingredient-layer');
      if (layer) {
        activeImages.forEach(img => {
          if (layer.contains(img)) {
            layer.removeChild(img);
          }
        });
      }
    };
  }, []);

  return (
    <div className="home">
      {/* Live Kitchen Status Bar */}
      <div className={`kitchen-status-bar ${kitchenStatus}`}>
        <div className="container">
          <div className="status-content">
            <span className="status-indicator">
              {kitchenStatus === 'live' ? '🔥 Kitchen Live' : '🌙 Kitchen Closed'}
            </span>
            <div className="status-scroll">
              <span className="status-message-scroll">
                {kitchenStatus === 'live' 
                  ? 'Fresh meals cooking now | 2 hours delivery available'
                  : 'We cook fresh 8 AM - 10 PM | Place orders for tomorrow'
                }
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Scrolling Bowl Images Bar */}
      <div className="scrolling-bowls-bar">
        <div className="scrolling-bowls-track">
          <div className="scrolling-bowls-content">
            <img src="/images/menu-items/chicken_classic_rice.jpg" alt="" loading="eager" decoding="async" />
            <img src="/images/menu-items/mutton_beans_power.jpg" alt="" loading="eager" decoding="async" />
            <img src="/images/menu-items/fish_salmon_premium_coat.jpg" alt="" loading="eager" decoding="async" />
            <img src="/images/menu-items/chicken_pumpkin_comfort.jpg" alt="" loading="eager" decoding="async" />
            <img src="/images/menu-items/egg_scrambled_rice.jpg" alt="" loading="eager" decoding="async" />
            <img src="/images/menu-items/fish_basa_gentle.jpg" alt="" loading="eager" decoding="async" />
            <img src="/images/menu-items/mutton_classic_rice.jpg" alt="" loading="eager" decoding="async" />
            <img src="/images/menu-items/chicken_sweet_potato.jpg" alt="" loading="eager" decoding="async" />
            <img src="/images/menu-items/fish_tuna_strength.jpg" alt="" loading="eager" decoding="async" />
            <img src="/images/menu-items/mutton_pumpkin_strength.jpg" alt="" loading="eager" decoding="async" />
          </div>
          <div className="scrolling-bowls-content" aria-hidden="true">
            <img src="/images/menu-items/chicken_classic_rice.jpg" alt="" loading="lazy" />
            <img src="/images/menu-items/mutton_beans_power.jpg" alt="" loading="lazy" />
            <img src="/images/menu-items/fish_salmon_premium_coat.jpg" alt="" loading="lazy" />
            <img src="/images/menu-items/chicken_pumpkin_comfort.jpg" alt="" loading="lazy" />
            <img src="/images/menu-items/egg_scrambled_rice.jpg" alt="" loading="lazy" />
            <img src="/images/menu-items/fish_basa_gentle.jpg" alt="" loading="lazy" />
            <img src="/images/menu-items/mutton_classic_rice.jpg" alt="" loading="lazy" />
            <img src="/images/menu-items/chicken_sweet_potato.jpg" alt="" loading="lazy" />
            <img src="/images/menu-items/fish_tuna_strength.jpg" alt="" loading="lazy" />
            <img src="/images/menu-items/mutton_pumpkin_strength.jpg" alt="" loading="lazy" />
          </div>
        </div>
      </div>

      {/* 1. HERO SECTION - Food First */}
      <section className="home-hero hero-food-first">
        <div className="ingredient-layer" aria-hidden="true">
          {/* Ingredients will be dynamically added here */}
        </div>
        <div className="container">
          <div className="hero-content">
            <h1 className="hero-headline fade-in">Fresh, home-cooked meals for pets.</h1>


            {/* Trust Indicators - Inline */}
            <div className="trust-indicators-inline fade-in">
              <div className="indicator-item">
                <span className="indicator-icon">🔥</span>
                <span className="indicator-text">Cooked Fresh</span>
              </div>
              <div className="indicator-item">
                <span className="indicator-icon">🚚</span>
                <span className="indicator-text">2hr Delivery</span>
              </div>
              <div className="indicator-item">
                <span className="indicator-icon">❄️</span>
                <span className="indicator-text">Never Frozen</span>
              </div>
            </div>

            {/* Pet Portrait with Order Counter */}
            <div className="hero-portrait-row fade-in">
              <div className="order-counter-value">
                <span className="counter-number">{orderCount.toLocaleString('en-IN')}</span>
                <span className="counter-suffix">bowls</span>
              </div>
              <div className="hero-portrait">
                <img src="/images/pets/pet_portrait12.png" alt="Happy pets" className="portrait-img" loading="lazy" />
              </div>
              <div className="order-counter-label">
                <span className="counter-icon">📦</span>
                <span>Served Today</span>
              </div>
            </div>

            <div className="hero-buttons fade-in">
              <Link to="/novapets-menu" className="btn btn-primary">Menu</Link>
              <Link to="/make-your-meal" className="btn btn-secondary">Custom Meal</Link>
            </div>
            <div className="home-promo-banner">🔥 Flat {BOWL_PROMO_PERCENT}% OFF on S, M & L bowls</div>
            {/* Fresh Menu - Inside Hero */}
            <div style={{marginTop: '2rem'}}>
              <h2 className="section-title">🍽️ Fresh Menu Cooking Now</h2>
              <p className="section-subtitle">Fresh bowls cooking now.</p>
              
              <div className="menu-grid">
                {featuredMenuItems.map((item, index) => (
                  <div className="menu-card" key={item.id}>
                    {index === 0 && <div className="menu-badge">Most Popular</div>}
                    <h3>{item.name}</h3>
                    <p className="menu-desc">{item.description}</p>
                    <div className="menu-meta">
                      <span>{index === 0 ? '🔥 Cooking now' : '⏱️ Ready in 2 hrs'}</span>
                      <span className="menu-price">
                        {item.showPromo && <span className="menu-price-original">₹{item.price}</span>}
                        <span className="menu-price-promo">₹{item.promoPrice}</span>
                        <span className="menu-price-size">({item.size})</span>
                      </span>
                    </div>
                    <Link to={item.link} className="btn btn-small btn-primary">Order Now</Link>
                  </div>
                ))}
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

            {/* <p className="belief-note">Limited batches. Limited delivery slots.</p> */}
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
              <Link to="/food-tiffin" className="btn btn-primary">Order / Build Your Pet's Meal</Link>
              <Link to="/contact" className="btn btn-ghost">Talk to Us First</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
