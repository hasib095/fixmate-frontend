import Link from "next/link";
import FeaturedServices from "@/components/FeaturedServices";

const categories = [
  ["Smartphone", "স্মার্টফোন", "▣"],
  ["Laptop & PC", "ল্যাপটপ ও কম্পিউটার", "⌘"],
  ["AC", "এসি", "❄"],
  ["Refrigerator", "ফ্রিজ", "▤"],
  ["TV", "টেলিভিশন", "▭"],
  ["Washing Machine", "ওয়াশিং মেশিন", "◌"],
  ["Electrical", "ইলেকট্রিক কাজ", "ϟ"],
];

const steps = [
  ["01", "Find your fix", "কাছের উপযুক্ত মেরামত সেবা খুঁজুন", "Browse trusted local pros by device, service and area."],
  ["02", "Tell us what's wrong", "সমস্যার কথা জানান, সুবিধামতো দিন বেছে নিন", "Share a few details and choose a date that works for you."],
  ["03", "Get it repaired", "কাজের অগ্রগতি জেনে নিশ্চিন্ত থাকুন", "Your technician keeps you updated as the job moves along."],
  ["04", "Pay when it's done", "কাজ শেষ হলে নিরাপদে পেমেন্ট করুন", "Review the completed work, then pay securely online."],
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="eyebrow">Trusted repair, made simpler</span>
            <h1>Get things working.<br /><span>Feel at home again.</span></h1>
            <p className="hero-bangla" lang="bn">বিশ্বস্ত মেরামত, সহজেই আপনার হাতের কাছে।</p>
            <p>Find a trusted local technician for your phone, laptop or home appliance. Book with confidence and only pay when the work is done.</p>
            <form action="/services" className="hero-search">
              <span aria-hidden="true">⌕</span>
              <input aria-label="Search repair services" name="search" placeholder="যেমন: laptop repair, AC, TV" />
              <button className="button" type="submit">Search services <span aria-hidden="true">→</span></button>
            </form>
            <div className="hero-actions">
              <Link className="button button-secondary" href="/about">How FixMate works <span aria-hidden="true">→</span></Link>
            </div>
            <div className="hero-proof">
              <div className="proof-avatars" aria-hidden="true"><span>R</span><span>N</span><span>A</span></div>
              <span>Skilled local pros, clear updates, no upfront payment.</span>
            </div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="art-blob" />
            <div className="floating-note note-top"><span>✓</span><div><strong>Book with confidence</strong><small lang="bn">যাচাই করা সেবা</small></div></div>
            <div className="device-card">
              <div className="device-top"><span>YOUR REPAIR, TRACKED</span><b>● LIVE</b></div>
              <div className="device-illustration">
                <div className="laptop">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 5h16v11H4zM2 19h20l-2-3H4l-2 3Z" /><path d="m9 11 2 2 4-4" />
                  </svg>
                </div>
              </div>
              <div className="device-caption"><div><strong>Laptop repair</strong><span>টেকনিশিয়ান পথে · Technician assigned</span></div><span className="mini-status">In progress</span></div>
            </div>
            <div className="floating-note note-bottom"><span>✦</span><div><strong>Pay after your repair</strong><small lang="bn">কাজ শেষে পেমেন্ট</small></div></div>
          </div>
        </div>
      </section>

      <div className="container" style={{ marginTop: "-24px", position: "relative", zIndex: 2 }}>
        <div className="trust-strip">
          <div className="trust-item"><span className="trust-icon">✓</span><div><strong>Trusted technicians</strong><span lang="bn">সেবা প্রকাশের আগে যাচাই করা হয়</span></div></div>
          <div className="trust-item"><span className="trust-icon">↗</span><div><strong>Stay in the know</strong><span lang="bn">মেরামতের প্রতিটি ধাপ দেখুন</span></div></div>
          <div className="trust-item"><span className="trust-icon">৳</span><div><strong>Pay after the repair</strong><span lang="bn">কাজ শেষ হলেই পেমেন্ট</span></div></div>
        </div>
      </div>

      <section className="section">
        <div className="container">
          <div className="section-heading">
            <div><span className="eyebrow">Small fix, big relief</span><h2>What needs a little care?</h2><p lang="bn">কোন জিনিসটি মেরামত করা দরকার?</p><p>Choose a category to find a repair specialist near you.</p></div>
            <Link className="text-link" href="/services">See every service <span aria-hidden="true">→</span></Link>
          </div>
          <div className="category-grid">
            {categories.map(([name, bangla, icon]) => (
              <Link className="category-card" href={`/services?category=${encodeURIComponent(name)}`} key={name}>
                <span className="category-icon" aria-hidden="true">{icon}</span><strong>{name}</strong><span className="category-bangla" lang="bn">{bangla}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 16 }}>
        <div className="container">
          <div className="section-heading">
            <div><span className="eyebrow">Local pros, ready to help</span><h2>Popular repair services</h2><p lang="bn">আপনার এলাকার মেরামত সেবাগুলো ঘুরে দেখুন।</p><p>Explore recently listed services from technicians in your area.</p></div>
            <Link className="text-link" href="/services">Browse services <span aria-hidden="true">→</span></Link>
          </div>
          <FeaturedServices />
        </div>
      </section>

      <section className="section" style={{ background: "var(--soft)" }}>
        <div className="container">
          <div className="section-heading">
            <div><span className="eyebrow">Simple from start to finish</span><h2>A better way to get things working</h2><p lang="bn">শুরু থেকে শেষ পর্যন্ত, মেরামতের অভিজ্ঞতা হোক সহজ।</p></div>
          </div>
          <div className="steps-grid">
            {steps.map(([number, title, bangla, description], index) => (
              <article className="step-card" key={number}>
                <span className="step-num">{number}</span><h3>{title}</h3><p className="step-bangla" lang="bn">{bangla}</p><p>{description}</p>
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
            <p className="why-bangla" lang="bn">আপনার সুবিধা আর স্বস্তিই আমাদের অগ্রাধিকার।</p>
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
            <div><h2>Ready to get back to what matters?</h2><p lang="bn">আপনার প্রয়োজনের সঠিক মেরামত সেবাটি খুঁজে নিন।</p><p>Find the right repair service in just a few clicks.</p></div>
            <Link className="button" href="/services">Explore repair services <span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </section>
    </>
  );
}
