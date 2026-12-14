import useCart from '../cart/useCart.js';

// Lab 8: a short confirmation after a cart write. Previously the only sign that
// "Add to Cart" had worked was the counter in the navigation changing, which is easy
// to miss when the button is halfway down a long grid.
export default function CartToast() {
  const { notice } = useCart();
  if (!notice) return null;

  return <output className={notice.tone === 'error' ? 'toast toast--error' : 'toast'}>
    {notice.text}
  </output>;
}
