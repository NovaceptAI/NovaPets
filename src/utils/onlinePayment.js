// Talks to our backend and opens Razorpay's payment window.
// The backend decides the price; nothing here can change what is charged.

import { isTestingPayments } from './testPayments';

const CHECKOUT_SCRIPT = 'https://checkout.razorpay.com/v1/checkout.js';
const PAY_WITHIN_SECONDS = 600;

const request = async (path, body) => {
  let response;
  let data;
  try {
    response = await fetch(`/api/${path}`, body && {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    data = await response.json();
  } catch {
    throw new Error('We couldn\u2019t reach NovaPets. Check your connection and try again.');
  }
  if (!response.ok) {
    throw new Error(data.error || 'Something went wrong. Please try again.');
  }
  return data;
};

/** Null when online payment isn't on offer, so the form shows WhatsApp only. */
export const loadPaymentConfig = async () => {
  try {
    const config = await request('payments/config');
    return config.enabled && (!config.test_mode || isTestingPayments) ? config : null;
  } catch {
    return null;
  }
};

export const createOnlineOrder = ({ cartItems, ...order }) =>
  request('orders/create', {
    ...order,
    testMode: isTestingPayments,
    cartItems: cartItems.map(({ menuItem, itemId, size, toppers, selections, macros, quantity }) =>
      menuItem ? { menuItem, itemId, size, toppers, quantity } : { selections, macros, quantity }
    )
  });

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Ask whether an order is paid, trying again if the connection drops or the bank is slow. */
export const checkPayment = async (razorpayOrderId, proof = {}, tries = 3) => {
  let result = null;
  for (let attempt = 1; attempt <= tries; attempt += 1) {
    try {
      result = await request('payments/check', { razorpay_order_id: razorpayOrderId, ...proof });
      if (result.paid || !(result.in_progress || proof.razorpay_signature)) return result;
    } catch {
      // Try again below
    }
    if (attempt < tries) await wait(1500 * attempt);
  }
  return result;
};

let scriptPromise = null;

const loadCheckout = () => {
  if (window.Razorpay) return Promise.resolve();
  scriptPromise ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = CHECKOUT_SCRIPT;
    script.onload = resolve;
    script.onerror = () => {
      script.remove();
      scriptPromise = null;
      reject(new Error('The payment window didn\u2019t load. Check your connection and try again.'));
    };
    document.head.appendChild(script);
  });
  return scriptPromise;
};

/** Resolves with Razorpay's proof of payment, or null if the customer closed the window. */
export const openCheckout = async ({ order, payment, name, phone }) => {
  await loadCheckout();
  return new Promise((resolve) => {
    new window.Razorpay({
      key: payment.key_id,
      order_id: payment.razorpay_order_id,
      amount: payment.amount,
      currency: payment.currency,
      name: 'NovaPets',
      description: `Order ${order.public_order_id}`,
      prefill: { name, contact: `+91${phone}` },
      theme: { color: '#6B5D52' },
      timeout: PAY_WITHIN_SECONDS,
      handler: resolve,
      modal: { confirm_close: true, ondismiss: () => resolve(null) }
    }).open();
  });
};
