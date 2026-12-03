const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Product = require('../models/Product');
const stripeService = require('../services/stripeService');

async function createPaymentIntent(req, res) {
  const { cartId } = req.body;
  if (!mongoose.isValidObjectId(cartId)) {
    return res.status(400).json({ message: 'Panier invalide' });
  }

  const cart = await Cart.findById(cartId).populate('items.product');
  if (!cart || cart.items.length === 0) {
    return res.status(400).json({ message: 'Le panier est vide' });
  }

  const items = [];
  let total = 0;
  for (const item of cart.items) {
    if (!item.product) continue;
    if (item.quantity > item.product.stock) {
      return res.status(400).json({ message: `Stock insuffisant pour ${item.product.name}` });
    }
    items.push({
      product: item.product._id,
      name: item.product.name,
      price: item.product.price,
      quantity: item.quantity,
    });
    total += item.product.price * item.quantity;
  }
  total = Math.round(total * 1000) / 1000;

  const order = await Order.create({
    user: req.user ? req.user._id : cart.user,
    items,
    totalAmount: total,
    status: 'pending',
  });

  const paymentIntent = await stripeService.createPaymentIntent(total, {
    orderId: order._id.toString(),
    cartId: cart._id.toString(),
  });

  order.stripePaymentIntentId = paymentIntent.id;
  await order.save();

  res.status(201).json({ clientSecret: paymentIntent.client_secret, orderId: order._id });
}

async function webhook(req, res) {
  let event;
  try {
    event = stripeService.constructEvent(req.body, req.headers['stripe-signature']);
  } catch (err) {
    return res.status(400).json({ message: `Webhook invalide : ${err.message}` });
  }

  const paymentIntent = event.data.object;

  if (event.type === 'payment_intent.succeeded') {
    const order = await Order.findOne({ stripePaymentIntentId: paymentIntent.id });
    if (order && order.status !== 'paid') {
      order.status = 'paid';
      await order.save();
      for (const item of order.items) {
        await Product.updateOne({ _id: item.product }, { $inc: { stock: -item.quantity } });
      }
    }
    if (paymentIntent.metadata && paymentIntent.metadata.cartId) {
      await Cart.findByIdAndDelete(paymentIntent.metadata.cartId);
    }
  }

  if (event.type === 'payment_intent.payment_failed') {
    await Order.updateOne({ stripePaymentIntentId: paymentIntent.id }, { status: 'failed' });
  }

  res.json({ received: true });
}

module.exports = { createPaymentIntent, webhook };
