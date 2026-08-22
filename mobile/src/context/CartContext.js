import React, { createContext, useContext, useState, useCallback } from 'react';
import { CartAPI } from '../services/api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [items, setItems] = useState([]);
  const [subtotal, setSubtotal] = useState(0);
  const [itemCount, setItemCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      setItems([]);
      setSubtotal(0);
      setItemCount(0);
      return;
    }
    setLoading(true);
    try {
      const res = await CartAPI.get();
      setItems(res.data.items);
      setSubtotal(res.data.subtotal);
      setItemCount(res.data.itemCount);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const addToCart = useCallback(
    async (productId, quantity = 1, size = null, color = null) => {
      await CartAPI.add(productId, quantity, size, color);
      await refreshCart();
    },
    [refreshCart]
  );

  const updateQuantity = useCallback(
    async (itemId, quantity) => {
      await CartAPI.updateQuantity(itemId, quantity);
      await refreshCart();
    },
    [refreshCart]
  );

  const removeItem = useCallback(
    async (itemId) => {
      await CartAPI.remove(itemId);
      await refreshCart();
    },
    [refreshCart]
  );

  const clearCart = useCallback(async () => {
    await CartAPI.clear();
    setItems([]);
    setSubtotal(0);
    setItemCount(0);
  }, []);

  const value = {
    items,
    subtotal,
    itemCount,
    loading,
    refreshCart,
    addToCart,
    updateQuantity,
    removeItem,
    clearCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within a CartProvider');
  return ctx;
}
