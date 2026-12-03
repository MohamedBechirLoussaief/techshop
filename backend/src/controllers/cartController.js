const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

async function findCart(req) {
  let cart = null;
  const cartId = req.headers['x-cart-id'];

  if (req.user) {
    cart = await Cart.findOne({ user: req.user._id });
  }

  if (!cart && cartId && mongoose.isValidObjectId(cartId)) {
    cart = await Cart.findById(cartId);
    if (cart && cart.user && (!req.user || !cart.user.equals(req.user._id))) {
      cart = null;
    }
    if (cart && req.user && !cart.user) {
      cart.user = req.user._id;
    }
  }

  if (!cart) {
    cart = new Cart({ user: req.user ? req.user._id : undefined, items: [] });
  }
  return cart;
}

async function sendCart(res, cart) {
  await cart.save();
  await cart.populate('items.product');
  cart.items = cart.items.filter((item) => item.product);
  res.json(cart);
}

async function getCart(req, res) {
  const cart = await findCart(req);
  await sendCart(res, cart);
}

async function addItem(req, res) {
  const { productId } = req.body;
  const quantity = Number(req.body.quantity) || 1;

  if (!mongoose.isValidObjectId(productId)) {
    return res.status(400).json({ message: 'Produit invalide' });
  }
  if (quantity < 1) {
    return res.status(400).json({ message: 'La quantité doit être au moins 1' });
  }

  const product = await Product.findById(productId);
  if (!product) {
    return res.status(404).json({ message: 'Produit introuvable' });
  }

  const cart = await findCart(req);
  const item = cart.items.find((i) => i.product.equals(product._id));
  const newQuantity = (item ? item.quantity : 0) + quantity;

  if (newQuantity > product.stock) {
    return res.status(400).json({ message: 'Stock insuffisant' });
  }

  if (item) {
    item.quantity = newQuantity;
  } else {
    cart.items.push({ product: product._id, quantity });
  }
  await sendCart(res, cart);
}

async function updateItem(req, res) {
  const quantity = Number(req.body.quantity);
  if (!quantity || quantity < 1) {
    return res.status(400).json({ message: 'La quantité doit être au moins 1' });
  }

  const cart = await findCart(req);
  const item = cart.items.find((i) => i.product.toString() === req.params.productId);
  if (!item) {
    return res.status(404).json({ message: 'Article absent du panier' });
  }

  const product = await Product.findById(req.params.productId);
  if (product && quantity > product.stock) {
    return res.status(400).json({ message: 'Stock insuffisant' });
  }

  item.quantity = quantity;
  await sendCart(res, cart);
}

async function removeItem(req, res) {
  const cart = await findCart(req);
  cart.items = cart.items.filter((i) => i.product.toString() !== req.params.productId);
  await sendCart(res, cart);
}

module.exports = { getCart, addItem, updateItem, removeItem };
