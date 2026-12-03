import api from './api';
import type { PaymentIntentResponse } from '../types';

export const paymentService = {
  async createPaymentIntent(cartId: string): Promise<PaymentIntentResponse> {
    const { data } = await api.post<PaymentIntentResponse>('/payments/create-payment-intent', {
      cartId,
    });
    return data;
  },
};
