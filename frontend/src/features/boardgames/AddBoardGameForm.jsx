import { useState } from 'react';
import { useNavigate } from 'react-router';
import api from '../../lib/api.js';
import { errorMessage } from '../../lib/format.js';
import { ROUTES } from '../../lib/routes.js';

/**
 * The niche product's create form. Every input is controlled, the submit handler stops
 * the browser reload and converts the string inputs to the JSON types BoardGameEntity
 * declares, and a failed save keeps everything typed.
 *
 * Lab 8 replaced nine separate useState calls with one form object, which is what the
 * other two forms already did by accident of having fewer fields.
 */
export default function AddBoardGameForm() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '', designer: '', price: '', copies: 1,
    minPlayers: 1, maxPlayers: 4, playTimeMinutes: 60,
    cooperative: false, releaseDate: '',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setForm(previous => ({ ...previous, [name]: type === 'checkbox' ? checked : value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSaving(true);
    try {
      await api.post('/boardgames', {
        title: form.title,
        designer: form.designer,
        price: Number(form.price),
        copies: Number(form.copies),
        minPlayers: Number(form.minPlayers),
        maxPlayers: Number(form.maxPlayers),
        playTimeMinutes: Number(form.playTimeMinutes),
        cooperative: form.cooperative,      // already a boolean from the checkbox
        releaseDate: form.releaseDate,      // yyyy-MM-dd, exactly what LocalDate parses
      });
      navigate(ROUTES.boardGames);
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  }

  return <>
    <div className="page-head">
      <div className="page-head__text">
        <p className="eyebrow">Catalogue</p>
        <h1>Add a board game</h1>
        <p>Player count and play time are what shoppers filter on, so both are required.</p>
      </div>
    </div>
    <form className="form-card" onSubmit={handleSubmit}>
      <label>Title<input name="title" value={form.title} onChange={handleChange} required /></label>
      <label>Designer<input name="designer" value={form.designer} onChange={handleChange} required /></label>
      <label>Price<input name="price" type="number" min="0" step="0.01" value={form.price} onChange={handleChange} required /></label>
      <label>Copies<input name="copies" type="number" min="0" step="1" value={form.copies} onChange={handleChange} required /></label>
      <label>Min players<input name="minPlayers" type="number" min="1" step="1" value={form.minPlayers} onChange={handleChange} required /></label>
      <label>Max players<input name="maxPlayers" type="number" min="1" step="1" value={form.maxPlayers} onChange={handleChange} required /></label>
      <label>Play time (min)<input name="playTimeMinutes" type="number" min="1" step="1" value={form.playTimeMinutes} onChange={handleChange} required /></label>
      <label>Release date<input name="releaseDate" type="date" value={form.releaseDate} onChange={handleChange} required /></label>
      <label className="checkbox">Cooperative<input name="cooperative" type="checkbox" checked={form.cooperative} onChange={handleChange} /></label>
      {error && <p role="alert">{error}</p>}
      <div className="form-card__actions">
        <button className="btn btn--primary" disabled={saving}>{saving ? 'Saving...' : 'Save board game'}</button>
        <button type="button" className="btn btn--ghost" onClick={() => navigate(ROUTES.boardGames)}>Cancel</button>
      </div>
    </form>
  </>;
}
