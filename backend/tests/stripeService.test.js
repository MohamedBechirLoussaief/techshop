const mockCreate = jest.fn();
const mockConstructEvent = jest.fn();

jest.mock('stripe', () =>
  jest.fn().mockImplementation(() => ({
    paymentIntents: { create: mockCreate },
    webhooks: { constructEvent: mockConstructEvent },
  }))
);

const stripeService = require('../src/services/stripeService');

beforeAll(() => {
  process.env.STRIPE_SECRET_KEY = 'sk_test_123';
  process.env.STRIPE_WEBHOOK_SECRET = 'whsec_123';
});

describe('stripeService', () => {
  it('convertit le montant en dinars en centimes d euros', async () => {
    mockCreate.mockResolvedValue({ id: 'pi_1', client_secret: 'secret' });

    const result = await stripeService.createPaymentIntent(340, { orderId: 'o1' });

    expect(result.id).toBe('pi_1');
    expect(mockCreate).toHaveBeenCalledWith({
      amount: 10000,
      currency: 'eur',
      metadata: { orderId: 'o1' },
      automatic_payment_methods: { enabled: true },
    });
  });

  it('arrondit la conversion au centime', () => {
    expect(stripeService.toEuroCents(189)).toBe(5559);
  });

  it('verifie la signature du webhook avec le secret', () => {
    mockConstructEvent.mockReturnValue({ type: 'payment_intent.succeeded' });

    const event = stripeService.constructEvent('body', 'sig');

    expect(event.type).toBe('payment_intent.succeeded');
    expect(mockConstructEvent).toHaveBeenCalledWith('body', 'sig', 'whsec_123');
  });

  it('remonte l erreur si Stripe refuse', async () => {
    mockCreate.mockRejectedValue(new Error('Stripe indisponible'));
    await expect(stripeService.createPaymentIntent(10, {})).rejects.toThrow('Stripe indisponible');
  });
});
