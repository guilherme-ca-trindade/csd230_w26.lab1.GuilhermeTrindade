import { useMemo, useState } from 'react';

const SORTS = {
  title: (a, b) => String(a.title ?? '').localeCompare(String(b.title ?? '')),
  'price-asc': (a, b) => Number(a.price ?? 0) - Number(b.price ?? 0),
  'price-desc': (a, b) => Number(b.price ?? 0) - Number(a.price ?? 0),
  stock: (a, b) => Number(b.copies ?? 0) - Number(a.copies ?? 0),
};

export const SORT_OPTIONS = [
  { value: 'title', label: 'Title A\u2013Z' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'stock', label: 'Most in stock' },
];

/**
 * Lab 8: search and sort for a catalogue page. Every real store has both, and with
 * eleven board games on one page the list had become hard to read.
 *
 * Filtering happens in the browser on the already-loaded collection, so typing costs
 * no extra requests - deliberate for a catalogue this size.
 *
 * @param items  the loaded collection
 * @param fields which record fields the search box looks at
 */
export default function useCatalogFilter(items, fields) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('title');

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const matched = needle
      ? items.filter(item => fields.some(field =>
          String(item[field] ?? '').toLowerCase().includes(needle)))
      : items;
    // toSorted would mutate nothing either, but slice keeps this working on the
    // browsers the course targets.
    return matched.slice().sort(SORTS[sort]);
  }, [items, fields, query, sort]);

  return { query, setQuery, sort, setSort, visible };
}
