import { useState } from 'react';
import { Link } from 'react-router-dom';
import OrderButton from '../components/OrderButton';
import ProductArt from '../components/ProductArt';
import { NEW_YEAR } from '../data/portraits';
import { GROUPS, ITEMS, SHOP_QUESTIONS, SHOP_STEPS, itemMessage } from '../data/shop';
import './Portraits.css';
import './Shop.css';

function Shop() {
  const [group, setGroup] = useState('all');
  const [isNewYear] = useState(() => Date.now() < NEW_YEAR.endsAt);
  const items = group === 'all' ? ITEMS : ITEMS.filter((item) => item.groups.includes(group));

  return (
    <div className="portraits-page shop-page">
      <section className="shop-top">
        <div className="container">
          <h1>Your pet, on something you&rsquo;ll use</h1>
          <p className="pp-lead">
            We turn your photo into an AI-made portrait and put it on clothes, cards and gifts.
            The price includes the portrait and delivery. Printed items go to Delhi addresses only for now.
          </p>
          {isNewYear && (
            <p className="pp-deadline">
              Printed items will arrive after New Year. For the 31st, choose the digital card or a <Link to="/portraits">portrait</Link>.
            </p>
          )}
        </div>
      </section>

      <section className="shop-list" id="items">
        <div className="container">
          <div className="shop-filter" role="group" aria-label="Show items for">
            {GROUPS.map((entry) => (
              <button
                key={entry.id}
                type="button"
                data-group={entry.id}
                aria-pressed={group === entry.id}
                onClick={() => setGroup(entry.id)}
              >
                {entry.name}
              </button>
            ))}
          </div>
          <p className="shop-note">These are drawings of each item. We&rsquo;ll show you your own design before we print it.</p>
          <div className="shop-grid">
            {items.map((item) => (
              <article className="shop-item" key={item.id} data-groups={item.groups.join(' ')}>
                <ProductArt item={item} />
                <div className="shop-item-text">
                  <h2>{item.name}</h2>
                  <p className="shop-price">₹{item.price.toLocaleString('en-IN')}</p>
                  <p>{item.text}</p>
                  <OrderButton message={itemMessage(item)} className="pp-link" label={`Order the ${item.name} on WhatsApp`}>
                    Order on WhatsApp
                  </OrderButton>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="pp-buy">
        <div className="container">
          <h2>How it works</h2>
          <ol className="pp-steps shop-steps">
            {SHOP_STEPS.map((step) => (
              <li key={step.title}>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="pp-questions">
        <div className="container">
          <h2>Good to know</h2>
          <dl>
            {SHOP_QUESTIONS.map((item) => (
              <div key={item.q}>
                <dt>{item.q}</dt>
                <dd>{item.a}</dd>
              </div>
            ))}
          </dl>
          <Link to="/portraits" className="pp-link shop-back">See the portrait styles</Link>
        </div>
      </section>
    </div>
  );
}

export default Shop;
