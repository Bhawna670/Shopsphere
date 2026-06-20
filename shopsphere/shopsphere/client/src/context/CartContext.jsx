import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import api from '../api/client';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState({ items: [] });
  const [cartLoading, setCartLoading] = useState(false);
  const [cartError, setCartError] = useState('');

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart({ items: [] });
      return;
    }
    setCartLoading(true);
    try {
      const { data } = await api.get('/cart');
      setCart(data.cart);
    } catch (err) {
      setCartError(err.response?.data?.message || 'Could not load cart.');
    } finally {
      setCartLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const addItem = useCallback(async (productId, quantity = 1) => {
    setCartError('');
    try {
      const { data } = await api.post('/cart/items', { productId, quantity });
      setCart(data.cart);
      return true;
    } catch (err) {
      setCartError(err.response?.data?.message || 'Could not add item to cart.');
      return false;
    }
  }, []);

  const updateItem = useCallback(async (productId, quantity) => {
    setCartError('');
    try {
      const { data } = await api.put(`/cart/items/${productId}`, { quantity });
      setCart(data.cart);
    } catch (err) {
      setCartError(err.response?.data?.message || 'Could not update item.');
    }
  }, []);

  const removeItem = useCallback(async (productId) => {
    setCartError('');
    try {
      const { data } = await api.delete(`/cart/items/${productId}`);
      setCart(data.cart);
    } catch (err) {
      setCartError(err.response?.data?.message || 'Could not remove item.');
    }
  }, []);

  const clearCart = useCallback(async () => {
    try {
      await api.delete('/cart');
      setCart({ items: [] });
    } catch (err) {
      setCartError(err.response?.data?.message || 'Could not clear cart.');
    }
  }, []);

  const itemCount = cart.items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = cart.items.reduce(
    (sum, i) => sum + (i.product?.price || 0) * i.quantity,
    0
  );

  const value = {
    cart,
    cartLoading,
    cartError,
    itemCount,
    subtotal,
    addItem,
    updateItem,
    removeItem,
    clearCart,
    refreshCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within a CartProvider');
  return ctx;
}
