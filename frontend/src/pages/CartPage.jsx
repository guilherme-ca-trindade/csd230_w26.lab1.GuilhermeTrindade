import { Link } from 'react-router';
import useCart from '../cart/useCart.js';
import StateMessage from '../components/StateMessage.jsx';
import { money } from '../lib/format.js';
import { ROUTES } from '../lib/routes.js';

/**
 * Renamed from DisplayCart.jsx - every other route component is now XPage, and
 * "Display" described how it was written rather than what it is.
 *
 * Lab 8 added the summary panel. The old cart listed line items and stopped, so the one
 * number a shopper actually wants, what this costs, was not on the page at all.
 *
 * Not every product is a book, so the label falls back through the subtype fields.
 */
function productLabel(product) {
  return product.title
    || product.description
    || `${product.productType || 'Product'} #${product.id}`;
}

export default function CartPage() {
  const { products, count, subtotal, loading, error, busy, removeFromCart } = useCart();

  if (loading) return <StateMessage title="Loading your cart..." />;

  if (error) return <StateMessage icon={'\u26A0'} title="Could not load your cart" tone="error">
    <p>{error}</p>
  </StateMessage>;

  if (count === 0) return <StateMessage
    icon={'\u{1F6D2}'}
    title="Your cart is empty"
    actions={<Link className="btn btn--primary" to={ROUTES.boardGames}>Browse the shelf</Link>}
  >
    <p>Anything you add from the catalogue shows up here.</p>
  </StateMessage>;

  return <>
    <div className="page-head">
      <div className="page-head__text">
        <p className="eyebrow">Checkout</p>
        <h1>Your cart</h1>
      </div>
    </div>

    <div className="cart-layout">
      <div className="cart-lines">
        {products.map(product => <article className="cart-line" key={product.id}>
          <div className="cart-line__text">
            <h3>{productLabel(product)}</h3>
            <p>{product.productId || product.productType}</p>
          </div>
          <p className="cart-line__price">{money(product.price)}</p>
          <button className="btn btn--danger btn--sm" disabled={busy}
            onClick={() => removeFromCart(product.id, productLabel(product))}>Remove</button>
        </article>)}
      </div>

      <aside className="cart-summary" aria-label="Order summary">
        <h2>Summary</h2>
        <div className="cart-summary__row">
          <span>{count} {count === 1 ? 'item' : 'items'}</span>
          <span>{money(subtotal)}</span>
        </div>
        <div className="cart-summary__row">
          <span>Shipping</span>
          <span>Calculated at pickup</span>
        </div>
        <div className="cart-summary__row cart-summary__row--total">
          <span>Total</span>
          <span>{money(subtotal)}</span>
        </div>
        <p className="cart-summary__note">
          This is a coursework store, so there is no payment step. The cart is saved
          against your account until the server restarts.
        </p>
        <Link className="btn btn--ghost btn--block" to={ROUTES.boardGames}>Keep browsing</Link>
      </aside>
    </div>
  </>;
}
