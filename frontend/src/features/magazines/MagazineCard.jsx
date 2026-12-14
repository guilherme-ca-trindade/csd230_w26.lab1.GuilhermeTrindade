import { useState } from 'react';
import useAuth from '../../auth/useAuth.js';
import useCart from '../../cart/useCart.js';
import Badge from '../../components/Badge.jsx';
import { money, shortDate, stockLevel } from '../../lib/format.js';

/**
 * One saved magazine.
 *
 * Lab 8 also changed how this is called. It used to be spread as
 * <Magazine {...magazine} /> while the book and board game cards took a single object
 * prop, so the same idea was written two different ways and this file had an eleven-name
 * parameter list. It now takes `magazine`, matching the other two.
 */
export default function MagazineCard({ magazine, onUpdate, onDelete }) {
  const { isAdmin } = useAuth();
  const { addToCart, busy } = useCart();
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(magazine);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const stock = stockLevel(magazine.copies);

  function beginEdit() {
    setDraft(magazine);
    setError('');
    setIsEditing(true);
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setDraft(previous => ({ ...previous, [name]: value }));
  }

  async function handleSave(event) {
    event.preventDefault();
    setError('');
    setSaving(true);
    try {
      // currentIssue stays the plain local date-time string: LocalDateTime carries no zone
      await onUpdate(magazine.id, {
        ...draft,
        price: Number(draft.price),
        copies: Number(draft.copies),
        orderQty: Number(draft.orderQty),
      });
      setIsEditing(false);
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }

  if (isEditing) return <form className="form-card" onSubmit={handleSave}>
    <h3 className="form-card__title">Editing &ldquo;{magazine.title}&rdquo;</h3>
    <label>Title<input name="title" value={draft.title} onChange={handleChange} required /></label>
    <label>Price<input name="price" type="number" min="0" step="0.01" value={draft.price} onChange={handleChange} required /></label>
    <label>Copies<input name="copies" type="number" min="0" step="1" value={draft.copies} onChange={handleChange} required /></label>
    <label>Order quantity<input name="orderQty" type="number" min="0" step="1" value={draft.orderQty} onChange={handleChange} required /></label>
    <label>Current issue<input name="currentIssue" type="datetime-local" step="1" value={draft.currentIssue} onChange={handleChange} required /></label>
    {error && <p role="alert">{error}</p>}
    <div className="form-card__actions">
      <button className="btn btn--primary" disabled={saving}>{saving ? 'Saving...' : 'Save changes'}</button>
      <button type="button" className="btn btn--ghost" disabled={saving} onClick={() => setIsEditing(false)}>Cancel</button>
    </div>
  </form>;

  return <article className="product-card">
    <div className="product-card__title">
      <h3>{magazine.title}</h3>
      {magazine.productId && <span className="product-card__sku">{magazine.productId}</span>}
    </div>
    <dl className="product-card__meta">
      <div><dt>Current issue</dt><dd>{shortDate(magazine.currentIssue) || '\u2014'}</dd></div>
      <div><dt>Order qty</dt><dd>{magazine.orderQty}</dd></div>
    </dl>
    <div className="badges"><Badge tone={stock.tone}>{stock.label}</Badge></div>
    <p className="price">{money(magazine.price)}</p>
    <div className="card-actions">
      <button className="btn btn--primary" disabled={busy || stock.tone === 'out'}
        onClick={() => addToCart(magazine.id, magazine.title)}>
        {stock.tone === 'out' ? 'Out of stock' : 'Add to cart'}
      </button>
      {isAdmin && <button className="btn btn--ghost btn--sm" onClick={beginEdit}>Edit</button>}
      {isAdmin && <button className="btn btn--danger btn--sm" onClick={() => onDelete(magazine.id)}>Delete</button>}
    </div>
  </article>;
}
