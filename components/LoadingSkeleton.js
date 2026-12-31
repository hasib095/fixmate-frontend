export default function LoadingSkeleton({ variant = "page" }) {
  const isDashboard = variant === "dashboard";
  const rows = variant === "table" ? 5 : variant === "compact" ? 1 : 3;

  return (
    <section aria-busy="true" aria-label="Loading content" className={`route-skeleton route-skeleton-${variant}`} role="status">
      <span className="visually-hidden">Loading content…</span>
      <div className="route-skeleton-heading"><span /><span /></div>
      {isDashboard && <div className="route-skeleton-stats">{[0, 1, 2].map((item) => <span key={item} />)}</div>}
      <div className="route-skeleton-panels">
        {Array.from({ length: rows }, (_, item) => <article key={item}><span /><span /><span /></article>)}
      </div>
    </section>
  );
}
