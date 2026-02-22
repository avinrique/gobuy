'use client';

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useSession } from 'next-auth/react';
import toast from 'react-hot-toast';

interface CartItem {
  productId: string;
  productName: string;
  productImage: string;
  productSlug: string;
  tier: string;
  tierId: string;
  price: number;
  quantity: number;
}

interface CartContextType {
  items: CartItem[];
  itemCount: number;
  total: number;
  addItem: (item: CartItem) => void;
  removeItem: (productId: string, tierId: string) => void;
  updateQuantity: (productId: string, tierId: string, quantity: number) => void;
  clearCart: () => void;
  loading: boolean;
}

const CartContext = createContext<CartContextType>({
  items: [],
  itemCount: 0,
  total: 0,
  addItem: () => {},
  removeItem: () => {},
  updateQuantity: () => {},
  clearCart: () => {},
  loading: false,
});

export function CartProvider({ children }: { children: ReactNode }) {
  const { data: session } = useSession();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // Load cart from localStorage or server
  const loadCart = useCallback(async () => {
    if (session?.user) {
      try {
        setLoading(true);
        const res = await fetch('/api/cart');
        if (res.ok) {
          const data = await res.json();
          setItems(data.items || []);
        }
      } catch {
        // Fall back to localStorage
        const stored = localStorage.getItem('cart');
        if (stored) setItems(JSON.parse(stored));
      } finally {
        setLoading(false);
      }
    } else {
      const stored = localStorage.getItem('cart');
      if (stored) setItems(JSON.parse(stored));
    }
  }, [session]);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  // Sync cart to localStorage or server
  const syncCart = useCallback(
    async (newItems: CartItem[]) => {
      if (session?.user) {
        try {
          await fetch('/api/cart', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ items: newItems }),
          });
        } catch {
          // Silently fail, items are in local state
        }
      }
      localStorage.setItem('cart', JSON.stringify(newItems));
    },
    [session]
  );

  const addItem = useCallback(
    (item: CartItem) => {
      setItems((prev) => {
        const existing = prev.find(
          (i) => i.productId === item.productId && i.tierId === item.tierId
        );
        let newItems: CartItem[];
        if (existing) {
          newItems = prev.map((i) =>
            i.productId === item.productId && i.tierId === item.tierId
              ? { ...i, quantity: i.quantity + item.quantity }
              : i
          );
        } else {
          newItems = [...prev, item];
        }
        syncCart(newItems);
        return newItems;
      });
      toast.success('Added to cart!');
    },
    [syncCart]
  );

  const removeItem = useCallback(
    (productId: string, tierId: string) => {
      setItems((prev) => {
        const newItems = prev.filter(
          (i) => !(i.productId === productId && i.tierId === tierId)
        );
        syncCart(newItems);
        return newItems;
      });
      toast.success('Removed from cart');
    },
    [syncCart]
  );

  const updateQuantity = useCallback(
    (productId: string, tierId: string, quantity: number) => {
      if (quantity < 1) return;
      setItems((prev) => {
        const newItems = prev.map((i) =>
          i.productId === productId && i.tierId === tierId ? { ...i, quantity } : i
        );
        syncCart(newItems);
        return newItems;
      });
    },
    [syncCart]
  );

  const clearCart = useCallback(() => {
    setItems([]);
    localStorage.removeItem('cart');
    if (session?.user) {
      fetch('/api/cart', { method: 'DELETE' }).catch(() => {});
    }
  }, [session]);

  return (
    <CartContext.Provider
      value={{ items, itemCount, total, addItem, removeItem, updateQuantity, clearCart, loading }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
