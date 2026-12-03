import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { cartService } from '../services/cartService';
import { getErrorMessage } from '../services/api';
import type { Cart } from '../types';

interface CartContextValue {
  cart: Cart | null;
  itemCount: number;
  total: number;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  addItem: (productId: string, quantity?: number) => Promise<void>;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const generation = useRef(0);

  const run = useCallback(async (action: () => Promise<Cart>) => {
    const gen = generation.current;
    setLoading(true);
    setError(null);
    try {
      const next = await action();
      if (gen === generation.current) setCart(next);
      else cartService.forget();
    } catch (e) {
      if (gen === generation.current) setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, []);

  const refresh = useCallback(() => run(() => cartService.get()), [run]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const value = useMemo<CartContextValue>(() => {
    const items = cart?.items ?? [];
    return {
      cart,
      loading,
      error,
      itemCount: items.reduce((n, i) => n + i.quantity, 0),
      total: items.reduce((sum, i) => sum + i.product.price * i.quantity, 0),
      refresh,
      addItem: (id, qty = 1) => run(() => cartService.addItem(id, qty)),
      updateQuantity: (id, qty) => run(() => cartService.updateQuantity(id, qty)),
      removeItem: (id) => run(() => cartService.removeItem(id)),
      clear: () => {
        generation.current += 1;
        cartService.forget();
        setCart(null);
      },
    };
  }, [cart, loading, error, refresh, run]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>');
  return ctx;
}

export { CartContext };
export type { CartContextValue };
