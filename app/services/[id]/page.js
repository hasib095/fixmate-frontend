"use client";
import { useParams } from "next/navigation";
import { useState } from "react";
import { useLoad, values } from "@/components/useLoad";
import { api } from "@/lib/api-client";
import { authClient } from "@/lib/auth-client";
import LoadingSkeleton from "@/components/LoadingSkeleton";
import Link from "next/link";
export default function Page() {
  const { id } = useParams();
  const [result] = useLoad(`/api/services/${id}`);
  const { data: session, isPending } = authClient.useSession();
  const [msg, setMsg] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const service = result.data;
  const today = new Date();
  const minimumDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  if (!service && result.loading) return <div className="container browse-wrap"><LoadingSkeleton variant="detail" /></div>;
  if (!service) return <div className="container not-found"><div className="not-found-art">⌕</div><span className="eyebrow">Service unavailable</span><h1 style={{ margin: "12px 0" }}>We couldn't find that repair</h1><p style={{ marginBottom: 22, color: "var(--muted)" }}>{result.error || "This service may have been removed or is no longer available."}</p><Link className="button" href="/services">Browse available services</Link></div>;

  async function submit(e) {
    e.preventDefault();
    setMsg("");
    setSending(true);
    try {
      await api("/api/bookings", { method: "POST", body: { ...values(e), serviceId: id } });
      setSubmitted(true);
      setMsg("Your request is on its way. You can follow the repair from your dashboard.");
    } catch (err) {
      setMsg(err.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="container details-layout">
      <div className="details-main">
        <img className="details-photo" src={service.image} alt={service.title} />
        <div style={{ marginTop: 23 }}><span className="eyebrow">{service.category}</span><h1>{service.title}</h1></div>
        <p className="details-description">{service.description}</p>
        <div className="details-meta">
          <div className="detail-meta-card"><span>Service mode</span><strong>{service.serviceMode}</strong></div>
          <div className="detail-meta-card"><span>Typical duration</span><strong>{service.estimatedDuration}</strong></div>
          <div className="detail-meta-card"><span>Service area</span><strong>{service.serviceArea}</strong></div>
          <div className="detail-meta-card"><span>Starting price</span><strong>${service.basePrice}</strong></div>
        </div>
      </div>
      <aside className="booking-panel">
        <span className="eyebrow">A local repair specialist</span>
        <p className="booking-price">${service.basePrice} <small>starting price</small></p>
        <div className="technician-box">{service.technicianImage
          ? <img alt={`${service.technicianName || "Technician"} profile photo`} className="technician-avatar" loading="lazy" src={service.technicianImage} />
          : <span aria-hidden="true" className="technician-avatar">{service.technicianName?.trim()?.[0]?.toUpperCase() || "T"}</span>}<div><strong>{service.technicianName}</strong><span>FixMate technician · {service.serviceArea}</span></div></div>
        {!session && !isPending ? (
          <><p style={{ marginBottom: 15, color: "var(--muted)", fontSize: 13 }}>Sign in as a customer to request this repair.</p><Link className="button" href={`/sign-in?next=${encodeURIComponent(`/services/${id}`)}`}>Sign in to request</Link></>
        ) : isPending ? <p className="loading-inline">Checking your account…</p>
          : session.user.role !== "customer" ? <p className="notice">Only customer accounts can request repairs. Thanks for being part of FixMate.</p>
            : submitted ? <div className="form-message"><p>{msg}</p><Link className="text-link" href="/dashboard" style={{ marginTop: 12 }}>Go to your dashboard →</Link></div>
              : (
                <>
                  <p style={{ color: "var(--muted)", fontSize: 13 }}>Request a repair with no upfront payment. Pay securely after the job is completed.</p>
                  <form className="booking-form" onSubmit={submit}>
                    <h2>Request this repair</h2>
                    <div className="field"><label htmlFor="repair-name">Your name</label><input id="repair-name" value={session.user.name || ""} readOnly /></div>
                    <div className="field"><label htmlFor="repair-email">Email address</label><input id="repair-email" value={session.user.email || ""} readOnly /></div>
                    <div className="field"><label htmlFor="repair-phone">Phone number</label><input id="repair-phone" name="phone" placeholder="+880 1XXX-XXXXXX" minLength={6} maxLength={20} required /></div>
                    <div className="field"><label htmlFor="repair-address">Repair address</label><input id="repair-address" name="address" placeholder="House, road and area" minLength={5} maxLength={300} required /></div>
                    <div className="field"><label htmlFor="repair-date">Preferred date</label><input id="repair-date" name="preferredDate" type="date" min={minimumDate} required /></div>
                    <div className="field"><label htmlFor="repair-problem">What's the problem?</label><textarea id="repair-problem" name="problemDescription" placeholder="Describe what's happening with your device (at least 20 characters)" minLength={20} maxLength={2000} required /></div>
                    {msg && <p className="form-message error" role="alert">{msg}</p>}
                    <button className="button" disabled={sending} type="submit">{sending ? "Sending request…" : "Send repair request"} {!sending && <span aria-hidden="true">→</span>}</button>
                  </form>
                </>
              )}
      </aside>
    </section>
  );
}
