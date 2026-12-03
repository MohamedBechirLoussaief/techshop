import api from './api';
import type { Order } from '../types';

export const orderService = {
  async getById(id: string): Promise<Order> {
    const { data } = await api.get<Order>(`/orders/${id}`);
    return data;
  },

  async getMine(): Promise<Order[]> {
    const { data } = await api.get<Order[]>('/orders/me');
    return data;
  },
};
