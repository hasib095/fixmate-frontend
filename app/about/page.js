import Link from "next/link";

const steps = [
  ["01", "Find a service", "Search repairs by category, service type or area. Compare what local technicians offer before you choose."],
  ["02", "Send a request", "Tell the technician what needs attention and choose a preferred date. Your request is easy to follow."],
  ["03", "Follow the repair", "The technician updates your job as it moves from requested to accepted, in progress and completed."],
  ["04", "Pay after the work", "Once your repair is complete, pay online through secure checkout. No paying upfront."],
];

export default function AboutPage() {
  return (
    <>
      <section className="about-hero">
        <div className="container">
          <span className="eyebrow">Repairs, made more human</span>
          <h1>Less wondering.<br />More working.</h1>
          <p>FixMate brings customers and local repair technicians together, with a clear process from the first request to the finished fix.</p>
          <Link className="button" href="/services" style={{ marginTop: 23 }}>Explore services <span aria-hidden="true">→</span></Link>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <div className="section-heading">
            <div><span className="eyebrow">Clear at every step</span><h2>How FixMate works</h2><p>Four simple steps to help your device or appliance get back to doing its thing.</p></div>
          </div>
          <div className="steps-grid">
            {steps.map(([number, title, description]) => <article className="step-card" key={number}><span className="step-num">{number}</span><h3>{title}</h3><p>{description}</p></article>)}
          </div>
        </div>
      </section>
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container why-grid">
          <div className="why-panel"><span className="eyebrow" style={{ color: "#d7ed9f" }}>Built around trust</span><h2>Know where things stand.</h2><p>Repairs are easier when the process is transparent and your next step is always clear.</p></div>
          <div className="why-list">
            <div className="why-point"><span className="why-check">✓</span><div><strong>Services reviewed before listing</strong><p>Admin approval helps keep the marketplace useful and trustworthy.</p></div></div>
            <div className="why-point"><span className="why-check">✓</span><div><strong>A visible repair journey</strong><p>Requests move through clear statuses, so customers and technicians stay aligned.</p></div></div>
            <div className="why-point"><span className="why-check">✓</span><div><strong>Payment after completion</strong><p>Checkout becomes available when the repair is marked complete.</p></div></div>
          </div>
        </div>
      </section>
    </>
  );
}
