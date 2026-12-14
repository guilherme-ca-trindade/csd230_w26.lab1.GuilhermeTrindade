// frontend/src/lib/routes.js
// Lab 8: every React path in one object.
//
// The old paths grew one lab at a time and stopped agreeing with each other: books lived
// at /inventory while magazines lived at /magazines, and the "add a book" page was a bare
// /add next to /boardgames/add. The catalogue now sits under /shop with one naming rule,
// browse at /shop/<things> and create at /shop/<things>/new.
//
// Keeping the strings here is what makes that rename safe: NavBar, the sign-in redirect,
// the route table and the server's RenderSpaConfig.DOCUMENT_PATHS all have to agree, and
// a path typed in four places is a path that will disagree in one of them.
export const ROUTES = {
  home: '/',
  books: '/shop/books',
  newBook: '/shop/books/new',
  magazines: '/shop/magazines',
  boardGames: '/shop/boardgames',
  newBoardGame: '/shop/boardgames/new',
  cart: '/cart',
  login: '/login',
};
