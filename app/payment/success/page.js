"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { api, downloadInvoice } from "@/lib/api-client";
import { toast } from "sonner";

export default function Page() {
  const [result, setResult] = useState({ loading: true });
  const [invoiceBusy, setInvoiceBusy] = useState(false);
  const [invoiceError, setInvoiceError] = useState("");
  const paymentToastSent = useRef(false);

  useEffect(() => {
    api(`/api/payments/verify${location.search}`)
      .then(({ data }) => {
        setResult({ data });
        if (!paymentToastSent.current) {
          paymentToastSent.current = true;
          toast.success("Payment verified.");
        }
      })
      .catch((error) => setResult({ error: error.message }));
  }, []);

  async function downloadPaidInvoice() {
    setInvoiceBusy(true);
    setInvoiceError("");
    try {
      await downloadInvoice(result.data.bookingId);
    } catch (error) {
      setInvoiceError(error.message || "We couldn't download your invoice.");
    } finally {
      setInvoiceBusy(false);
    }
  }

  return (
    <section className="container">
      <div className="payment-panel">
        <div className="payment-icon" aria-hidden="true">{result.loading ? "◷" : result.error ? "!" : "✓"}</div>
        <span className="eyebrow">{result.loading ? "One moment" : result.error ? "Payment check" : "All settled"}</span>
        <h1>{result.loading ? "Confirming your payment" : result.error ? "We couldn't verify that payment" : "Payment complete"}</h1>
        {result.loading ? <p>We're checking the secure checkout result. This usually takes just a moment.</p>
          : result.error ? <p className="error" role="alert">{result.error}</p>
            : <p>Your payment of <strong>${result.data.amount}</strong> for <strong>{result.data.serviceTitle}</strong> is confirmed.<br />Transaction: {result.data.transactionId}</p>}
        {!result.loading && !result.error && result.data?.bookingId && (
          <button className="button button-secondary" disabled={invoiceBusy} onClick={downloadPaidInvoice} type="button">
            {invoiceBusy ? "Preparing invoice…" : "Download invoice"}
          </button>
        )}
        {invoiceError && <p className="error" role="alert">{invoiceError}</p>}
        <Link className="button" href="/dashboard">{result.error ? "Return to dashboard" : "Back to my repairs"} <span aria-hidden="true">→</span></Link>
      </div>
    </section>
  );
}
