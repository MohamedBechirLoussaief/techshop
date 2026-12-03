const request = require('supertest');
const app = require('../src/app');
const Order = require('../src/models/Order');
const Product = require('../src/models/Product');
const db = require('./setup');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.close);

async function registerUser() {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Ali', email: 'ali@test.com', password: 'secret123' });
  return res.body;
}

describe('API authentification', () => {
  it('inscrit un utilisateur et renvoie un token', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Ali', email: 'ali@test.com', password: 'secret123' });

    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe('ali@test.com');
    expect(res.body.user.password).toBeUndefined();
  });

  it('refuse un email deja utilise', async () => {
    await registerUser();
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Ali', email: 'ali@test.com', password: 'secret123' });
    expect(res.status).toBe(400);
  });

  it('refuse un mot de passe trop court', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'A', email: 'a@test.com', password: '123' });
    expect(res.status).toBe(400);
  });

  it('connecte un utilisateur', async () => {
    await registerUser();
    const res = await request(app).post('/api/auth/login').send({ email: 'ali@test.com', password: 'secret123' });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  it('refuse un mauvais mot de passe', async () => {
    await registerUser();
    const res = await request(app).post('/api/auth/login').send({ email: 'ali@test.com', password: 'faux' });
    expect(res.status).toBe(401);
  });

  it('GET /api/auth/me renvoie l utilisateur connecte', async () => {
    const { token } = await registerUser();
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Ali');
  });

  it('GET /api/auth/me renvoie 401 sans token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });
});

describe('Panier lie a l utilisateur', () => {
  it('rattache le panier anonyme a l utilisateur connecte', async () => {
    const anonymous = await request(app).get('/api/cart');
    const { token } = await registerUser();

    const res = await request(app)
      .get('/api/cart')
      .set('x-cart-id', anonymous.body._id)
      .set('Authorization', `Bearer ${token}`);

    expect(res.body._id).toBe(anonymous.body._id);
    expect(res.body.user).toBeDefined();

    const again = await request(app).get('/api/cart').set('Authorization', `Bearer ${token}`);
    expect(again.body._id).toBe(anonymous.body._id);
  });
});

describe('API commandes', () => {
  it('GET /api/orders/:id renvoie une commande', async () => {
    const product = await Product.create({ name: 'SSD', description: 'd', price: 80, category: 'Stockage', stock: 3 });
    const order = await Order.create({
      items: [{ product: product._id, name: 'SSD', price: 80, quantity: 1 }],
      totalAmount: 80,
    });

    const res = await request(app).get(`/api/orders/${order._id}`);

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('pending');
  });

  it('GET /api/orders/me renvoie les commandes de l utilisateur', async () => {
    const { token, user } = await registerUser();
    const product = await Product.create({ name: 'SSD', description: 'd', price: 80, category: 'Stockage', stock: 3 });
    await Order.create({ user: user._id, items: [{ product: product._id, name: 'SSD', price: 80, quantity: 1 }], totalAmount: 80 });
    await Order.create({ items: [{ product: product._id, name: 'SSD', price: 80, quantity: 2 }], totalAmount: 160 });

    const res = await request(app).get('/api/orders/me').set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
  });

  it('GET /api/orders/me renvoie 401 sans token', async () => {
    const res = await request(app).get('/api/orders/me');
    expect(res.status).toBe(401);
  });
});
