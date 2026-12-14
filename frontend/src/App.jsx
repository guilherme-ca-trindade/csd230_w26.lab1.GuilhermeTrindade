import { Routes, Route } from 'react-router';

import AuthProvider from './auth/AuthProvider.jsx';
import ProtectedRoute from './auth/ProtectedRoute.jsx';
import AdminOnly from './auth/AdminOnly.jsx';
import useAuth from './auth/useAuth.js';
import CartProvider from './cart/CartProvider.jsx';

import NavBar from './components/NavBar.jsx';
import SiteFooter from './components/SiteFooter.jsx';
import CartToast from './components/CartToast.jsx';

import HomePage from './pages/HomePage.jsx';
import BooksPage from './pages/BooksPage.jsx';
import MagazinesPage from './pages/MagazinesPage.jsx';
import BoardGamesPage from './pages/BoardGamesPage.jsx';
import CartPage from './pages/CartPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import AddBookForm from './features/books/AddBookForm.jsx';
import AddBoardGameForm from './features/boardgames/AddBoardGameForm.jsx';

import { ROUTES } from './lib/routes.js';
import './styles/tokens.css';
import './styles/base.css';
import './styles/app.css';

/**
 * Lab 8: App is now only the route table.
 *
 * It previously held the books collection, the board games collection, the cart, nine
 * pieces of loading and error state and seven handlers, then passed them down as props -
 * around 150 lines of plumbing. Each page fetches what it needs through useCollection
 * and the cart lives in CartProvider, so what is left here is the shape of the site.
 */
export default function App() {
  return <AuthProvider>
    <Routes>
      <Route path={ROUTES.login} element={<LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route path="*" element={<SignedInStore />} />
      </Route>
    </Routes>
  </AuthProvider>;
}

/**
 * The session boundary. Keying on the token unmounts every draft, collection and
 * pending callback belonging to the previous sign-in, so nothing from one account can
 * survive into the next.
 */
function SignedInStore() {
  const { token } = useAuth();
  return <CartProvider key={token}><StoreLayout /></CartProvider>;
}

function StoreLayout() {
  return <div className="app-shell">
    <NavBar />
    <main className="page">
      <Routes>
        <Route path={ROUTES.home} element={<HomePage />} />
        <Route path={ROUTES.books} element={<BooksPage />} />
        <Route path={ROUTES.newBook} element={<AdminOnly><AddBookForm /></AdminOnly>} />
        <Route path={ROUTES.magazines} element={<MagazinesPage />} />
        <Route path={ROUTES.boardGames} element={<BoardGamesPage />} />
        <Route path={ROUTES.newBoardGame} element={<AdminOnly><AddBoardGameForm /></AdminOnly>} />
        <Route path={ROUTES.cart} element={<CartPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </main>
    <SiteFooter />
    <CartToast />
  </div>;
}
