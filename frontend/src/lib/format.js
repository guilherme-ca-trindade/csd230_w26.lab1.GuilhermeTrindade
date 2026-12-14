// frontend/src/lib/format.js
// Lab 8: the same three conversions were written inline in every card, each slightly
// differently. One module now owns them, so a price looks identical everywhere.

/** Money, always two decimals, never NaN on a missing value. */
export function money(value) {
  return `$${Number(value ?? 0).toFixed(2)}`;
}

/** Axios puts the server's message under response.data; fall back to the transport error. */
export function errorMessage(error) {
  return error?.response?.data?.message || error?.message || 'Something went wrong.';
}

/**
 * A yyyy-MM-dd or ISO timestamp as a short readable date. Returns '' for a blank value.
 *
 * The date-only branch matters. A LocalDate arrives as "2010-01-01", which new Date()
 * reads as midnight UTC and toLocaleDateString then renders in the local zone - so west
 * of Greenwich every release date showed up one day early (7 Wonders as Dec 31, 2009).
 * Splitting the parts and building a local date keeps the day the server sent.
 */
const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;

export function shortDate(value) {
  if (!value) return '';
  const text = String(value);
  const parts = DATE_ONLY.exec(text);
  const parsed = parts
    ? new Date(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3]))
    : new Date(text);
  return Number.isNaN(parsed.getTime())
    ? text
    : parsed.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

/** Turns a copies count into the label and tone the stock badge renders. */
export function stockLevel(copies) {
  const count = Number(copies ?? 0);
  if (count <= 0) return { label: 'Out of stock', tone: 'out' };
  if (count <= 4) return { label: `Only ${count} left`, tone: 'low' };
  return { label: `${count} in stock`, tone: 'stock' };
}
