import { useState } from 'react';
import api from '../../lib/api.js';
import { errorMessage } from '../../lib/format.js';

/**
 * Renamed from MagazineForm.jsx in Lab 8, so all three creation forms are now
 * AddXForm. This one still sits inline above the magazine list rather than on its own
 * route, which is why it keeps an onCreated callback: the list it feeds is on screen.
 */
export default function AddMagazineForm({ onCreated }) {
  const empty = { title: '', price: '', copies: 1, orderQty: 1, currentIssue: '' };
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm(previous => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSaving(true);
    try {
      const response = await api.post('/magazines', {
        title: form.title,
        price: Number(form.price),
        copies: Number(form.copies),
        orderQty: Number(form.orderQty),
        currentIssue: form.currentIssue,
      });
      onCreated(response.data);
      setForm(empty);   // only cleared once the server has accepted it
    } catch (err) { setError(errorMessage(err)); }
    finally { setSaving(false); }
  }

  return <form className="form-card" onSubmit={handleSubmit}>
    <h2 className="form-card__title">Add a magazine</h2>
    <label>Title<input name="title" value={form.title} onChange={handleChange} required /></label>
    <label>Price<input name="price" type="number" min="0" step="0.01" value={form.price} onChange={handleChange} required /></label>
    <label>Copies<input name="copies" type="number" min="0" step="1" value={form.copies} onChange={handleChange} required /></label>
    <label>Order quantity<input name="orderQty" type="number" min="0" step="1" value={form.orderQty} onChange={handleChange} required /></label>
    <label>Current issue<input name="currentIssue" type="datetime-local" step="1" value={form.currentIssue} onChange={handleChange} required /></label>
    {error && <p role="alert">{error}</p>}
    <div className="form-card__actions">
      <button className="btn btn--primary" disabled={saving}>{saving ? 'Saving...' : 'Save magazine'}</button>
    </div>
  </form>;
}
