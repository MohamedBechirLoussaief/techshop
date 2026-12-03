import api, { CART_ID_KEY } from '../services/api';
import { cartService } from '../services/cartService';

jest.mock('../services/api', () => {
  const actual = jest.requireActual('../services/api');
  return {
    __esModule: true,
    ...actual,
    default: { get: jest.fn(), post: jest.fn(), patch: jest.fn(), delete: jest.fn() },
  };
});
const mockedApi = api as jest.Mocked<typeof api>;

describe('cartService', () => {
  beforeEach(() => localStorage.clear());

  it("mémorise l'identifiant du panier renvoyé par l'API", async () => {
    mockedApi.get.mockResolvedValue({ data: { _id: 'cart42', items: [] } });
    await cartService.get();
    expect(localStorage.getItem(CART_ID_KEY)).toBe('cart42');
  });

  it('envoie productId et quantity lors de l’ajout', async () => {
    mockedApi.post.mockResolvedValue({ data: { _id: 'cart42', items: [] } });
    await cartService.addItem('p1', 3);
    expect(mockedApi.post).toHaveBeenCalledWith('/cart/items', { productId: 'p1', quantity: 3 });
  });

  it("oublie le panier après paiement", () => {
    localStorage.setItem(CART_ID_KEY, 'cart42');
    cartService.forget();
    expect(localStorage.getItem(CART_ID_KEY)).toBeNull();
  });
});
