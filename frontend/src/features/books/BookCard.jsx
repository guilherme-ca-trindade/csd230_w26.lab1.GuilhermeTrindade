import { useState } from 'react';
import useAuth from '../../auth/useAuth.js';
import useCart from '../../cart/useCart.js';
import Badge from '../../components/Badge.jsx';
import { money, stockLevel } from '../../lib/format.js';

/**
 * One saved book: a display card that swaps itself for an inline editor.
 *
 * Renamed from Book.jsx in Lab 8. "Book" read like the data it renders rather than the
 * thing it is, and the file sat beside BookList.jsx with no hint that one was a row and
 * the other a collection. BookCard / BooksPage says which is which.
 *
 * beginEdit copies the props into a local draft and only an accepted PUT closes the
 * editor, so a rejected save keeps whatever was typed.
 */
export default function BookCard({ book, onUpdate, onDelete }) {
  const { isAdmin } = useAuth();
  const { addToCart, busy } = useCart();
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(book);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const stock = stockLevel(book.copies);

  function beginEdit() {
    setDraft(book);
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
      // the spread keeps fields this card does not edit, such as isbn
      await onUpdate(book.id, { ...draft, price: Number(draft.price), copies: Number(draft.copies) });
      setIsEditing(false);
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }

  if (isEditing) return <form className="form-card" onSubmit={handleSave}>
    <h3 className="form-card__title">Editing &ldquo;{book.title}&rdquo;</h3>
    <label>Title<input name="title" value={draft.title} onChange={handleChange} required /></label>
    <label>Author<input name="author" value={draft.author} onChange={handleChange} required /></label>
    <label>Price<input name="price" type="number" min="0" step="0.01" value={draft.price} onChange={handleChange} required /></label>
    <label>Copies<input name="copies" type="number" min="0" step="1" value={draft.copies} onChange={handleChange} required /></label>
    {error && <p role="alert">{error}</p>}
    <div className="form-card__actions">
      <button className="btn btn--primary" disabled={saving}>{saving ? 'Saving...' : 'Save changes'}</button>
      <button type="button" className="btn btn--ghost" disabled={saving} onClick={() => setIsEditing(false)}>Cancel</button>
    </div>
  </form>;

  return <article className="product-card">
    <div className="product-card__title">
      <h3>{book.title}</h3>
      {book.productId && <span className="product-card__sku">{book.productId}</span>}
    </div>
    <p className="product-card__by">{book.author}</p>
    <div className="badges"><Badge tone={stock.tone}>{stock.label}</Badge></div>
    <p className="price">{money(book.price)}</p>
    <div className="card-actions">
      {/* the cart belongs to whoever is signed in, so both roles keep this button */}
      <button className="btn btn--primary" disabled={busy || stock.tone === 'out'}
        onClick={() => addToCart(book.id, book.title)}>
        {stock.tone === 'out' ? 'Out of stock' : 'Add to cart'}
      </button>
      {isAdmin && <button className="btn btn--ghost btn--sm" onClick={beginEdit}>Edit</button>}
      {isAdmin && <button className="btn btn--danger btn--sm" onClick={() => onDelete(book.id)}>Delete</button>}
    </div>
  </article>;
}
