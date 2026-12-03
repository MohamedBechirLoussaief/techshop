export interface Product {
  _id: string;
  name: string;
  description: string;
  price: number
  category: string;
  stock: number;
  image: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Cart {
  _id: string;
  items: CartItem[];
  expiresAt?: string;
}

export type OrderStatus = 'pending' | 'paid' | 'failed';

export interface OrderItem {
  product: Product | string;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  _id: string;
  user?: string;
  items: OrderItem[];
  totalAmount: number;
  stripePaymentIntentId: string;
  status: OrderStatus;
  createdAt: string;
}

export interface User {
  _id: string;
  name: string;
  email: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface PaymentIntentResponse {
  clientSecret: string;
  orderId: string;
}
