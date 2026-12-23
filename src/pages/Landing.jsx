import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ProductArt from '../components/ProductArt';
import { whatsappLink } from '../data/contact';
import { PRICES, STYLES } from '../data/portraits';
import { ITEMS } from '../data/shop';
import { loadCartWithExpiry, saveCartWithExpiry } from '../utils/cartStorage';
import { getDeliveryWindow } from '../utils/foodCalculations';
import {
  CART_KEY,
  CATEGORIES,
  SIZES,
  addToCart,
  bowlPrice,
  cartSummary,
  countInCart,
  findBowls,
  removeFromCart
} from '../utils/menu';
import { loadPet, savePet } from '../utils/pet';
import { BOWL_PROMO_PERCENT } from '../utils/promoPricing';
import './Landing.css';

const GIFT_PICKS = ['hoodie', 'card-printed', 'tshirt-women', 'mug', 'dog-tshirt', 'tote'];
const item = (id) => ITEMS.find((entry) => entry.id === id);

const KITCHEN = [
  { title: 'Cooked the same day', text: 'Made fresh in a real kitchen in South Delhi. Never frozen.' },
  { title: 'Protein weighed raw', text: 'Every bowl starts with a measured portion of protein.' },
  { title: 'Nothing they shouldn\u2019t eat', text: 'No onion, garlic, spices, salt or oil.' },
  { title: 'Bone broth included', text: 'Rice, vegetables and broth come with every bowl.' }
];

function describeDelivery(pincode) {
  const lunch = getDeliveryWindow(pincode, 'lunch');
  if (!lunch.isValid) {
    return { ok: false, text: 'We don\u2019t bring food there yet. Portraits, cards and gifts go all over India.' };
  }

  const dinner = getDeliveryWindow(pincode, 'dinner');
  const fee = lunch.isSouthDelhi ? 'Free delivery from \u20b9100.' : 'Free delivery from \u20b9500.';
  return { ok: true, text: `Yes, we deliver there. Lunch ${lunch.window}, dinner ${dinner.window}. ${fee}` };
}

