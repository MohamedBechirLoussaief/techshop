import api, { CART_ID_KEY } from './api';
import type { Cart } from '../types';

function remember(cart: Cart): Cart {
  localStorage.setItem(CART_ID_KEY, cart._id);
  return cart;
}

export const cartService = {
  async get(): Promise<Cart> {
    const { data } = await api.get<Cart>('/cart');
    return remember(data);
  },

  async addItem(productId: string, quantity = 1): Promise<Cart> {
    const { data } = await api.post<Cart>('/cart/items', { productId, quantity });
    return remember(data);
  },

  async updateQuantity(productId: string, quantity: number): Promise<Cart> {
    const { data } = await api.patch<Cart>(`/cart/items/${productId}`, { quantity });
    return remember(data);
  },

  async removeItem(productId: string): Promise<Cart> {
    const { data } = await api.delete<Cart>(`/cart/items/${productId}`);
    return remember(data);
  },

  forget(): void {
    localStorage.removeItem(CART_ID_KEY);
  },
};
