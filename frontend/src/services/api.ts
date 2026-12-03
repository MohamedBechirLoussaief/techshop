import axios from 'axios';
import { API_URL } from '../env';

export const TOKEN_KEY = 'techshop_token';
export const CART_ID_KEY = 'techshop_cart_id';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  const cartId = localStorage.getItem(CART_ID_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  if (cartId) config.headers['x-cart-id'] = cartId;
  return config;
});

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    return (error.response?.data as { message?: string })?.message ?? error.message;
  }
  return error instanceof Error ? error.message : 'Une erreur inattendue est survenue';
}

export default api;
