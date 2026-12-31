"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useLoad, values } from "@/components/useLoad";
import { api } from "@/lib/api-client";
import { authClient } from "@/lib/auth-client";

const categories = ["Smartphone", "Laptop & PC", "AC", "Refrigerator", "TV", "Washing Machine", "Electrical"];
const statuses = ["all", "requested", "accepted", "in-progress", "completed"];

function badgeClass(status) {
  return `badge status-${String(status || "").toLowerCase().replace(/\s/g, "-")}`;
}

function dateLabel(value) {
  if (!value) return "Date not set";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date not set" : date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export default function Page() {
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (!isPending && !session) location.href = `/sign-in?next=${encodeURIComponent("/dashboard")}`;
  }, [session, isPending]);

  if (isPending || !session) return <div className="container dashboard-wrap loading-inline">Preparing your dashboard…</div>;
  return <Dashboard user={session.user} />;
}

function Dashboard({ user }) {
  const role = user.role || "customer";
  const isAdmin = role === "admin";
  const isTechnician = role === "technician";
  const [bookings, reloadBookings] = useLoad(isAdmin ? null : `/api/bookings/${isTechnician ? "technician" : "my"}`);
  const [services, reloadServices] = useLoad(isAdmin ? "/api/admin/services" : null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const [confirmAction, setConfirmAction] = useState(null);
  const [finalAmount, setFinalAmount] = useState("");
  const [serviceMessage, setServiceMessage] = useState("");
  const [serviceBusy, setServiceBusy] = useState(false);

  const bookingRows = bookings.data || [];
  const serviceRows = services.data || [];
  const filteredBookings = useMemo(
    () => statusFilter === "all" ? bookingRows : bookingRows.filter((booking) => booking.status === statusFilter),
    [bookingRows, statusFilter],
  );
  const activeJobs = bookingRows.filter((booking) => ["requested", "accepted", "in-progress"].includes(booking.status)).length;
  const completedJobs = bookingRows.filter((booking) => booking.status === "completed").length;
  const pendingServices = serviceRows.filter((service) => service.approvalStatus === "pending").length;
  const approvedServices = serviceRows.filter((service) => service.approvalStatus === "approved").length;

  async function act(path, method, body, successMessage = "Your update has been saved.") {
    setBusy(true);
    setMessage("");
    try {
      const response = await api(path, { method, body });
      if (response.data?.url) {
        location.href = response.data.url;
        return;
      }
      setMessage(successMessage);
      if (!isAdmin) reloadBookings();
      else reloadServices();
      return true;
    } catch (error) {
      setMessage(error.message || "We couldn't save that update. Please try again.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function submitService(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const formValues = values(event);
    setServiceBusy(true);
    setServiceMessage("");
    try {
      await api("/api/services", {
        method: "POST",
        body: { ...formValues, basePrice: Number(formValues.basePrice) },
      });
      setServiceMessage("Your service was submitted and is waiting for admin approval.");
      form.reset();
    } catch (error) {
      setServiceMessage(error.message || "We couldn't submit your service. Please try again.");
    } finally {
      setServiceBusy(false);
    }
  }

  async function confirm() {
    const action = confirmAction;
    if (!action) return;
    if (action.type === "complete") {
      const amount = Number(finalAmount);
      if (!Number.isFinite(amount) || amount < 0.5) {
        setMessage("Enter a final amount of at least $0.50.");
        return;
      }
    }
    setConfirmAction(null);
    if (action.type === "cancel") await act(`/api/bookings/${action.booking._id}/cancel`, "PATCH", undefined, "Repair request cancelled.");
    if (action.type === "reject") await act(`/api/bookings/${action.booking._id}/status`, "PATCH", { status: "rejected" }, "Request rejected.");
    if (action.type === "complete") {
      const amount = Number(finalAmount);
      await act(`/api/bookings/${action.booking._id}/status`, "PATCH", { status: "completed", finalAmount: amount }, "Repair marked as complete.");
      setFinalAmount("");
    }
  }

  async function updateApproval(service, approvalStatus) {
    if (approvalStatus === "rejected" && !window.confirm(`Reject “${service.title}”?`)) return;
    await act(`/api/admin/services/${service._id}/approval`, "PATCH", { approvalStatus }, `Service ${approvalStatus}.`);
  }

  const statCards = isAdmin
    ? [["♙", "Services to review", pendingServices], ["✓", "Approved services", approvedServices], ["▤", "Total listed", serviceRows.length]]
    : isTechnician
      ? [["▤", "Repair requests", bookingRows.length], ["◷", "Active jobs", activeJobs], ["✓", "Completed jobs", completedJobs]]
      : [["▤", "Total requests", bookingRows.length], ["◷", "Active jobs", activeJobs], ["✓", "Completed jobs", completedJobs]];

  return (
    <div className="container dashboard-wrap">
      <header className="dashboard-head">
        <div><span className="eyebrow">{isAdmin ? "Platform overview" : isTechnician ? "Technician workspace" : "Your repair space"}</span><h1>{isAdmin ? "Good to see you, " : "Welcome back, "}{user.name?.split(" ")[0] || "there"}.</h1><p>{isAdmin ? "Review services and keep the FixMate marketplace running smoothly." : isTechnician ? "Keep your requests moving and give customers a great repair experience." : "Check on your repairs and find help for whatever needs fixing."}</p></div>
        <Link className="button button-secondary" href="/services">Browse services <span aria-hidden="true">→</span></Link>
      </header>

      <div className="stats-grid">
        {statCards.map(([icon, label, value]) => <article className="stat-card" key={label}><span className="stat-icon">{icon}</span><div><span>{label}</span><strong>{bookings.loading || services.loading ? "—" : value}</strong></div></article>)}
      </div>

      {message && <p className="form-message" role="status" style={{ marginBottom: 16 }}>{message}</p>}

      <div className="dashboard-columns">
        <section className="panel">
          <div className="panel-heading"><h2>{isAdmin ? "Service approvals" : isTechnician ? "Repair requests" : "Your repair requests"}</h2><span className="badge status-pending">{isAdmin ? pendingServices : bookingRows.length} {isAdmin ? "pending" : "total"}</span></div>
          {isAdmin ? (
            services.loading ? <p className="loading-inline">Loading services for review…</p>
              : services.error ? <p className="error" role="alert">{services.error}</p>
                : serviceRows.length ? (
                  <div>
                    {serviceRows.map((service) => (
                      <article className="admin-service" key={service._id}>
                        <div><strong>{service.title}</strong><p>{service.technicianName} · ${service.basePrice} · <span className={badgeClass(service.approvalStatus)}>{service.approvalStatus}</span></p></div>
                        <div className="admin-service-actions">
                          <button className="button button-small" disabled={busy || service.approvalStatus === "approved"} onClick={() => updateApproval(service, "approved")}>Approve</button>
                          <button className="button button-secondary button-small" disabled={busy || service.approvalStatus === "rejected"} onClick={() => updateApproval(service, "rejected")}>Reject</button>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : <div className="empty-state"><div className="empty-state-icon">✓</div><h2>All caught up</h2><p>No services are waiting for review.</p></div>
          ) : (
            <>
              {isTechnician && <div className="filter-row">{statuses.map((status) => <button className={`filter-chip${statusFilter === status ? " active" : ""}`} key={status} onClick={() => setStatusFilter(status)} type="button">{status === "all" ? "All requests" : status.replace("-", " ")}</button>)}</div>}
              {bookings.loading ? <p className="loading-inline">Loading your repair requests…</p>
                : bookings.error ? <p className="error" role="alert">{bookings.error}</p>
                  : filteredBookings.length ? (
                    <div className="booking-list">
                      {filteredBookings.map((booking) => (
                        <article className="booking-card" key={booking._id}>
                          <div className="booking-card-head">
                            <div><h3>{booking.serviceTitle}</h3><span className="booking-info">{isTechnician ? `Customer: ${booking.customerName}` : `Technician: ${booking.technicianName}`}</span></div>
                            <span className={badgeClass(booking.status)}>{booking.status}</span>
                          </div>
                          <p className="booking-info">Preferred date: {dateLabel(booking.preferredDate)} · {booking.serviceMode || "Repair service"}<br />{isTechnician ? `${booking.customerPhone} · ${booking.address}` : `Final amount: $${booking.finalAmount ?? booking.basePrice}`}</p>
                          <div className="booking-actions">
                            <span className={badgeClass(booking.paymentStatus)}>{booking.paymentStatus}</span>
                            {isTechnician && booking.status === "requested" && <>
                              <button className="button button-small" disabled={busy} onClick={() => act(`/api/bookings/${booking._id}/status`, "PATCH", { status: "accepted" }, "Repair request accepted.")}>Accept</button>
                              <button className="button button-secondary button-small" disabled={busy} onClick={() => setConfirmAction({ type: "reject", booking })}>Reject</button>
                            </>}
                            {isTechnician && booking.status === "accepted" && <button className="button button-small" disabled={busy} onClick={() => act(`/api/bookings/${booking._id}/status`, "PATCH", { status: "in-progress" }, "Repair marked in progress.")}>Start repair</button>}
                            {isTechnician && booking.status === "in-progress" && <button className="button button-small" onClick={() => { setFinalAmount(String(booking.basePrice)); setConfirmAction({ type: "complete", booking }); }}>Complete repair</button>}
                            {!isTechnician && booking.status === "requested" && <button className="button button-secondary button-small" disabled={busy} onClick={() => setConfirmAction({ type: "cancel", booking })}>Cancel request</button>}
                            {!isTechnician && booking.status === "completed" && booking.paymentStatus === "unpaid" && <button className="button button-small" disabled={busy} onClick={() => act("/api/payments/create-checkout-session", "POST", { bookingId: booking._id })}>Pay now <span aria-hidden="true">→</span></button>}
                          </div>
                          {isTechnician && <p className="booking-info" style={{ marginTop: 10 }}>{booking.problemDescription}</p>}
                        </article>
                      ))}
                    </div>
                  ) : <div className="empty-state"><div className="empty-state-icon">⌕</div><h2>{statusFilter === "all" ? "No repair requests yet" : `No ${statusFilter.replace("-", " ")} requests`}</h2><p>{isTechnician ? "New customer requests will show up here." : "When you request a repair, you can follow its progress here."}</p>{!isTechnician && <Link className="button" href="/services">Find a repair service</Link>}</div>}
            </>
          )}
        </section>

        <aside className="panel">
          {isTechnician ? (
            <form className="dashboard-form" onSubmit={submitService}>
              <span className="eyebrow">Grow your business</span><h2>Add a repair service</h2>
              <p style={{ color: "var(--muted)", fontSize: 13 }}>Share your expertise with nearby customers. Services are reviewed before going live.</p>
              <div className="field"><label htmlFor="service-title">Service title</label><input id="service-title" name="title" placeholder="e.g. Laptop screen replacement" minLength={3} maxLength={120} required /></div>
              <div className="field"><label htmlFor="service-category">Category</label><select id="service-category" name="category">{categories.map((category) => <option key={category}>{category}</option>)}</select></div>
              <div className="field"><label htmlFor="service-description">What's included?</label><textarea id="service-description" name="description" placeholder="Describe the service (at least 20 characters)" minLength={20} required /></div>
              <div className="field"><label htmlFor="service-image">Service image URL</label><input id="service-image" name="image" type="url" placeholder="https://…" required /></div>
              <div className="field"><label htmlFor="service-price">Starting price (USD)</label><input id="service-price" name="basePrice" type="number" step="0.01" min="0.5" placeholder="25.00" required /></div>
              <div className="field"><label htmlFor="service-duration">Estimated duration</label><input id="service-duration" name="estimatedDuration" placeholder="e.g. 2–3 hours" required /></div>
              <div className="field"><label htmlFor="service-mode">Service mode</label><select id="service-mode" name="serviceMode"><option>Home Visit</option><option>Shop Drop-off</option></select></div>
              <div className="field"><label htmlFor="service-area">Service area</label><input id="service-area" name="serviceArea" placeholder="e.g. Mirpur, Dhaka" required /></div>
              {serviceMessage && <p className="form-message" role="status">{serviceMessage}</p>}
              <button className="button" disabled={serviceBusy} type="submit">{serviceBusy ? "Submitting…" : "Submit for approval"}</button>
            </form>
          ) : (
            <div className="dashboard-form">
              <span className="eyebrow">{isAdmin ? "Quick links" : "Good to know"}</span>
              <h2>{isAdmin ? "Keep FixMate moving" : "Repairs, on your terms"}</h2>
              <p style={{ color: "var(--muted)", fontSize: 13 }}>{isAdmin ? "Review submitted listings and help customers find trusted local services." : "Your booking updates appear here. Payment is available securely after your technician completes the repair."}</p>
              <div className="notice">{isAdmin ? "Only approved services are visible to customers." : "No upfront payment. Pay only when your repair is complete."}</div>
              <Link className="button button-secondary" href={isAdmin ? "/services" : "/services"}>{isAdmin ? "View public services" : "Find another repair"}</Link>
            </div>
          )}
        </aside>
      </div>

      {confirmAction && (
        <div className="modal-backdrop" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) setConfirmAction(null); }}>
          <section aria-labelledby="confirm-title" aria-modal="true" className="confirm-modal" role="dialog">
            {confirmAction.type === "complete" ? (
              <>
                <span className="eyebrow">Final step</span><h2 id="confirm-title">Complete this repair?</h2><p>Set the final amount. The customer can pay securely after you mark the job complete.</p>
                <div className="field"><label htmlFor="final-amount">Final amount (USD)</label><input autoFocus id="final-amount" min="0.5" onChange={(event) => setFinalAmount(event.target.value)} step="0.01" type="number" value={finalAmount} /></div>
              </>
            ) : (
              <><span className="eyebrow">Please confirm</span><h2 id="confirm-title">{confirmAction.type === "cancel" ? "Cancel this repair request?" : "Reject this repair request?"}</h2><p>{confirmAction.type === "cancel" ? "You can browse services and send a new request whenever you're ready." : "This request will be closed and won't appear as an active job."}</p></>
            )}
            <div className="booking-actions"><button className="button button-secondary" onClick={() => setConfirmAction(null)} type="button">Go back</button><button className="button" disabled={busy} onClick={confirm} type="button">{confirmAction.type === "complete" ? "Mark complete" : confirmAction.type === "cancel" ? "Cancel request" : "Reject request"}</button></div>
          </section>
        </div>
      )}
    </div>
  );
}
