const Stripe = require('stripe');

const TND_PER_EUR = 3.4;

let stripe = null;

function getStripe() {
  if (!stripe) {
    stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  }
  return stripe;
}

function toEuroCents(amountTnd) {
  return Math.round((amountTnd / TND_PER_EUR) * 100);
}

async function createPaymentIntent(amountTnd, metadata) {
  return getStripe().paymentIntents.create({
    amount: toEuroCents(amountTnd),
    currency: 'eur',
    metadata,
    automatic_payment_methods: { enabled: true },
  });
}

function constructEvent(body, signature) {
  return getStripe().webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET);
}

module.exports = { getStripe, createPaymentIntent, constructEvent, toEuroCents, TND_PER_EUR };
