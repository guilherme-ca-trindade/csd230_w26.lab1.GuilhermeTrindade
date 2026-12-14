import useAuth from '../auth/useAuth.js';
import useCollection from '../hooks/useCollection.js';
import useCatalogFilter from '../hooks/useCatalogFilter.js';
import CatalogToolbar from '../components/CatalogToolbar.jsx';
import SkeletonGrid from '../components/SkeletonGrid.jsx';
import StateMessage from '../components/StateMessage.jsx';
import AddMagazineForm from '../features/magazines/AddMagazineForm.jsx';
import MagazineCard from '../features/magazines/MagazineCard.jsx';

const SEARCH_FIELDS = ['title'];

/**
 * Renamed from MagazineList.jsx.
 *
 * This page used to be the odd one out: books and board games were fetched in App.jsx
 * while magazines fetched themselves, with their own copy of the loading, error and
 * stale-session logic. All three now use the same useCollection hook, so the only thing
 * left that is special about magazines is that creating one happens inline instead of on
 * its own route - which suits a five-field form.
 */
export default function MagazinesPage() {
  const { isAdmin } = useAuth();
  const { items, loading, error, add, update, remove } = useCollection('/magazines', 'magazine');
  const { query, setQuery, sort, setSort, visible } = useCatalogFilter(items, SEARCH_FIELDS);

  return <>
    <div className="page-head">
      <div className="page-head__text">
        <p className="eyebrow">Catalogue</p>
        <h1>Magazines</h1>
        <p>Current issues and the quantity we order in.</p>
      </div>
    </div>

    {isAdmin && <AddMagazineForm onCreated={add} />}

    {loading && <SkeletonGrid count={3} />}

    {!loading && error && <StateMessage icon={'\u26A0'} title="Could not load the magazines" tone="error">
      <p>{error}</p>
    </StateMessage>}

    {!loading && !error && items.length === 0 && <StateMessage icon={'\u{1F4F0}'} title="No magazines yet">
      <p>Nothing is on this shelf at the moment.</p>
    </StateMessage>}

    {!loading && !error && items.length > 0 && <>
      <CatalogToolbar
        query={query} onQueryChange={setQuery}
        sort={sort} onSortChange={setSort}
        shown={visible.length} total={items.length} noun="magazines"
      />
      {visible.length === 0
        ? <StateMessage icon={'\u{1F50D}'} title="No matches"
            actions={<button className="btn btn--ghost" onClick={() => setQuery('')}>Clear search</button>}>
            <p>Nothing here matches &ldquo;{query}&rdquo;.</p>
          </StateMessage>
        : <div className="card-grid">
            {visible.map(magazine => <MagazineCard key={magazine.id}
              magazine={magazine} onUpdate={update} onDelete={remove} />)}
          </div>}
    </>}
  </>;
}
