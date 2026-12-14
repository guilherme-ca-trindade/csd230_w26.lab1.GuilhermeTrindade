import { NavLink, Link, useNavigate } from 'react-router';
import useAuth from '../auth/useAuth.js';
import useCart from '../cart/useCart.js';
import { ROUTES } from '../lib/routes.js';

/**
 * Lab 8: the header.
 *
 * Three changes beyond the styling. It uses NavLink instead of Link, so the current
 * section is marked rather than every link looking identical; it shows which role is
 * signed in, because what the page offers changes with it and the old bar gave no clue;
 * and the cart count comes from the cart provider instead of being passed down from App.
 */
export default function NavBar() {
  const { logout, isAdmin } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();

  // Hiding a link tidies the interface; the server still refuses the write either way.
  const links = [
    { to: ROUTES.books, label: 'Books' },
    { to: ROUTES.magazines, label: 'Magazines' },
    { to: ROUTES.boardGames, label: 'Board Games' },
    ...(isAdmin ? [
      { to: ROUTES.newBook, label: 'Add Book' },
      { to: ROUTES.newBoardGame, label: 'Add Game' },
    ] : []),
  ];

  return <header className="site-header">
    <div className="site-header__inner">
      <Link to={ROUTES.home} className="brand">
        <span className="brand__mark" aria-hidden="true">&#9775;</span>
        Lantern &amp; Leaf
      </Link>

      <nav className="nav" aria-label="Store sections">
        {links.map(link => <NavLink
          key={link.to}
          to={link.to}
          className={({ isActive }) => (isActive ? 'nav-link is-active' : 'nav-link')}
        >{link.label}</NavLink>)}

        <NavLink
          to={ROUTES.cart}
          className={({ isActive }) => (isActive ? 'nav-link is-active nav-cart' : 'nav-link nav-cart')}
        >
          Cart
          <span className={count ? 'nav-cart__count' : 'nav-cart__count is-empty'}>{count}</span>
        </NavLink>

        <span className="role-chip">{isAdmin ? 'Admin' : 'Member'}</span>

        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={() => { logout(); navigate(ROUTES.login, { replace: true }); }}
        >Sign out</button>
      </nav>
    </div>
  </header>;
}
