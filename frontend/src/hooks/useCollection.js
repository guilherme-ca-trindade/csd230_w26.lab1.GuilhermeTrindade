import { useCallback, useEffect, useState } from 'react';
import api from '../lib/api.js';
import useAuth from '../auth/useAuth.js';
import { errorMessage } from '../lib/format.js';

/**
 * Lab 8: one hook for "a list of products that the signed-in user can read, and an
 * administrator can edit or delete".
 *
 * Before this, the same thirty lines existed three times - books and board games in
 * App.jsx, magazines inside MagazineList - and the stale-session comparison
 * `localStorage.getItem('token') === token` was written out twelve separate times.
 * A bug fixed in one copy stayed broken in the other two. Now the guard is stated once.
 *
 * @param path  the REST collection, e.g. '/boardgames'
 * @param label singular noun used in the delete confirmation
 */
export default function useCollection(path, label) {
  const { token } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // A response belonging to a session that has already been replaced must never land in
  // the new session's state, so every setter is gated on this.
  const isCurrent = useCallback(
    () => globalThis.localStorage?.getItem('token') === token,
    [token]
  );

  // No setLoading(true) here: this hook is mounted fresh for each catalogue route, and a
  // token change remounts the whole signed-in tree through the key in App.jsx, so the
  // initial state above is already the right starting point.
  useEffect(() => {
    let active = true;
    api.get(path)
      .then(response => { if (active && isCurrent()) setItems(response.data); })
      .catch(err => { if (active && isCurrent()) setError(errorMessage(err)); })
      .finally(() => { if (active && isCurrent()) setLoading(false); });
    return () => { active = false; };
  }, [path, isCurrent]);

  // Used by a create form that sits on the same route as the list it feeds, so the new
  // record shows without a second round trip.
  const add = useCallback((saved) => {
    if (isCurrent()) setItems(previous => [...previous, saved]);
  }, [isCurrent]);

  // Thrown, not swallowed: the editing card needs the rejection to keep the draft open.
  const update = useCallback(async (id, data) => {
    const response = await api.put(`${path}/${id}`, data);
    if (!isCurrent()) return;
    setItems(previous => previous.map(item => (item.id === id ? response.data : item)));
  }, [path, isCurrent]);

  const remove = useCallback(async (id) => {
    if (!globalThis.confirm?.(`Delete this ${label}?`)) return;
    setError('');
    try {
      await api.delete(`${path}/${id}`);
      if (isCurrent()) setItems(previous => previous.filter(item => item.id !== id));
    } catch (err) {
      if (isCurrent()) setError(errorMessage(err));
    }
  }, [path, label, isCurrent]);

  return { items, loading, error, add, update, remove };
}
