import type { ReactNode } from 'react';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { CartContext } from './context/CartContext';
import type { CartContextValue } from './context/CartContext';
import { AuthContext } from './context/AuthContext';
import type { AuthContextValue } from './context/AuthContext';
import type { Product } from './types';

export const sampleProducts: Product[] = [
  { _id: 'p1', name: 'Clavier mécanique', description: 'Switches rouges', price: 89.9, category: 'Périphériques', stock: 12, image: '/kb.jpg' },
  { _id: 'p2', name: 'Écran 27"', description: 'QHD 165 Hz', price: 299, category: 'Écrans', stock: 0, image: '/screen.jpg' },
];

export function mockCart(overrides: Partial<CartContextValue> = {}): CartContextValue {
  return {
    cart: { _id: 'c1', items: [] },
    itemCount: 0,
    total: 0,
    loading: false,
    error: null,
    refresh: jest.fn().mockResolvedValue(undefined),
    addItem: jest.fn().mockResolvedValue(undefined),
    updateQuantity: jest.fn().mockResolvedValue(undefined),
    removeItem: jest.fn().mockResolvedValue(undefined),
    clear: jest.fn(),
    ...overrides,
  };
}

export function mockAuth(overrides: Partial<AuthContextValue> = {}): AuthContextValue {
  return {
    user: null,
    isAuthenticated: false,
    initializing: false,
    login: jest.fn().mockResolvedValue(undefined),
    register: jest.fn().mockResolvedValue(undefined),
    logout: jest.fn(),
    ...overrides,
  };
}

export function renderWithProviders(
  ui: ReactNode,
  cart: CartContextValue = mockCart(),
  route = '/',
  auth: AuthContextValue = mockAuth(),
) {
  return render(
    <MemoryRouter initialEntries={[route]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthContext.Provider value={auth}>
        <CartContext.Provider value={cart}>{ui}</CartContext.Provider>
      </AuthContext.Provider>
    </MemoryRouter>,
  );
}
