"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { toast } from "sonner";

export default function Page() {
  const notified = useRef(false);
  useEffect(() => {
    if (notified.current) return;
    notified.current = true;
    toast.info("Checkout was cancelled. No payment was taken.");
  }, []);

  return (
    <section className="container">
      <div className="payment-panel">
        <div className="payment-icon" aria-hidden="true">↩</div>
        <span className="eyebrow">No worries</span>
        <h1>Payment cancelled</h1>
        <p>Your repair is still marked unpaid. You can return to your dashboard and try again whenever you're ready.</p>
        <Link className="button" href="/dashboard">Back to my repairs <span aria-hidden="true">→</span></Link>
      </div>
    </section>
  );
}
