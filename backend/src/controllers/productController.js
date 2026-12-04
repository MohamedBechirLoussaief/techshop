const Product = require('../models/Product');

async function getProducts(req, res) {
  const products = await Product.find().sort({ _id: 1 });
  res.json(products);
}

async function getProduct(req, res) {
  const product = await Product.findById(req.params.id);
  if (!product) {
    return res.status(404).json({ message: 'Produit introuvable' });
  }
  res.json(product);
}

module.exports = { getProducts, getProduct };
