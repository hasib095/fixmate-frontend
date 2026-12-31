"use client";

import { useEffect } from "react";
import "./globals.css";

export default function GlobalError({ error, retry }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body>
        <main className="error-page">
          <div className="not-found-art" aria-hidden="true">!</div>
          <span className="eyebrow">Something needs attention</span>
          <h1>FixMate is having trouble.</h1>
          <p>We couldn't load this page. Try again, or return to FixMate home.</p>
          <div className="error-page-actions">
            <button className="button" onClick={retry} type="button">Try again</button>
            <a className="button button-secondary" href="/">Back to home</a>
          </div>
        </main>
      </body>
    </html>
  );
}
