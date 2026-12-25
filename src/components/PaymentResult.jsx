import { whatsappLink } from '../data/contact';

// Shown in the order form once the payment window has closed.
// paid: true when Razorpay has confirmed the money, false while we're still waiting to hear.
function PaymentResult({ paid, order, delivery, testMode, onDone }) {
  const message = paid
    ? `Hi NovaPets! I've paid online for order ${order.public_order_id}.`
    : `Hi NovaPets! I tried to pay for order ${order.public_order_id}. Can you check if it went through?`;

  return (
    <>
      <div className="modal-header" role="status">
        <h2>{paid ? 'Payment received' : 'Checking your payment'}</h2>
        <p>
          {paid
            ? 'Thank you! We\u2019re on it.'
            : 'Your bank hasn\u2019t confirmed it yet. Please don\u2019t pay again. Message us and we\u2019ll check it for you.'}
        </p>
      </div>

      <div className="modal-body">
        {testMode && <p className="payment-test-note">This was a test. No money was taken and no food will be sent.</p>}
        <div className="summary-items payment-result">
          <div className="summary-row"><span>Order number</span><span>{order.public_order_id}</span></div>
          {paid && delivery && <div className="summary-row"><span>Arrives</span><span>{delivery}</span></div>}
          <div className="summary-row"><span>{paid ? 'Paid' : 'Amount'}</span><span>{`\u20b9${order.total_amount}`}</span></div>
        </div>
        {paid && <p className="payment-note">Keep your order number. You&rsquo;ll need it if you want to change or cancel the order.</p>}
      </div>

      <div className="modal-footer">
        <a className="btn btn-secondary" href={whatsappLink(message)} target="_blank" rel="noopener noreferrer">
          Message us on WhatsApp
        </a>
        <button type="button" className="btn btn-primary" onClick={onDone}>Done</button>
      </div>
    </>
  );
}

export default PaymentResult;
