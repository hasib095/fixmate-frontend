"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function ErrorPage({ error, retry }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="container error-page">
      <div className="not-found-art" aria-hidden="true">!</div>
      <span className="eyebrow">Something needs attention</span>
      <h1>We hit a snag.</h1>
      <p>Something went wrong while loading this page. Please try again.</p>
      <div className="error-page-actions">
        <button className="button" onClick={retry} type="button">Try again</button>
        <Link className="button button-secondary" href="/">Back to home</Link>
      </div>
    </section>
  );
}
