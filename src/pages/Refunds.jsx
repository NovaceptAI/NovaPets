import { Link } from 'react-router-dom';
import PolicyPage from '../components/PolicyPage';
import { DELIVERY } from '../data/shop';

const SECTIONS = [
  {
    id: 'food',
    title: 'Fresh food',
    body: (
      <>
        <p>We cook each meal for your order, on the day you get it.</p>
        <ul>
          <li><strong>Cancelling:</strong> message us at least 3 hours before your delivery window starts for a full refund. After that we have started your order, so we can&rsquo;t cancel it.</li>
          <li><strong>Something is wrong:</strong> if a meal is spoiled, spilled, missing or not what you ordered, send us a photo the same day. You can choose a new meal or a full refund for it.</li>
          <li><strong>We&rsquo;re late:</strong> if your order hasn&rsquo;t come by the end of its delivery window, you can still take it or cancel it for a full refund.</li>
          <li><strong>Your pet won&rsquo;t eat it:</strong> we can&rsquo;t refund a meal for this, but tell us and we&rsquo;ll help you pick a better one.</li>
        </ul>
      </>
    )
  },
  {
    id: 'portraits',
    title: 'Portraits, videos and digital cards',
    body: (
      <ul>
        <li><strong>Cancelling:</strong> you can cancel for a full refund at any time before we send you the finished picture, video or card.</li>
        <li><strong>We missed something:</strong> one redo is free. If the redo still doesn&rsquo;t match your photo or what you ordered, we&rsquo;ll refund you in full.</li>
        <li><strong>Change of mind:</strong> once we have sent it, we can&rsquo;t refund it because you would like a different style or photo.</li>
      </ul>
    )
  },
  {
    id: 'printed',
    title: 'Clothes, printed cards and gifts',
    body: (
      <>
        <p>Each item is printed only for you, after you approve the picture.</p>
        <ul>
          <li><strong>Cancelling:</strong> you can cancel for a full refund at any time before you approve the picture. After that it goes to print and we can&rsquo;t cancel it.</li>
          <li><strong>Wrong size or change of mind:</strong> we can&rsquo;t take these back. We&rsquo;ll send you the size chart before you pay.</li>
          <li><strong>Damaged, misprinted or not what you ordered:</strong> send us a video within 5 days of getting it. You can choose a free replacement or a full refund. If we need the item back, we&rsquo;ll pay for the return.</li>
          <li><strong>Late or lost:</strong> items usually arrive {DELIVERY} after you approve the picture. If yours takes longer, message us. You can choose to wait, have it printed again or get a full refund.</li>
        </ul>
      </>
    )
  },
  {
    id: 'our-side',
    title: 'If we cancel',
    body: <p>If we can&rsquo;t make or deliver your order, we&rsquo;ll tell you and refund everything you paid, including delivery.</p>
  },
  {
    id: 'how',
    title: 'How to ask, and when the money arrives',
    body: (
      <>
        <p>
          Message us on WhatsApp or email us with your name and what you ordered. There is no cancellation fee.
        </p>
        <p>
          Once we agree a refund, we send it within 2 working days to the account or card you paid with.
          Your bank usually shows it 5 to 7 working days after that.
        </p>
        <p>These rules are part of our <Link to="/terms">terms</Link>. They don&rsquo;t take away any right you have under Indian consumer law.</p>
      </>
    )
  }
];

function Refunds() {
  return (
    <PolicyPage
      title="Cancellations and refunds"
      intro="When you can cancel an order, when we refund it and how long the money takes."
      sections={SECTIONS}
    />
  );
}

export default Refunds;
