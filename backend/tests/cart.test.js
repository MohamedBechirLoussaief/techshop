const request = require('supertest');
const app = require('../src/app');
const Product = require('../src/models/Product');
const Cart = require('../src/models/Cart');
const db = require('./setup');

let product;

beforeAll(db.connect);
beforeEach(async () => {
  product = await Product.create({ name: 'Clavier', description: 'desc', price: 50, category: 'Périphériques', stock: 5 });
});
afterEach(db.clear);
afterAll(db.close);

async function newCartId() {
  const res = await request(app).get('/api/cart');
  return res.body._id;
}

describe('API panier', () => {
  it('GET /api/cart cree un panier vide', async () => {
    const res = await request(app).get('/api/cart');

    expect(res.status).toBe(200);
    expect(res.body._id).toBeDefined();
    expect(res.body.items).toEqual([]);
    expect(res.body.expiresAt).toBeDefined();
  });

  it('GET /api/cart renvoie le meme panier avec x-cart-id', async () => {
    const cartId = await newCartId();
    const res = await request(app).get('/api/cart').set('x-cart-id', cartId);
    expect(res.body._id).toBe(cartId);
  });

  it('ajoute un article au panier', async () => {
    const cartId = await newCartId();

    const res = await request(app)
      .post('/api/cart/items')
      .set('x-cart-id', cartId)
      .send({ productId: product._id, quantity: 2 });

    expect(res.status).toBe(200);
    expect(res.body.items).toHaveLength(1);
    expect(res.body.items[0].quantity).toBe(2);
    expect(res.body.items[0].product.name).toBe('Clavier');
  });

  it('additionne la quantite si le produit est deja dans le panier', async () => {
    const cartId = await newCartId();
    await request(app).post('/api/cart/items').set('x-cart-id', cartId).send({ productId: product._id, quantity: 1 });
    const res = await request(app).post('/api/cart/items').set('x-cart-id', cartId).send({ productId: product._id, quantity: 2 });

    expect(res.body.items).toHaveLength(1);
    expect(res.body.items[0].quantity).toBe(3);
  });

  it('refuse une quantite superieure au stock', async () => {
    const cartId = await newCartId();
    const res = await request(app)
      .post('/api/cart/items')
      .set('x-cart-id', cartId)
      .send({ productId: product._id, quantity: 10 });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Stock insuffisant');
  });

  it('renvoie 404 pour un produit inconnu', async () => {
    const res = await request(app).post('/api/cart/items').send({ productId: '507f1f77bcf86cd799439011', quantity: 1 });
    expect(res.status).toBe(404);
  });

  it('modifie la quantite d un article', async () => {
    const cartId = await newCartId();
    await request(app).post('/api/cart/items').set('x-cart-id', cartId).send({ productId: product._id, quantity: 1 });

    const res = await request(app)
      .patch(`/api/cart/items/${product._id}`)
      .set('x-cart-id', cartId)
      .send({ quantity: 4 });

    expect(res.status).toBe(200);
    expect(res.body.items[0].quantity).toBe(4);
  });

  it('refuse une quantite de 0', async () => {
    const cartId = await newCartId();
    const res = await request(app)
      .patch(`/api/cart/items/${product._id}`)
      .set('x-cart-id', cartId)
      .send({ quantity: 0 });
    expect(res.status).toBe(400);
  });

  it('supprime un article du panier', async () => {
    const cartId = await newCartId();
    await request(app).post('/api/cart/items').set('x-cart-id', cartId).send({ productId: product._id, quantity: 1 });

    const res = await request(app).delete(`/api/cart/items/${product._id}`).set('x-cart-id', cartId);

    expect(res.status).toBe(200);
    expect(res.body.items).toHaveLength(0);
    const cart = await Cart.findById(cartId);
    expect(cart.items).toHaveLength(0);
  });
});
