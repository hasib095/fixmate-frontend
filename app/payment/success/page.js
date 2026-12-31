"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api-client";

export default function Page() {
  const [result, setResult] = useState({ loading: true });

  useEffect(() => {
    api(`/api/payments/verify${location.search}`)
      .then(({ data }) => setResult({ data }))
      .catch((error) => setResult({ error: error.message }));
  }, []);

  return (
    <section className="container">
      <div className="payment-panel">
        <div className="payment-icon" aria-hidden="true">{result.loading ? "◷" : result.error ? "!" : "✓"}</div>
        <span className="eyebrow">{result.loading ? "One moment" : result.error ? "Payment check" : "All settled"}</span>
        <h1>{result.loading ? "Confirming your payment" : result.error ? "We couldn't verify that payment" : "Payment complete"}</h1>
        {result.loading ? <p>We're checking the secure checkout result. This usually takes just a moment.</p>
          : result.error ? <p className="error" role="alert">{result.error}</p>
            : <p>Your payment of <strong>${result.data.amount}</strong> for <strong>{result.data.serviceTitle}</strong> is confirmed.<br />Transaction: {result.data.transactionId}</p>}
        <Link className="button" href="/dashboard">{result.error ? "Return to dashboard" : "Back to my repairs"} <span aria-hidden="true">→</span></Link>
      </div>
    </section>
  );
}
