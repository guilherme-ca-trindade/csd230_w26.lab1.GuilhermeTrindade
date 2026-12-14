import { useState } from 'react';
import useAuth from '../../auth/useAuth.js';
import useCart from '../../cart/useCart.js';
import Badge from '../../components/Badge.jsx';
import { money, shortDate, stockLevel } from '../../lib/format.js';

/**
 * One saved board game. This is the store's niche product, so its card carries the
 * details a buyer actually chooses on - player count, play time and whether the table
 * is playing together or against each other - as badges rather than a run-on line of
 * pipe-separated text.
 */
export default function BoardGameCard({ boardGame, onUpdate, onDelete }) {
  const { isAdmin } = useAuth();
  const { addToCart, busy } = useCart();
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(boardGame);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const stock = stockLevel(boardGame.copies);
  const players = boardGame.minPlayers === boardGame.maxPlayers
    ? `${boardGame.minPlayers}`
    : `${boardGame.minPlayers}–${boardGame.maxPlayers}`;

  function beginEdit() {
    setDraft(boardGame);
    setError('');
    setIsEditing(true);
  }

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    // a checkbox reports .checked, every other input reports .value
    setDraft(previous => ({ ...previous, [name]: type === 'checkbox' ? checked : value }));
  }

  async function handleSave(event) {
    event.preventDefault();
    setError('');
    setSaving(true);
    try {
      // the spread carries productId and any other field this card does not edit;
      // releaseDate stays the plain yyyy-MM-dd string a LocalDate expects
      await onUpdate(boardGame.id, {
        ...draft,
        price: Number(draft.price),
        copies: Number(draft.copies),
        minPlayers: Number(draft.minPlayers),
        maxPlayers: Number(draft.maxPlayers),
        playTimeMinutes: Number(draft.playTimeMinutes),
        cooperative: Boolean(draft.cooperative),
      });
      setIsEditing(false);
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }

  if (isEditing) return <form className="form-card" onSubmit={handleSave}>
    <h3 className="form-card__title">Editing &ldquo;{boardGame.title}&rdquo;</h3>
    <label>Title<input name="title" value={draft.title} onChange={handleChange} required /></label>
    <label>Designer<input name="designer" value={draft.designer} onChange={handleChange} required /></label>
    <label>Price<input name="price" type="number" min="0" step="0.01" value={draft.price} onChange={handleChange} required /></label>
    <label>Copies<input name="copies" type="number" min="0" step="1" value={draft.copies} onChange={handleChange} required /></label>
    <label>Min players<input name="minPlayers" type="number" min="1" step="1" value={draft.minPlayers} onChange={handleChange} required /></label>
    <label>Max players<input name="maxPlayers" type="number" min="1" step="1" value={draft.maxPlayers} onChange={handleChange} required /></label>
    <label>Play time (min)<input name="playTimeMinutes" type="number" min="1" step="1" value={draft.playTimeMinutes} onChange={handleChange} required /></label>
    <label>Release date<input name="releaseDate" type="date" value={draft.releaseDate} onChange={handleChange} required /></label>
    <label className="checkbox">Cooperative<input name="cooperative" type="checkbox" checked={Boolean(draft.cooperative)} onChange={handleChange} /></label>
    {error && <p role="alert">{error}</p>}
    <div className="form-card__actions">
      <button className="btn btn--primary" disabled={saving}>{saving ? 'Saving...' : 'Save changes'}</button>
      <button type="button" className="btn btn--ghost" disabled={saving} onClick={() => setIsEditing(false)}>Cancel</button>
    </div>
  </form>;

  return <article className="product-card">
    <div className="product-card__title">
      <h3>{boardGame.title}</h3>
      {boardGame.productId && <span className="product-card__sku">{boardGame.productId}</span>}
    </div>
    <p className="product-card__by">{boardGame.designer}</p>

    <div className="badges">
      <Badge tone={boardGame.cooperative ? 'coop' : 'versus'}>
        {boardGame.cooperative ? 'Co-operative' : 'Competitive'}
      </Badge>
      <Badge tone={stock.tone}>{stock.label}</Badge>
    </div>

    <dl className="product-card__meta">
      <div><dt>Players</dt><dd>{players}</dd></div>
      <div><dt>Play time</dt><dd>{boardGame.playTimeMinutes} min</dd></div>
      <div><dt>Released</dt><dd>{shortDate(boardGame.releaseDate) || '—'}</dd></div>
    </dl>

    <p className="price">{money(boardGame.price)}</p>
    <div className="card-actions">
      <button className="btn btn--primary" disabled={busy || stock.tone === 'out'}
        onClick={() => addToCart(boardGame.id, boardGame.title)}>
        {stock.tone === 'out' ? 'Out of stock' : 'Add to cart'}
      </button>
      {isAdmin && <button className="btn btn--ghost btn--sm" onClick={beginEdit}>Edit</button>}
      {isAdmin && <button className="btn btn--danger btn--sm" onClick={() => onDelete(boardGame.id)}>Delete</button>}
    </div>
  </article>;
}
