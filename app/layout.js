import "./globals.css";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const metadata = {
  title: { default: "FixMate | Repairs made simple", template: "%s | FixMate" },
  description: "Find trusted local technicians for phones, laptops and home appliance repairs.",
};

export default function Layout({ children }) {
  return <html lang="en"><body>
    <SiteHeader />
    <main className="site-main">{children}</main>
    <SiteFooter />
  </body></html>;
}
