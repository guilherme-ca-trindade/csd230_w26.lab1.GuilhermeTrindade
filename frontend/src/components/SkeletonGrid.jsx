// Lab 8: placeholder cards while the first request is in flight. The page keeps its
// shape instead of replacing one line of text with a full grid once the data lands.
export default function SkeletonGrid({ count = 6 }) {
  return <div className="card-grid" aria-hidden="true">
    {Array.from({ length: count }, (unused, index) => <div className="skeleton-card" key={index}>
      <div className="skeleton-line skeleton-line--title" />
      <div className="skeleton-line skeleton-line--short" />
      <div className="skeleton-line" />
      <div className="skeleton-line skeleton-line--short" />
    </div>)}
  </div>;
}
