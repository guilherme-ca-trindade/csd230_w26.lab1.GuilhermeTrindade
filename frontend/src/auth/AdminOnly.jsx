import useAuth from './useAuth.js';

// Lab 8: the admin check was copied inline into two routes as a ternary with its own
// error paragraph. One component now states the rule once. It hides UI only - Spring
// still refuses the write for anyone without ROLE_ADMIN.
export default function AdminOnly({ children }) {
  const { isAdmin } = useAuth();
  if (isAdmin) return children;

  return <section className="state state--error" role="alert">
    <p className="state__icon" aria-hidden="true">&#128274;</p>
    <h2 className="state__title">Administrator access required</h2>
    <p>Your account can browse and buy, but not change the catalogue.</p>
  </section>;
}
