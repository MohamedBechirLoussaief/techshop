const Stripe = require('stripe');

let stripe = null;

function getStripe() {
  if (!stripe) {
    stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  }
  return stripe;
}

async function createPaymentIntent(amount, metadata) {
  return getStripe().paymentIntents.create({
    amount: Math.round(amount * 100),
    currency: 'eur',
    metadata,
    automatic_payment_methods: { enabled: true },
  });
}

function constructEvent(body, signature) {
  return getStripe().webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET);
}

module.exports = { getStripe, createPaymentIntent, constructEvent };
