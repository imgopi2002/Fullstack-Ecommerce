import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const CART_KEY = 'goods_cart_v1';
const CartContext = createContext(null);

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/** Client-side cart (persisted in localStorage). Checkout is out of scope for this prototype. */
export function CartProvider({ children }) {
  const [items, setItems] = useState(loadCart);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch {
      /* ignore */
    }
  }, [items]);

  const addItem = useCallback((product, qty = 1) => {
    setItems((list) => {
      const max = Math.max(0, Number(product.stock) || 0);
      const existing = list.find((i) => i.id === product.id);
      const snapshot = {
        id: product.id,
        name: product.name,
        sku: product.sku,
        price: Number(product.price),
        image_url: product.image_url,
        brand: product.brand?.name ?? null,
        stock: max,
      };
      if (existing) {
        return list.map((i) => (i.id === product.id ? { ...i, ...snapshot, qty: Math.min(max, i.qty + qty) } : i));
      }
      return [...list, { ...snapshot, qty: Math.min(max, qty) }];
    });
    setDrawerOpen(true);
  }, []);

  const updateQty = useCallback((id, qty) => {
    setItems((list) => list.map((i) => (i.id === id ? { ...i, qty: Math.max(1, Math.min(i.stock || 1, qty)) } : i)));
  }, []);

  const removeItem = useCallback((id) => setItems((list) => list.filter((i) => i.id !== id)), []);
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(() => {
    const count = items.reduce((n, i) => n + i.qty, 0);
    const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
    return {
      items,
      count,
      subtotal,
      addItem,
      updateQty,
      removeItem,
      clear,
      drawerOpen,
      openDrawer: () => setDrawerOpen(true),
      closeDrawer: () => setDrawerOpen(false),
    };
  }, [items, drawerOpen, addItem, updateQty, removeItem, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>');
  return ctx;
}
