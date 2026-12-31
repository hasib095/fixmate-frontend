import Link from "next/link";
import FeaturedServices from "@/components/FeaturedServices";

const categories = [
  ["Smartphone", "▣"],
  ["Laptop & PC", "⌘"],
  ["AC", "❄"],
  ["Refrigerator", "▤"],
  ["TV", "▭"],
  ["Washing Machine", "◌"],
  ["Electrical", "ϟ"],
];

const steps = [
  ["01", "Find your fix", "Browse trusted local pros by device, service and area."],
  ["02", "Tell us what's wrong", "Share a few details and choose a date that works for you."],
  ["03", "Get it repaired", "Your technician keeps you updated as the job moves along."],
  ["04", "Pay when it's done", "Review the completed work, then pay securely online."],
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="eyebrow">Good repairs. Good people.</span>
            <h1>Broken device? <span>We've got a fix.</span></h1>
            <p>Find a trusted local technician for your phone, laptop or home appliance. Book with confidence and only pay when the work is done.</p>
            <div className="hero-actions">
              <Link className="button" href="/services">Find a technician <span aria-hidden="true">→</span></Link>
              <Link className="button button-secondary" href="/about">How FixMate works</Link>
            </div>
            <div className="hero-proof">
              <div className="proof-avatars" aria-hidden="true"><span>R</span><span>N</span><span>A</span></div>
              <span>Local expertise, with your peace of mind built in.</span>
            </div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="art-blob" />
            <div className="floating-note note-top"><span>✓</span>Book with confidence</div>
            <div className="device-card">
              <div className="device-top"><span>YOUR REPAIR, TRACKED</span><b>● LIVE</b></div>
              <div className="device-illustration">
                <div className="laptop">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 5h16v11H4zM2 19h20l-2-3H4l-2 3Z" /><path d="m9 11 2 2 4-4" />
                  </svg>
                </div>
              </div>
              <div className="device-caption"><div><strong>Laptop repair</strong><span>Technician assigned</span></div><span className="mini-status">In progress</span></div>
            </div>
            <div className="floating-note note-bottom"><span>✦</span>Pay after your repair</div>
          </div>
        </div>
      </section>

      <div className="container" style={{ marginTop: "-24px", position: "relative", zIndex: 2 }}>
        <div className="trust-strip">
          <div className="trust-item"><span className="trust-icon">✓</span><div><strong>Technicians you can trust</strong><span>Services reviewed before they go live</span></div></div>
          <div className="trust-item"><span className="trust-icon">↗</span><div><strong>Know what's happening</strong><span>Follow every step of your repair</span></div></div>
          <div className="trust-item"><span className="trust-icon">৳</span><div><strong>Pay after the repair</strong><span>Payment only when the job is done</span></div></div>
        </div>
      </div>

      <section className="section">
        <div className="container">
          <div className="section-heading">
            <div><span className="eyebrow">Small fix, big relief</span><h2>What needs a little care?</h2><p>Choose a category to find a repair specialist near you.</p></div>
            <Link className="text-link" href="/services">See every service <span aria-hidden="true">→</span></Link>
          </div>
          <div className="category-grid">
            {categories.map(([name, icon]) => (
              <Link className="category-card" href={`/services?category=${encodeURIComponent(name)}`} key={name}>
                <span className="category-icon" aria-hidden="true">{icon}</span><strong>{name}</strong>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 16 }}>
        <div className="container">
          <div className="section-heading">
            <div><span className="eyebrow">Local pros, ready to help</span><h2>Popular repair services</h2><p>Explore recently listed services from technicians in your area.</p></div>
            <Link className="text-link" href="/services">Browse services <span aria-hidden="true">→</span></Link>
          </div>
          <FeaturedServices />
        </div>
      </section>

      <section className="section" style={{ background: "#f2f6ef" }}>
        <div className="container">
          <div className="section-heading">
            <div><span className="eyebrow">Simple from start to finish</span><h2>A better way to get things working</h2></div>
          </div>
          <div className="steps-grid">
            {steps.map(([number, title, description], index) => (
              <article className="step-card" key={number}>
                <span className="step-num">{number}</span><h3>{title}</h3><p>{description}</p>
                {index < steps.length - 1 && <span className="step-arrow" aria-hidden="true">→</span>}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container why-grid">
          <div className="why-panel">
            <span className="eyebrow" style={{ color: "#d7ed9f" }}>A little more peace of mind</span>
            <h2>Repairs that put you first.</h2>
            <p>From the first request to the final payment, FixMate keeps the process clear and in your hands.</p>
          </div>
          <div className="why-list">
            <div className="why-point"><span className="why-check">✓</span><div><strong>Know who is coming</strong><p>Explore technician profiles and service details before you book.</p></div></div>
            <div className="why-point"><span className="why-check">✓</span><div><strong>Stay in the loop</strong><p>Track progress as your repair moves from request to completion.</p></div></div>
            <div className="why-point"><span className="why-check">✓</span><div><strong>No paying ahead</strong><p>Your online payment is available only after the technician completes the job.</p></div></div>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="cta-band">
            <div><h2>Ready to get back to what matters?</h2><p>Find the right repair service in just a few clicks.</p></div>
            <Link className="button" href="/services">Explore repair services <span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </section>
    </>
  );
}
