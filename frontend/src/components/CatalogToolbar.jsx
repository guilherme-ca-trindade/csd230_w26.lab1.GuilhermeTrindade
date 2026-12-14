import { SORT_OPTIONS } from '../hooks/useCatalogFilter.js';

// Lab 8: the search and sort strip that sits above every catalogue grid.
export default function CatalogToolbar({ query, onQueryChange, sort, onSortChange, shown, total, noun }) {
  return <div className="toolbar">
    <div className="toolbar__search">
      <span aria-hidden="true">&#128269;</span>
      <input
        type="search"
        value={query}
        placeholder={`Search ${noun}...`}
        aria-label={`Search ${noun}`}
        onChange={event => onQueryChange(event.target.value)}
      />
    </div>
    <label className="toolbar__sort">
      Sort
      <select value={sort} onChange={event => onSortChange(event.target.value)}>
        {SORT_OPTIONS.map(option =>
          <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </label>
    <p className="toolbar__count" role="status">
      {shown === total ? `${total} ${noun}` : `${shown} of ${total} ${noun}`}
    </p>
  </div>;
}
