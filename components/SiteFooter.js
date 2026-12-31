import Link from "next/link";

const categories = ["Smartphone", "Laptop & PC", "AC", "Refrigerator"];

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-about">
            <Link className="brand" href="/">
              <span className="brand-mark" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14.7 6.3a5 5 0 0 0-6.4 6.4L3 18l3 3 5.3-5.3a5 5 0 0 0 6.4-6.4l-3.1 3.1-3.2-3.2 3.3-2.9Z" />
                </svg>
              </span><span>FixMate</span>
            </Link>
            <p>Reliable repairs, right when you need them. Find a local technician and get back to what matters.</p>
            <p className="footer-bangla" lang="bn">আপনার প্রয়োজনের পাশে, বিশ্বস্ত মেরামত সেবা।</p>
          </div>
          <div className="footer-column">
            <h3>Explore</h3>
            <div className="footer-links">
              <Link href="/">Home</Link>
              <Link href="/services">Browse services</Link>
              <Link href="/about">How it works</Link>
              <Link href="/dashboard">My dashboard</Link>
            </div>
          </div>
          <div className="footer-column">
            <h3>Popular repairs</h3>
            <div className="footer-links">
              {categories.map((category) => <Link href={`/services?category=${encodeURIComponent(category)}`} key={category}>{category}</Link>)}
            </div>
          </div>
          <div className="footer-column">
            <h3>Get in touch</h3>
            <div className="footer-links">
              <a href="mailto:hello@fixmate.com">hello@fixmate.com</a>
              <a href="tel:+8801700000000">+880 1700-000000</a>
              <span>Dhaka, Bangladesh</span>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} FixMate. Made for easier repairs.</span>
          <div className="social-links" aria-label="Social links">
            <a href="https://www.facebook.com/" aria-label="Facebook" rel="noreferrer" target="_blank">
              <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.6 1.6-1.6h1.7V3.8c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V10H7.3v3h2.8v8h3.4Z" fill="currentColor" /></svg>
            </a>
            <a href="https://www.instagram.com/" aria-label="Instagram" rel="noreferrer" target="_blank">
              <svg aria-hidden="true" fill="none" viewBox="0 0 24 24"><rect height="17" rx="5" stroke="currentColor" strokeWidth="2" width="17" x="3.5" y="3.5" /><circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2" /><circle cx="17.8" cy="6.5" fill="currentColor" r="1.1" /></svg>
            </a>
            <a href="https://x.com/" aria-label="X" rel="noreferrer" target="_blank">
              <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M18.9 2h3.3l-7.2 8.2 8.5 11.1h-6.7l-5.3-6.9-6.1 6.9H2.1l7.7-8.8L1.7 2h6.9l4.8 6.4L18.9 2Zm-1.2 17.3h1.8L7.8 3.9H5.9l11.8 15.4Z" fill="currentColor" /></svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
