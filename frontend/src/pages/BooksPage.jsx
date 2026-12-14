import { Link } from 'react-router';
import useAuth from '../auth/useAuth.js';
import useCollection from '../hooks/useCollection.js';
import useCatalogFilter from '../hooks/useCatalogFilter.js';
import CatalogToolbar from '../components/CatalogToolbar.jsx';
import SkeletonGrid from '../components/SkeletonGrid.jsx';
import StateMessage from '../components/StateMessage.jsx';
import BookCard from '../features/books/BookCard.jsx';
import { ROUTES } from '../lib/routes.js';

// Declared once at module level: a fresh array literal on every render would make the
// filter's useMemo recompute every time.
const SEARCH_FIELDS = ['title', 'author'];

/**
 * Renamed from BookList.jsx. It is a route, not a list component, and it now owns its
 * own data through useCollection instead of receiving eight props from App.
 */
export default function BooksPage() {
  const { isAdmin } = useAuth();
  const { items, loading, error, update, remove } = useCollection('/books', 'book');
  const { query, setQuery, sort, setSort, visible } = useCatalogFilter(items, SEARCH_FIELDS);

  return <>
    <div className="page-head">
      <div className="page-head__text">
        <p className="eyebrow">Catalogue</p>
        <h1>Books</h1>
        <p>Fiction and course reading currently on the shelf.</p>
      </div>
      {isAdmin && <Link className="btn btn--primary" to={ROUTES.newBook}>Add a book</Link>}
    </div>

    {loading && <SkeletonGrid />}

    {!loading && error && <StateMessage icon={'\u26A0'} title="Could not load the books" tone="error">
      <p>{error}</p>
    </StateMessage>}

    {!loading && !error && items.length === 0 && <StateMessage icon={'\u{1F4DA}'} title="No books yet">
      <p>Nothing is on this shelf at the moment.</p>
    </StateMessage>}

    {!loading && !error && items.length > 0 && <>
      <CatalogToolbar
        query={query} onQueryChange={setQuery}
        sort={sort} onSortChange={setSort}
        shown={visible.length} total={items.length} noun="books"
      />
      {visible.length === 0
        ? <StateMessage icon={'\u{1F50D}'} title="No matches"
            actions={<button className="btn btn--ghost" onClick={() => setQuery('')}>Clear search</button>}>
            <p>Nothing here matches &ldquo;{query}&rdquo;.</p>
          </StateMessage>
        : <div className="card-grid">
            {visible.map(book => <BookCard key={book.id} book={book} onUpdate={update} onDelete={remove} />)}
          </div>}
    </>}
  </>;
}
