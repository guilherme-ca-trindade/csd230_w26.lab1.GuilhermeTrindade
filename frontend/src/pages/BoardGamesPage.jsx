import { Link } from 'react-router';
import useAuth from '../auth/useAuth.js';
import useCollection from '../hooks/useCollection.js';
import useCatalogFilter from '../hooks/useCatalogFilter.js';
import CatalogToolbar from '../components/CatalogToolbar.jsx';
import SkeletonGrid from '../components/SkeletonGrid.jsx';
import StateMessage from '../components/StateMessage.jsx';
import BoardGameCard from '../features/boardgames/BoardGameCard.jsx';
import { ROUTES } from '../lib/routes.js';

// Designer is searchable here, which is how people actually look for games.
const SEARCH_FIELDS = ['title', 'designer'];

export default function BoardGamesPage() {
  const { isAdmin } = useAuth();
  const { items, loading, error, update, remove } = useCollection('/boardgames', 'board game');
  const { query, setQuery, sort, setSort, visible } = useCatalogFilter(items, SEARCH_FIELDS);

  return <>
    <div className="page-head">
      <div className="page-head__text">
        <p className="eyebrow">Catalogue</p>
        <h1>Board games</h1>
        <p>Search by title or designer, then sort by price or what is best stocked.</p>
      </div>
      {isAdmin && <Link className="btn btn--primary" to={ROUTES.newBoardGame}>Add a game</Link>}
    </div>

    {loading && <SkeletonGrid />}

    {!loading && error && <StateMessage icon={'\u26A0'} title="Could not load the games" tone="error">
      <p>{error}</p>
    </StateMessage>}

    {!loading && !error && items.length === 0 && <StateMessage icon={'\u{1F3B2}'} title="No board games yet">
      <p>The shelf is empty at the moment.</p>
    </StateMessage>}

    {!loading && !error && items.length > 0 && <>
      <CatalogToolbar
        query={query} onQueryChange={setQuery}
        sort={sort} onSortChange={setSort}
        shown={visible.length} total={items.length} noun="games"
      />
      {visible.length === 0
        ? <StateMessage icon={'\u{1F50D}'} title="No matches"
            actions={<button className="btn btn--ghost" onClick={() => setQuery('')}>Clear search</button>}>
            <p>Nothing here matches &ldquo;{query}&rdquo;.</p>
          </StateMessage>
        : <div className="card-grid">
            {visible.map(boardGame => <BoardGameCard key={boardGame.id}
              boardGame={boardGame} onUpdate={update} onDelete={remove} />)}
          </div>}
    </>}
  </>;
}
