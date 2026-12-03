const request = require('supertest');
const app = require('../src/app');
const Product = require('../src/models/Product');
const db = require('./setup');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.close);

describe('API produits', () => {
  it('GET /api/products renvoie la liste des produits', async () => {
    await Product.create([
      { name: 'Clavier', description: 'desc', price: 50, category: 'Périphériques', stock: 3 },
      { name: 'Souris', description: 'desc', price: 20, category: 'Périphériques', stock: 10 },
    ]);

    const res = await request(app).get('/api/products');

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(res.body[0].name).toBe('Clavier');
  });

  it('GET /api/products/:id renvoie un produit', async () => {
    const product = await Product.create({ name: 'SSD', description: 'desc', price: 80, category: 'Stockage', stock: 2 });

    const res = await request(app).get(`/api/products/${product._id}`);

    expect(res.status).toBe(200);
    expect(res.body.name).toBe('SSD');
  });

  it('renvoie 404 si le produit n existe pas', async () => {
    const res = await request(app).get('/api/products/507f1f77bcf86cd799439011');
    expect(res.status).toBe(404);
  });

  it('renvoie 400 si l identifiant est invalide', async () => {
    const res = await request(app).get('/api/products/abc');
    expect(res.status).toBe(400);
  });
});

describe('Modele Product', () => {
  it('refuse un produit sans prix', async () => {
    await expect(Product.create({ name: 'X', description: 'd', category: 'c', stock: 1 })).rejects.toThrow();
  });

  it('refuse un stock negatif', async () => {
    await expect(
      Product.create({ name: 'X', description: 'd', price: 1, category: 'c', stock: -1 })
    ).rejects.toThrow();
  });
});
