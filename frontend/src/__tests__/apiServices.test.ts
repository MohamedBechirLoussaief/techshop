import api, { getErrorMessage } from '../services/api';
import { productService } from '../services/productService';
import { paymentService } from '../services/paymentService';
import { orderService } from '../services/orderService';

jest.mock('../services/api', () => {
  const actual = jest.requireActual('../services/api');
  return {
    __esModule: true,
    ...actual,
    default: { get: jest.fn(), post: jest.fn() },
  };
});
const mockedApi = api as jest.Mocked<typeof api>;

describe('services API', () => {
  afterEach(() => jest.clearAllMocks());

  it('productService.getAll appelle GET /products', async () => {
    mockedApi.get.mockResolvedValue({ data: [{ _id: 'p1' }] });
    const products = await productService.getAll();
    expect(mockedApi.get).toHaveBeenCalledWith('/products');
    expect(products).toHaveLength(1);
  });

  it('paymentService envoie le cartId et renvoie le client secret', async () => {
    mockedApi.post.mockResolvedValue({ data: { clientSecret: 'secret', orderId: 'o1' } });
    const res = await paymentService.createPaymentIntent('c1');
    expect(mockedApi.post).toHaveBeenCalledWith('/payments/create-payment-intent', { cartId: 'c1' });
    expect(res.clientSecret).toBe('secret');
  });

  it('orderService.getById appelle GET /orders/:id', async () => {
    mockedApi.get.mockResolvedValue({ data: { _id: 'o1', status: 'paid' } });
    const order = await orderService.getById('o1');
    expect(mockedApi.get).toHaveBeenCalledWith('/orders/o1');
    expect(order.status).toBe('paid');
  });

  it('getErrorMessage renvoie le message d une erreur classique', () => {
    expect(getErrorMessage(new Error('Oups'))).toBe('Oups');
    expect(getErrorMessage('x')).toBe('Une erreur inattendue est survenue');
  });
});
