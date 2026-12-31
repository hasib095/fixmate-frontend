import Link from "next/link";

export default function Page() {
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
