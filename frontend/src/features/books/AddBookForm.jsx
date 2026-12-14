import { useState } from 'react';
import { useNavigate } from 'react-router';
import api from '../../lib/api.js';
import { errorMessage } from '../../lib/format.js';
import { ROUTES } from '../../lib/routes.js';

/**
 * Lab 8: the form posts and then navigates to the catalogue, which remounts and reloads.
 *
 * It used to hand the saved record back up through an onBookAdded callback so App could
 * splice it into a list it was holding on another route. That callback existed only to
 * keep two copies of the same collection in step; letting the list fetch its own data
 * removes the second copy and the callback with it.
 */
export default function AddBookForm() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', author: '', price: '', copies: 10 });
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
      // Axios serializes the object and rejects any non-2xx status, so the catch below
      // covers a failed HTTP response as well as a network failure.
      await api.post('/books', {
        title: form.title,
        author: form.author,
        price: Number(form.price),
        copies: Number(form.copies),
      });
      navigate(ROUTES.books);
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  }

  return <>
    <div className="page-head">
      <div className="page-head__text">
        <p className="eyebrow">Catalogue</p>
        <h1>Add a book</h1>
        <p>New titles appear on the shelf as soon as they are saved.</p>
      </div>
    </div>
    <form className="form-card" onSubmit={handleSubmit}>
      <label>Title<input name="title" value={form.title} onChange={handleChange} required /></label>
      <label>Author<input name="author" value={form.author} onChange={handleChange} required /></label>
      <label>Price<input name="price" type="number" min="0" step="0.01" value={form.price} onChange={handleChange} required /></label>
      <label>Copies<input name="copies" type="number" min="0" step="1" value={form.copies} onChange={handleChange} required /></label>
      {error && <p role="alert">{error}</p>}
      <div className="form-card__actions">
        <button className="btn btn--primary" disabled={saving}>{saving ? 'Saving...' : 'Save book'}</button>
        <button type="button" className="btn btn--ghost" onClick={() => navigate(ROUTES.books)}>Cancel</button>
      </div>
    </form>
  </>;
}
