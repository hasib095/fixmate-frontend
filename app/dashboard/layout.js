"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import LoadingSkeleton from "@/components/LoadingSkeleton";

const menus = {
  customer: [
    { href: "/dashboard/customer", label: "Overview", icon: "⌂" },
    { href: "/dashboard/customer/bookings", label: "My bookings", icon: "▤" },
    { href: "/dashboard/customer/payments", label: "Payment history", icon: "৳" },
    { href: "/dashboard/profile", label: "Update profile", icon: "♙" },
  ],
  technician: [
    { href: "/dashboard/technician", label: "Overview", icon: "⌂" },
    { href: "/dashboard/technician/add-service", label: "Add a service", icon: "+" },
    { href: "/dashboard/technician/my-services", label: "My services", icon: "▤" },
    { href: "/dashboard/technician/requests", label: "Manage requests", icon: "◷" },
    { href: "/dashboard/profile", label: "Update profile", icon: "♙" },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: "⌂" },
    { href: "/dashboard/admin/users", label: "Manage users", icon: "♙" },
    { href: "/dashboard/admin/services", label: "Service approval", icon: "✓" },
    { href: "/dashboard/admin/bookings", label: "All bookings", icon: "▤" },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: "৳" },
    { href: "/dashboard/profile", label: "Update profile", icon: "⚙" },
  ],
};

export default function DashboardLayout({ children }) {
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const role = session?.user?.role || "customer";
  const menu = menus[role] || menus.customer;

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (isPending) return;
    if (!session) {
      location.replace(`/sign-in?next=${encodeURIComponent(pathname)}`);
      return;
    }
    const routeRole = pathname.split("/")[2];
    if (menus[routeRole] && routeRole !== role) location.replace(`/dashboard/${role}`);
  }, [isPending, pathname, role, session]);

  if (isPending || !session) return <div className="container dashboard-wrap"><LoadingSkeleton variant="dashboard" /></div>;

  const initial = session.user.name?.trim()?.[0]?.toUpperCase() || "U";
  return (
    <div className="container dashboard-shell">
      <header className="dashboard-topbar">
        <button aria-expanded={sidebarOpen} aria-label={sidebarOpen ? "Close dashboard menu" : "Open dashboard menu"} className="dashboard-sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)} type="button">
          {sidebarOpen ? "×" : "☰"}
        </button>
        <Link className="dashboard-home-link" href="/">← <span>Home</span></Link>
        <div className="dashboard-topbar-user">
          {session.user.image
            ? <img alt="" className="dashboard-user-avatar" src={session.user.image} />
            : <span aria-hidden="true" className="dashboard-user-avatar">{initial}</span>}
          <span className="dashboard-user-copy"><strong>{session.user.name || "User"}</strong><small>{role}</small></span>
        </div>
      </header>
      <div className="dashboard-body">
        {sidebarOpen && <button aria-label="Close dashboard menu" className="dashboard-sidebar-backdrop" onClick={() => setSidebarOpen(false)} type="button" />}
        <aside aria-label="Dashboard navigation" className={`dashboard-sidebar${sidebarOpen ? " open" : ""}`}>
          <div className="dashboard-sidebar-heading"><span className="eyebrow">{role} workspace</span><strong>Manage FixMate</strong></div>
          <nav className="dashboard-sidebar-nav">
            {menu.map(({ href, label, icon }) => (
              <Link aria-current={pathname === href ? "page" : undefined} className={pathname === href ? "active" : ""} href={href} key={href} onClick={() => setSidebarOpen(false)}>
                <span aria-hidden="true">{icon}</span>{label}
              </Link>
            ))}
          </nav>
          <Link className="dashboard-sidebar-home" href="/">← Back to FixMate</Link>
        </aside>
        <main className="dashboard-content">{children}</main>
      </div>
    </div>
  );
}
