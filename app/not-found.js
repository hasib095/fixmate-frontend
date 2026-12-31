import Link from "next/link";

export default function NotFound() {
  return (
    <section className="container not-found">
      <div className="not-found-art" aria-hidden="true">
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3">
          <path d="M37 9a17 17 0 0 0-19 22L8 41l15 15 10-10a17 17 0 0 0 22-19L43 39 29 25 37 9Z" />
          <path d="m13 46 5 5" />
        </svg>
      </div>
      <span className="eyebrow">404 · wrong turn</span>
      <h1 style={{ margin: "12px 0" }}>This page needs a little fixing.</h1>
      <p style={{ marginBottom: 22, color: "var(--muted)" }}>We couldn't find the page you were looking for. Let's get you back to the right place.</p>
      <Link className="button" href="/">Back to FixMate</Link>
    </section>
  );
}
