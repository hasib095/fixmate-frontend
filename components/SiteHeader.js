"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

const links = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/about", label: "How it works" },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountError, setAccountError] = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoMessage, setPhotoMessage] = useState("");
  const [photoError, setPhotoError] = useState(false);
  const photoInput = useRef(null);
  const user = session?.user;
  const initial = user?.name?.trim()?.[0]?.toUpperCase() || "U";

  async function uploadProfilePhoto(event) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;

    setPhotoMessage("");
    setPhotoError(false);
    setUploadingPhoto(true);
    try {
      const body = new FormData();
      body.append("image", file);
      const response = await fetch("/api/profile/image", { method: "POST", body });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "We couldn't upload your photo.");

      const update = await authClient.updateUser({ image: result.url });
      if (update.error) throw new Error(update.error.message);
      setPhotoMessage("Profile photo updated.");
      toast.success("Profile photo updated.");
    } catch (error) {
      setPhotoError(true);
      setPhotoMessage(error.message || "We couldn't upload your photo. Please try again.");
      toast.error(error.message || "We couldn't upload your photo. Please try again.");
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function signOut() {
    setAccountError("");
    try {
      const result = await authClient.signOut();
      if (result.error) throw new Error(result.error.message);
      toast.success("You’re signed out.");
      router.replace("/");
    } catch (error) {
      setAccountError(error.message || "We couldn't sign you out. Please try again.");
      toast.error(error.message || "We couldn't sign you out. Please try again.");
    }
  }

  return (
    <header className="site-header">
      <div className="nav-inner">
        <Link className="brand" href="/" aria-label="FixMate home">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14.7 6.3a5 5 0 0 0-6.4 6.4L3 18l3 3 5.3-5.3a5 5 0 0 0 6.4-6.4l-3.1 3.1-3.2-3.2 3.3-2.9Z" />
            </svg>
          </span>
          <span className="brand-copy"><span>FixMate</span><small lang="bn">সহজ মেরামত</small></span>
        </Link>
        <nav className={`primary-nav${menuOpen ? " open" : ""}`} aria-label="Main navigation">
          {links.map(({ href, label }) => (
            <Link
              className={pathname === href || (href !== "/" && pathname.startsWith(href)) ? "active" : ""}
              href={href}
              key={href}
              onClick={() => setMenuOpen(false)}
            >
              {label}
            </Link>
          ))}
          {!user && (
            <div className="mobile-auth-links">
              <Link href="/sign-in" onClick={() => setMenuOpen(false)}>Sign in</Link>
              <Link href="/sign-up" onClick={() => setMenuOpen(false)}>Create an account</Link>
            </div>
          )}
        </nav>
        <div className="nav-actions">
          {user ? (
            <>
              <Link className="button button-secondary button-small" href="/dashboard">Dashboard</Link>
              <details className="account-menu">
                <summary aria-label="Open account menu">
                  {user.image ? <img className="avatar" src={user.image} alt="" /> : <span className="avatar">{initial}</span>}
                </summary>
                <div className="account-popover">
                  <div className="account-name"><strong>{user.name}</strong><small>{user.role || "Customer"}</small></div>
                  <div className="account-photo-control">
                    <button className="account-photo-button" disabled={uploadingPhoto} onClick={() => photoInput.current?.click()} type="button">
                      {uploadingPhoto ? "Uploading photo…" : "Upload profile photo"}
                    </button>
                    <input accept="image/jpeg,image/png,image/webp" className="visually-hidden" onChange={uploadProfilePhoto} ref={photoInput} type="file" />
                    <small>JPEG, PNG or WebP · up to 5 MB</small>
                  </div>
                  {photoMessage && <p className={photoError ? "error account-photo-message" : "account-photo-message"} role={photoError ? "alert" : "status"}>{photoMessage}</p>}
                  {accountError && <p className="error" role="alert" style={{ padding: "8px 10px", fontSize: 12 }}>{accountError}</p>}
                  <Link href="/dashboard">My dashboard</Link>
                  <button type="button" onClick={signOut}>Sign out</button>
                </div>
              </details>
            </>
          ) : (
            <>
              <Link className="button button-secondary button-small" href="/sign-in">Sign in</Link>
              <Link className="button button-small" href="/sign-up">Get started</Link>
            </>
          )}
        </div>
        <button
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          className="nav-menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          type="button"
        >
          {menuOpen ? "×" : "☰"}
        </button>
      </div>
    </header>
  );
}