function Landing() {
  const [pet, setPet] = useState(loadPet);
  const [cart, setCart] = useState(() => loadCartWithExpiry(CART_KEY));
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [pincode, setPincode] = useState('');

  useEffect(() => { savePet(pet); }, [pet]);
  useEffect(() => { saveCartWithExpiry(CART_KEY, cart); }, [cart]);

  const name = pet.name.trim();
  const bowls = findBowls(category, search);
  const summary = cartSummary(cart);
  const size = SIZES.find((entry) => entry.id === pet.size);
  const delivery = pincode.length === 6 ? describeDelivery(pincode) : null;
  const feedingHelp = whatsappLink(`Hi NovaPets! I need help choosing food${name ? ` for ${name}` : ''}.`);

  const showCategory = (id) => {
    setSearch('');
    setCategory(id);
  };

  return (
    <div className="landing">
      <section className="np-hero">
        <div className="np-wrap np-hero-grid">
          <div className="np-hero-text">
            <h1>Everything your pet loves, starting with dinner</h1>
            <p>
              Fresh bowls cooked in South Delhi. Portraits, cards and <span className="np-nb">T-shirts</span> with their face on them.
              And a hand when you need one.
            </p>
            <nav className="np-doors" aria-label="What we do">
              <a href="#bowls"><img src="/images/menu-items/fish_salmon_premium_coat.jpg" alt="" /><span>Fresh food</span></a>
              <Link to="/portraits"><img src="/images/portraits/royal.svg" alt="" /><span>Portraits</span></Link>
              <Link to="/shop"><img src="/images/goods/hoodie.svg" alt="" /><span><em className="np-nb">T-shirts</em>, cards, gifts</span></Link>
              <a href="#care"><img src="/images/home/care.webp" alt="" /><span>Care and rescue</span></a>
            </nav>
          </div>

          <div className="np-counter">
            <img className="np-pets" src="/images/home/pets.webp" alt="Five dogs and three cats sitting in a row" width="752" height="363" />
            <form className="np-panel" onSubmit={(event) => { event.preventDefault(); document.getElementById('bowls')?.scrollIntoView({ behavior: 'smooth' }); }}>
              <label htmlFor="np-name">Who&rsquo;s eating today?</label>
              <input
                id="np-name"
                type="text"
                maxLength="20"
                autoComplete="off"
                placeholder="Your dog's name"
                value={pet.name}
                onChange={(event) => setPet({ ...pet, name: event.target.value })}
              />

              <fieldset>
                <legend>Bowl size</legend>
                <div className="np-sizes">
                  {SIZES.map((entry) => (
                    <button
                      key={entry.id}
                      type="button"
                      aria-pressed={pet.size === entry.id}
                      onClick={() => setPet({ ...pet, size: entry.id })}
                    >
                      <strong>{entry.name}</strong>
                      <span>{entry.grams} g</span>
                    </button>
                  ))}
                </div>
              </fieldset>

              <label htmlFor="np-pin">Delivery pincode</label>
              <input
                id="np-pin"
                type="text"
                inputMode="numeric"
                maxLength="6"
                autoComplete="postal-code"
                placeholder="110024"
                value={pincode}
                onChange={(event) => setPincode(event.target.value.replace(/\D/g, ''))}
              />
              <p className="np-pin-answer" role="status">{delivery ? delivery.text : 'We cook and deliver across Delhi NCR.'}</p>

              <button type="submit" className="np-go">{name ? `See ${name}\u2019s bowls` : 'See the bowls'}</button>
            </form>
          </div>
        </div>
      </section>

      <section className="np-food" id="bowls">
        <div className="np-wrap">
          <div className="np-head">
            <h2>{name ? `What\u2019s ${name} having?` : 'What\u2019s for dinner?'}</h2>
            <input
              id="np-search"
              type="search"
              aria-label="Search the bowls"
              placeholder="Search salmon, pumpkin, paneer"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="np-cats" role="group" aria-label="Bowl types">
            <button type="button" aria-pressed={!category && !search} onClick={() => showCategory('')}>
              <img src="/images/menu-items/mutton_beans_power.jpg" alt="" />
              <span>Favourites</span>
            </button>
            {CATEGORIES.map((entry) => (
              <button key={entry.id} type="button" aria-pressed={category === entry.id && !search} onClick={() => showCategory(entry.id)}>
                <img src={`/images/menu-items/${entry.image}.jpg`} alt="" />
                <span>{entry.name}</span>
              </button>
            ))}
          </div>

          <p className="np-offer">
            Prices are for {size.grams} g bowls. {pet.size === 'XS'
              ? `Bigger bowls are ${BOWL_PROMO_PERCENT}% off.`
              : `The ${BOWL_PROMO_PERCENT}% offer is already taken off.`}
          </p>

          {bowls.length === 0 && (
            <p className="np-none">No bowl matches that. Try chicken, fish or pumpkin.</p>
          )}

          <div className="np-bowls">
            {bowls.map((bowl) => {
              const price = bowlPrice(bowl, pet.size);
              if (!price) return null;
              const count = countInCart(cart, bowl.id, pet.size);

              return (
                <article className="np-bowl" key={bowl.id}>
                  <div className="np-bowl-pic">
                    <img src={bowl.image} alt="" width="600" height="600" loading="lazy" />
                    {count === 0 ? (
                      <button type="button" className="np-add" aria-label={`Add ${bowl.name}`} onClick={() => setCart(addToCart(cart, bowl, pet.size))}>
                        Add
                      </button>
                    ) : (
                      <div className="np-add np-step">
                        <button type="button" aria-label={`Remove one ${bowl.name}`} onClick={() => setCart(removeFromCart(cart, bowl.id, pet.size))}>&minus;</button>
                        <span>{count}</span>
                        <button type="button" aria-label={`Add one more ${bowl.name}`} onClick={() => setCart(addToCart(cart, bowl, pet.size))}>+</button>
                      </div>
                    )}
                  </div>
                  <h3>{bowl.name.replace(/ Bowl$/, '')}</h3>
                  <p className="np-price">
                    ₹{price.now}
                    {price.now !== price.full && <s>₹{price.full}</s>}
                  </p>
                  <p className="np-desc">{bowl.description.replace(/\s*\u2014\s*/g, ', ')}</p>
                </article>
              );
            })}
          </div>

          <div className="np-more">
            <Link to="/novapets-menu" className="np-link">See the full menu</Link>
            <Link to="/make-your-meal" className="np-link">Build your own bowl</Link>
          </div>
          <p className="np-small">
            These recipes are made for dogs. If you have a cat, or a pet with a health condition, ask your vet before you change their food.
          </p>
        </div>
      </section>

      <section className="np-kitchen">
        <div className="np-wrap">
          <h2>How every bowl is made</h2>
          <ul>
            {KITCHEN.map((entry) => (
              <li key={entry.title}>
                <h3>{entry.title}</h3>
                <p>{entry.text}</p>
              </li>
            ))}
          </ul>
          <Link to="/food" className="np-link">How we cook</Link>
        </div>
      </section>

      <section className="np-gifts" id="gifts">
        <div className="np-wrap">
          <div className="np-head">
            <h2>Now put {name || 'them'} on a <span className="np-nb">T-shirt</span></h2>
            <Link to="/shop" className="np-link">See everything</Link>
          </div>
          <p className="np-lead">
            Send one photo. We turn it into an AI-made portrait and print it on clothes for you, your family or your pet, on cards, and on things for the house.
          </p>
          <div className="np-gift-row">
            {GIFT_PICKS.map((id) => (
              <Link to="/shop" key={id} className="np-gift">
                <ProductArt item={item(id)} />
                <span>{item(id).name}</span>
                <strong>₹{item(id).price.toLocaleString('en-IN')}</strong>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="np-portraits">
        <div className="np-wrap np-portraits-grid">
          <div>
            <h2>{name ? `${name}, but make it royal` : 'Your pet, but make it royal'}</h2>
            <p>
              Pick from five styles and get the picture on WhatsApp, usually within a day.
              Portraits are ₹{PRICES.portrait} and short videos are ₹{PRICES.video}. Each one is made with AI from your photo.
            </p>
            <Link to="/portraits" className="np-go">Choose a style</Link>
          </div>
          <div className="np-frames">
            {STYLES.slice(0, 4).map((style) => (
              <figure key={style.id}>
                <img src={style.sample || style.image} alt={`Drawing of the ${style.name} style`} width="400" height="500" loading="lazy" />
                <figcaption>{style.name}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="np-care" id="care">
        <div className="np-wrap np-care-grid">
          <img src="/images/home/care.webp" alt="A pale kitten with a dark nose lying inside a soft grey cat house" width="800" height="640" loading="lazy" />
          <div>
            <h2>Care, from people who rescue</h2>
            <dl>
              <div>
                <dt>Not sure what or how much to feed?</dt>
                <dd>
                  Tell us your dog&rsquo;s weight and habits, and we&rsquo;ll suggest a bowl.{' '}
                  {feedingHelp
                    ? <a href={feedingHelp} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
                    : <Link to="/contact">Contact us</Link>}
                </dd>
              </div>
              <div>
                <dt>Want to adopt, foster or help a stray?</dt>
                <dd>There&rsquo;s a place for you, whatever time you have. <Link to="/help">Get involved</Link></dd>
              </div>
              <div>
                <dt>Looking for cat boarding?</dt>
                <dd>It&rsquo;s paused for now, so we&rsquo;re not taking bookings.</dd>
              </div>
            </dl>
            <Link to="/about" className="np-link">Read our story</Link>
          </div>
        </div>
      </section>

      {summary.count > 0 && (
        <div className="np-cart" role="region" aria-label="Your order">
          <p aria-live="polite">
            <strong>{summary.count} {summary.count === 1 ? 'bowl' : 'bowls'}{name ? ` for ${name}` : ''}</strong>
            <span>₹{summary.total} before delivery</span>
          </p>
          <Link to="/novapets-menu" state={{ openCart: true }}>View order</Link>
        </div>
      )}
    </div>
  );
}

export default Landing;
