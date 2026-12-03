const request = require('supertest');
const app = require('../src/app');
const Product = require('../src/models/Product');
const Cart = require('../src/models/Cart');
const Order = require('../src/models/Order');
const stripeService = require('../src/services/stripeService');
const db = require('./setup');

jest.mock('../src/services/stripeService');

let product;
let cart;

beforeAll(db.connect);
beforeEach(async () => {
  product = await Product.create({ name: 'Ecran', description: 'desc', price: 199.9, category: 'Écrans', stock: 5 });
  cart = await Cart.create({ items: [{ product: product._id, quantity: 2 }] });
  stripeService.createPaymentIntent.mockResolvedValue({ id: 'pi_123', client_secret: 'pi_123_secret_abc' });
});
afterEach(async () => {
  jest.clearAllMocks();
  await db.clear();
});
afterAll(db.close);

describe('POST /api/payments/create-payment-intent', () => {
  it('cree une commande en attente et renvoie le client secret', async () => {
    const res = await request(app).post('/api/payments/create-payment-intent').send({ cartId: cart._id });

    expect(res.status).toBe(201);
    expect(res.body.clientSecret).toBe('pi_123_secret_abc');

    const order = await Order.findById(res.body.orderId);
    expect(order.status).toBe('pending');
    expect(order.totalAmount).toBe(399.8);
    expect(order.stripePaymentIntentId).toBe('pi_123');
    expect(order.items[0].name).toBe('Ecran');
    expect(stripeService.createPaymentIntent).toHaveBeenCalledWith(399.8, {
      orderId: order._id.toString(),
      cartId: cart._id.toString(),
    });
  });

  it('refuse un panier vide', async () => {
    const empty = await Cart.create({ items: [] });
    const res = await request(app).post('/api/payments/create-payment-intent').send({ cartId: empty._id });

    expect(res.status).toBe(400);
    expect(stripeService.createPaymentIntent).not.toHaveBeenCalled();
  });

  it('refuse si le stock ne suffit plus', async () => {
    await Product.updateOne({ _id: product._id }, { stock: 1 });
    const res = await request(app).post('/api/payments/create-payment-intent').send({ cartId: cart._id });
    expect(res.status).toBe(400);
  });

  it('refuse un identifiant de panier invalide', async () => {
    const res = await request(app).post('/api/payments/create-payment-intent').send({ cartId: 'abc' });
    expect(res.status).toBe(400);
  });
});

describe('POST /api/payments/webhook', () => {
  async function createPendingOrder() {
    return Order.create({
      items: [{ product: product._id, name: 'Ecran', price: 199.9, quantity: 2 }],
      totalAmount: 399.8,
      stripePaymentIntentId: 'pi_123',
    });
  }

  function sendWebhook() {
    return request(app)
      .post('/api/payments/webhook')
      .set('stripe-signature', 'sig')
      .set('Content-Type', 'application/json')
      .send('{}');
  }

  it('passe la commande en paid, decremente le stock et vide le panier', async () => {
    const order = await createPendingOrder();
    stripeService.constructEvent.mockReturnValue({
      type: 'payment_intent.succeeded',
      data: { object: { id: 'pi_123', metadata: { cartId: cart._id.toString() } } },
    });

    const res = await sendWebhook();

    expect(res.status).toBe(200);
    expect((await Order.findById(order._id)).status).toBe('paid');
    expect((await Product.findById(product._id)).stock).toBe(3);
    expect(await Cart.findById(cart._id)).toBeNull();
  });

  it('ne decremente pas le stock deux fois si l evenement est recu deux fois', async () => {
    await createPendingOrder();
    stripeService.constructEvent.mockReturnValue({
      type: 'payment_intent.succeeded',
      data: { object: { id: 'pi_123', metadata: {} } },
    });

    await sendWebhook();
    await sendWebhook();

    expect((await Product.findById(product._id)).stock).toBe(3);
  });

  it('passe la commande en failed si le paiement echoue', async () => {
    const order = await createPendingOrder();
    stripeService.constructEvent.mockReturnValue({
      type: 'payment_intent.payment_failed',
      data: { object: { id: 'pi_123', metadata: {} } },
    });

    await sendWebhook();

    expect((await Order.findById(order._id)).status).toBe('failed');
  });

  it('renvoie 400 si la signature est invalide', async () => {
    stripeService.constructEvent.mockImplementation(() => {
      throw new Error('signature invalide');
    });

    const res = await sendWebhook();

    expect(res.status).toBe(400);
  });
});
