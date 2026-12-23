import { useState } from 'react';
import { Link } from 'react-router-dom';
import OrderButton from '../components/OrderButton';
import ProductArt from '../components/ProductArt';
import {
  NEW_YEAR,
  PHOTO_TIPS,
  PRODUCTS,
  QUESTIONS,
  STEPS,
  STYLES,
  TURNAROUND,
  orderMessage
} from '../data/portraits';
import { ITEMS } from '../data/shop';
import './Portraits.css';
import './Shop.css';

const SHOP_PICKS = ['tshirt-women', 'hoodie', 'mug', 'dog-tshirt'];

function Portraits() {
  const [now] = useState(() => Date.now());
  const isNewYear = now < NEW_YEAR.endsAt;
  const canMakeNewYear = now < NEW_YEAR.lastOrderAt;
  const styles = isNewYear ? STYLES : STYLES.filter((style) => style.id !== 'new-year');
  const [portrait, video] = PRODUCTS;
  const heroIds = isNewYear ? ['royal', 'new-year', 'marigold'] : ['royal', 'watercolour', 'marigold'];

  return (
    <div className="portraits-page">
      <section className="pp-hero">
        <div className="container pp-hero-grid">
          <div className="pp-hero-text">
            <h1>{isNewYear ? 'Your pet, in a New Year portrait' : 'Your pet, turned into a portrait'}</h1>
            <p className="pp-lead">
              Send us a photo on WhatsApp. We turn it into AI-made art in the style you choose,
              ready to share, print or gift.
            </p>
            <p className="pp-prices">
              <span><strong>₹{portrait.price}</strong> portrait</span>
              <span><strong>₹{video.price}</strong> short video</span>
            </p>
            <div className="pp-actions">
              <OrderButton message={orderMessage('portrait')}>Order on WhatsApp</OrderButton>
              <a href="#styles" className="btn btn-ghost">See the styles</a>
            </div>
            {canMakeNewYear && <p className="pp-deadline">{NEW_YEAR.lastOrderText}</p>}
          </div>
          <div className="pp-fan" aria-hidden="true">
            {heroIds.map((id) => {
              const style = STYLES.find((item) => item.id === id);
              return <img key={id} src={style.sample || style.image} alt="" width="400" height="500" />;
            })}
          </div>
        </div>
      </section>

      <section id="styles" className="pp-styles">
        <div className="container">
          <h2>Pick a style</h2>
          <p className="pp-sub">
            These drawings show the mood of each style. Yours is made from your own pet&rsquo;s photo.
          </p>
          <div className="pp-style-grid">
            {styles.map((style) => (
              <article className="pp-style" key={style.id}>
                <img
                  src={style.sample || style.image}
                  alt={style.sample ? `AI-made sample in the ${style.name} style` : `Drawing of the ${style.name} style`}
                  width="400"
                  height="500"
                  loading="lazy"
                />
                <div className="pp-style-text">
                  <h3>{style.name}</h3>
                  <p>{style.text}</p>
                  <p className="pp-tag">{style.sample ? 'AI-made sample' : 'Drawing, not a customer portrait'}</p>
                  <OrderButton message={orderMessage('portrait', style.name)} className="pp-link">
                    Order this style
                  </OrderButton>
                </div>
              </article>
            ))}
            <article className="pp-style pp-suggest">
              <h3>Can&rsquo;t choose?</h3>
              <p>Tell us what your pet is like. The boss of the house, the shy one, the one who steals socks. We&rsquo;ll suggest a style that fits.</p>
              <OrderButton message={orderMessage('portrait')} className="btn btn-primary">Ask us to pick</OrderButton>
            </article>
          </div>
        </div>
      </section>

      <section id="prices" className="pp-buy">
        <div className="container">
          <h2>What you get</h2>
          <div className="pp-products">
            {PRODUCTS.map((product) => (
              <article className="pp-product" key={product.id}>
                <div className="pp-product-head">
                  <h3>{product.name}</h3>
                  <p className="pp-price">₹{product.price}</p>
                </div>
                <p>{product.line}</p>
                <ul>
                  {product.includes.map((item) => <li key={item}>{item}</li>)}
                </ul>
                <OrderButton message={orderMessage(product.id)}>Order a {product.name.toLowerCase()}</OrderButton>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="pp-shop">
        <div className="container">
          <h2>Put them on a T-shirt, too</h2>
          <p className="pp-sub">
            Clothes for men, women and kids, something for your pet, and gifts for the house.
            Every price includes the portrait.
          </p>
          <div className="pp-shop-row">
            {SHOP_PICKS.map((id) => {
              const item = ITEMS.find((entry) => entry.id === id);
              return (
                <Link to="/shop" key={id}>
                  <ProductArt item={item} />
                  <p>{item.name}, ₹{item.price.toLocaleString('en-IN')}</p>
                </Link>
              );
            })}
          </div>
          <Link to="/shop" className="btn btn-primary">See all clothes and gifts</Link>
        </div>
      </section>

      <section id="how" className="pp-how">
        <div className="container">
          <h2>How to order</h2>
          <ol className="pp-steps">
            {STEPS.map((step) => (
              <li key={step.title}>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
          <div className="pp-tips">
            <h3>A good photo makes a good portrait</h3>
            <ul>
              {PHOTO_TIPS.map((tip) => <li key={tip}>{tip}</li>)}
            </ul>
          </div>
        </div>
      </section>

      <section className="pp-questions">
        <div className="container">
          <h2>Good to know</h2>
          <dl>
            {QUESTIONS.map((item) => (
              <div key={item.q}>
                <dt>{item.q}</dt>
                <dd>{item.a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="pp-story">
        <div className="container pp-story-grid">
          <div>
            <h2>Why we do this</h2>
            <p>
              NovaPets started with dogs and cats taken in from the street. Living with them
              teaches you that every pet has a face worth framing. So now we help you celebrate yours.
            </p>
            <Link to="/about" className="pp-link">Read our story</Link>
          </div>
          <div>
            <h2>Also from NovaPets</h2>
            <p>Fresh, home-cooked bowls for dogs, delivered across Delhi NCR. Cat boarding is paused, so we&rsquo;re not taking bookings.</p>
            <Link to="/novapets-menu" className="pp-link">Order fresh food</Link>
          </div>
        </div>
      </section>

      <section className="pp-final">
        <div className="container">
          <h2>Got a favourite photo already?</h2>
          <p>Send it over. Most portraits are back within {TURNAROUND}.</p>
          <OrderButton message={orderMessage('portrait')}>Order on WhatsApp</OrderButton>
        </div>
      </section>
    </div>
  );
}

export default Portraits;
