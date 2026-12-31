import "./globals.css";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ToastProvider from "@/components/ToastProvider";
import { Manrope, Noto_Sans_Bengali } from "next/font/google";

const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope" });
const bengali = Noto_Sans_Bengali({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-bengali",
});

export const metadata = {
  title: { default: "FixMate | Repairs made simple", template: "%s | FixMate" },
  description: "Find trusted local technicians for phones, laptops and home appliance repairs. বিশ্বস্ত মেরামত সেবা, সহজেই আপনার হাতের কাছে।",
};

export default function Layout({ children }) {
  return <html className={`${manrope.variable} ${bengali.variable}`} lang="en"><body>
    <SiteHeader />
    <main className="site-main">{children}</main>
    <SiteFooter />
    <ToastProvider />
  </body></html>;
}
