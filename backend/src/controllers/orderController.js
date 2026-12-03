const Order = require('../models/Order');

async function getOrder(req, res) {
  const order = await Order.findById(req.params.id);
  if (!order) {
    return res.status(404).json({ message: 'Commande introuvable' });
  }
  res.json(order);
}

async function getMyOrders(req, res) {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(orders);
}

module.exports = { getOrder, getMyOrders };
