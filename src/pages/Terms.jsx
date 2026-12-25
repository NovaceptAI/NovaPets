import { Link } from 'react-router-dom';
import PolicyPage from '../components/PolicyPage';
import { DELIVERY } from '../data/shop';
import { TURNAROUND } from '../data/portraits';
import { DELIVERY_PROMISE, OPENING_HOURS } from '../data/delivery';

const SECTIONS = [
  {
    id: 'orders',
    title: 'Ordering and prices',
    body: (
      <>
        <p>
          You need to be 18 or older to order. Your order is confirmed once we have accepted it on WhatsApp
          or online and you have paid.
        </p>
        <p>
          Prices are in Indian rupees. You&rsquo;ll see the full amount, with any delivery fee, before you pay.
          If a price on the site is wrong, we&rsquo;ll tell you the right one first and you can decide.
        </p>
      </>
    )
  },
  {
    id: 'payment',
    title: 'Payment',
    body: (
      <p>
        You can pay by UPI. Where we offer card, netbanking or other online payment, it goes through Razorpay.
        We never ask for your card number, PIN or OTP, so please don&rsquo;t send them to us.
      </p>
    )
  },
  {
    id: 'delivery',
    title: 'Delivery',
    body: (
      <>
        <p>
          <strong>Fresh food</strong> goes to the Delhi pincodes our order form accepts. We take orders
          from {OPENING_HOURS} and deliver {DELIVERY_PROMISE}. If you pay online, the two hours start when you pay.
          On WhatsApp, they start when we confirm your order.
        </p>
        <table className="policy-table">
          <thead>
            <tr><th scope="col">Area</th><th scope="col">Delivery fee</th></tr>
          </thead>
          <tbody>
            <tr><td>South Delhi</td><td>Free from ₹100, otherwise ₹60</td></tr>
            <tr><td>Rest of Delhi</td><td>Free from ₹500, ₹40 from ₹200, otherwise ₹60</td></tr>
          </tbody>
        </table>
        <p>
          <strong>Portraits and videos</strong> come on WhatsApp, usually within {TURNAROUND}. Digital cards take about a day.
        </p>
        <p>
          <strong>Clothes, printed cards and gifts</strong> go to addresses in Delhi only for now. Delivery is included in
          the price, and they usually arrive {DELIVERY} after you approve the picture.
        </p>
        <p>Please check your address and phone number, and make sure someone can take the order.</p>
      </>
    )
  },
  {
    id: 'food',
    title: 'Feeding our meals',
    body: (
      <>
        <p>
          Our recipes are made for dogs. If you have a cat, or a pet with an allergy or a health condition,
          ask your vet before you change their food. Our meals don&rsquo;t replace a vet&rsquo;s advice or treatment.
        </p>
        <p>Meals are fresh, so refrigerate anything your pet doesn&rsquo;t eat straight away.</p>
      </>
    )
  },
  {
    id: 'pictures',
    title: 'Portraits and your photos',
    body: (
      <>
        <p>
          Every portrait and video is made with AI from your photo, so small details can differ from real life.
          Products on the site are shown with drawings, and printed colours can look a little different from a screen.
        </p>
        <p>
          Send only photos you took or have permission to use. The finished picture is yours to print and share.
          We won&rsquo;t post it unless you say yes.
        </p>
      </>
    )
  },
  {
    id: 'cancelling',
    title: 'Cancelling and refunds',
    body: <p>See <Link to="/refund-policy">cancellations and refunds</Link>.</p>
  },
  {
    id: 'law',
    title: 'Changes and the law',
    body: (
      <p>
        The terms on this page when you order are the ones that apply to that order. Indian law applies, and nothing
        here takes away your rights as a consumer.
      </p>
    )
  }
];

function Terms() {
  return (
    <PolicyPage
      title="Terms"
      intro="What to expect when you order food, portraits or gifts from NovaPets."
      sections={SECTIONS}
    />
  );
}

export default Terms;
