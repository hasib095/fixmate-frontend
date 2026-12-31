export function PageHeader({ eyebrow, title, description, children }) {
  return (
    <header className="dashboard-page-head">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {children && <div className="dashboard-page-actions">{children}</div>}
    </header>
  );
}

export function StatsCards({ items }) {
  return (
    <div className="stats-grid">
      {items.map(({ label, value, icon }) => (
        <article className="stat-card" key={label}>
          <span aria-hidden="true" className="stat-icon">{icon}</span>
          <div><span>{label}</span><strong>{value}</strong></div>
        </article>
      ))}
    </div>
  );
}

const statusLabels = {
  "in-progress": "In Progress",
  paid: "Paid",
  unpaid: "Unpaid",
};

export function StatusBadge({ status }) {
  const value = String(status || "unknown").toLowerCase();
  const className = value.replace(/\s+/g, "-");
  const label = statusLabels[value] || value.charAt(0).toUpperCase() + value.slice(1);
  return <span className={`badge status-${className}`}>{label}</span>;
}

export function DataTable({ columns, rows, emptyTitle = "Nothing here yet", emptyMessage = "Nothing to show yet.", emptyAction }) {
  if (!rows.length) return (
    <div className="empty-state">
      <div aria-hidden="true" className="empty-state-icon">⌕</div>
      <h2>{emptyTitle}</h2>
      <p>{emptyMessage}</p>
      {emptyAction && <div className="empty-state-action">{emptyAction}</div>}
    </div>
  );
  return (
    <div className="dashboard-table-wrap">
      <table className="dashboard-table">
        <thead><tr>{columns.map(({ key, label }) => <th key={key} scope="col">{label}</th>)}</tr></thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={String(row._id || row.bookingId || row.transactionId || index)}>
              {columns.map(({ key, label, render }) => (
                <td data-label={label} key={key}>{render ? render(row) : row[key] ?? "—"}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Notice({ children, error = false }) {
  if (!children) return null;
  return <p className={error ? "form-message error" : "form-message"} role={error ? "alert" : "status"}>{children}</p>;
}

export function ConfirmDialog({ title, message, confirmLabel = "Confirm", busy = false, onConfirm, onCancel, children }) {
  return (
    <div className="modal-backdrop" onClick={(event) => {
      if (event.target === event.currentTarget && !busy) onCancel();
    }} role="presentation">
      <section aria-labelledby="dashboard-confirm-title" aria-modal="true" className="confirm-modal" role="dialog">
        <span className="eyebrow">Please confirm</span>
        <h2 id="dashboard-confirm-title">{title}</h2>
        <p>{message}</p>
        {children}
        <div className="booking-actions">
          <button className="button button-secondary" disabled={busy} onClick={onCancel} type="button">Go back</button>
          <button className="button" disabled={busy} onClick={onConfirm} type="button">{busy ? "Working…" : confirmLabel}</button>
        </div>
      </section>
    </div>
  );
}

export function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export function formatMoney(value, currency = "USD") {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "—";
  return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(amount);
}
