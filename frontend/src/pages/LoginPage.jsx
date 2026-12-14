import { useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router';
import api from '../lib/api.js';
import useAuth from '../auth/useAuth.js';
import { errorMessage } from '../lib/format.js';
import { ROUTES } from '../lib/routes.js';

/**
 * Renamed from Login.jsx, and given the store's own front door rather than a bare form
 * on a white page. It is the only screen a signed-out visitor sees, so it now says what
 * the shop is and which demo accounts exist - the old page offered two unlabelled
 * fields and no way to know what to type.
 */
export default function LoginPage() {
  const { token, login } = useAuth();
  const navigate = useNavigate();
  const [search] = useSearchParams();
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm(previous => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setPending(true);
    try {
      const response = await api.post('/auth/login', form);
      login(response.data.token);   // storage is synchronized before navigating
      navigate(ROUTES.home, { replace: true });
    } catch (err) { setError(errorMessage(err)); }
    finally { setPending(false); }
  }

  if (token) return <Navigate to={ROUTES.home} replace />;

  return <div className="app-shell">
    <div className="page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <div style={{ textAlign: 'center' }}>
          <span className="brand__mark" aria-hidden="true"
            style={{ margin: '0 auto var(--s-3)' }}>&#9775;</span>
          <h1>Lantern &amp; Leaf</h1>
          <p style={{ color: 'var(--ink-soft)', marginTop: 'var(--s-2)' }}>
            Sign in to browse the shelf and keep a cart.
          </p>
        </div>

        {search.get('reauth') === 'true' &&
          <p role="status">Your session has expired or is invalid. Please sign in again.</p>}

        <label>Username
          <input name="username" autoComplete="username"
            value={form.username} onChange={handleChange} required />
        </label>
        <label>Password
          <input name="password" type="password" autoComplete="current-password"
            value={form.password} onChange={handleChange} required />
        </label>

        {error && <p role="alert">{error}</p>}
        <button className="btn btn--primary btn--block" disabled={pending}>
          {pending ? 'Signing in...' : 'Sign in'}
        </button>

        <p className="auth-card__hint">
          Demonstration accounts: <strong>admin</strong> manages the catalogue,
          <strong> user</strong> browses and buys.
        </p>
      </form>
    </div>
  </div>;
}
