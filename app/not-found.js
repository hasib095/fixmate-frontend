import Link from "next/link";

export default function NotFound() {
  return (
    <section className="container not-found">
      <div className="not-found-art" aria-hidden="true">⚒</div>
      <span className="eyebrow">404 · wrong turn</span>
      <h1 style={{ margin: "12px 0" }}>This page needs a little fixing.</h1>
      <p style={{ marginBottom: 22, color: "var(--muted)" }}>We couldn't find the page you were looking for. Let's get you back to the right place.</p>
      <Link className="button" href="/">Back to FixMate</Link>
    </section>
  );
}
