const mongoose = require('mongoose');

const CART_LIFETIME = 7 * 24 * 60 * 60 * 1000;

const cartItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const cartSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    items: [cartItemSchema],
    expiresAt: { type: Date, default: () => new Date(Date.now() + CART_LIFETIME) },
  },
  { timestamps: true }
);

cartSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

cartSchema.pre('save', function () {
  this.expiresAt = new Date(Date.now() + CART_LIFETIME);
});

module.exports = mongoose.model('Cart', cartSchema);
