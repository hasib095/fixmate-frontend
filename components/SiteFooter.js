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
            <a href="https://www.facebook.com/" aria-label="Facebook">f</a>
            <a href="https://www.instagram.com/" aria-label="Instagram">ig</a>
            <a href="https://x.com/" aria-label="X">𝕏</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
