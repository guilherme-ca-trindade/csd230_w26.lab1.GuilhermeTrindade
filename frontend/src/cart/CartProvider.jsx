import { useCallback, useEffect, useMemo, useState } from 'react';
import api from '../lib/api.js';
import useAuth from '../auth/useAuth.js';
import { errorMessage } from '../lib/format.js';
import { CartContext } from './CartContext.js';

/**
 * Lab 8: the cart moved out of App.jsx and into its own provider.
 *
 * Before, App owned the cart and passed onAddToCart and cartPending down through every
 * list into every row - four components deep, for a value none of the middle ones used.
 * Any card can now ask for the cart directly, and the navigation counter, the cards and
 * the cart page all read the same state.
 *
 * A 204 from the API means "no cart saved yet", which is why the response status is
 * checked rather than trusting the body.
 */
export default function CartProvider({ children }) {
  const { token } = useAuth();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState(null);

  const isCurrent = useCallback(
    () => globalThis.localStorage?.getItem('token') === token,
    [token]
  );

  useEffect(() => {
    let active = true;
    api.get('/carts/mine')
      .then(response => {
        if (active && isCurrent()) setCart(response.status === 204 ? null : response.data);
      })
      .catch(err => { if (active && isCurrent()) setError(errorMessage(err)); })
      .finally(() => { if (active && isCurrent()) setLoading(false); });
    return () => { active = false; };
  }, [isCurrent]);

  // The confirmation clears itself; nothing else has to remember to dismiss it.
  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(null), 2800);
    return () => clearTimeout(timer);
  }, [notice]);

  const change = useCallback(async (productId, remove, label) => {
    if (loading || pending || !isCurrent()) return;
    setError('');
    setPending(true);
    try {
      const path = `/carts/mine/products/${productId}`;
      const response = remove ? await api.delete(path) : await api.post(path);
      if (!isCurrent()) return;
      setCart(response.status === 204 ? null : response.data);
      setNotice({
        tone: 'ok',
        text: remove ? `Removed ${label} from your cart.` : `Added ${label} to your cart.`,
      });
    } catch (err) {
      if (isCurrent()) {
        setError(errorMessage(err));
        setNotice({ tone: 'error', text: errorMessage(err) });
      }
    } finally {
      if (isCurrent()) setPending(false);
    }
  }, [loading, pending, isCurrent]);

  const value = useMemo(() => {
    const products = cart?.products ?? [];
    return {
      products,
      count: products.length,
      subtotal: products.reduce((sum, product) => sum + Number(product.price ?? 0), 0),
      loading,
      error,
      // One flag for "a cart write is in flight or the cart has not arrived yet", so a
      // card cannot queue a second write against a cart it has not seen.
      busy: loading || pending,
      notice,
      addToCart: (productId, label = 'item') => change(productId, false, label),
      removeFromCart: (productId, label = 'item') => change(productId, true, label),
    };
  }, [cart, loading, error, pending, notice, change]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
