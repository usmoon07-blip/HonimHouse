import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { storage } from '../telegram.js';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => storage.get('cart', []));

  useEffect(() => storage.set('cart', items), [items]);

  const value = useMemo(() => {
    const add = (product, qty = 1) =>
      setItems((prev) => {
        const found = prev.find((i) => i.productId === product.id);
        if (found) {
          return prev.map((i) => (i.productId === product.id ? { ...i, quantity: i.quantity + qty } : i));
        }
        return [
          ...prev,
          {
            productId: product.id,
            name: product.name,
            price: product.newPrice,
            imageUrl: product.imageUrl,
            quantity: qty,
          },
        ];
      });

    const setQty = (productId, quantity) =>
      setItems((prev) =>
        quantity <= 0
          ? prev.filter((i) => i.productId !== productId)
          : prev.map((i) => (i.productId === productId ? { ...i, quantity } : i))
      );

    const replace = (newItems) => setItems(newItems);
    const clear = () => setItems([]);

    const count = items.reduce((s, i) => s + i.quantity, 0);
    const total = items.reduce((s, i) => s + i.price * i.quantity, 0);

    return { items, add, setQty, replace, clear, count, total };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
