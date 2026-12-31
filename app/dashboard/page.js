"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useLoad, values } from "@/components/useLoad";
import { api, downloadInvoice } from "@/lib/api-client";
import { authClient } from "@/lib/auth-client";
import LoadingSkeleton from "@/components/LoadingSkeleton";
import { toast } from "sonner";

const categories = ["Smartphone", "Laptop & PC", "AC", "Refrigerator", "TV", "Washing Machine", "Electrical"];
const statuses = ["all", "requested", "accepted", "in-progress", "completed"];
const serviceStatuses = ["pending", "approved", "rejected"];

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

  if (isPending || !session) return <div className="container dashboard-wrap"><LoadingSkeleton variant="dashboard" /></div>;
  return <Dashboard user={session.user} />;
}

function Dashboard({ user }) {
  const role = user.role || "customer";
  const isAdmin = role === "admin";
  const isTechnician = role === "technician";
  const [bookings, reloadBookings] = useLoad(isAdmin ? null : `/api/bookings/${isTechnician ? "technician" : "my"}`);
  const [services, reloadServices] = useLoad(isAdmin ? "/api/admin/services" : null);
  const [message, setMessage] = useState("");
  const [messageError, setMessageError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const [confirmAction, setConfirmAction] = useState(null);
  const [finalAmount, setFinalAmount] = useState("");
  const [serviceMessage, setServiceMessage] = useState("");
  const [serviceMessageError, setServiceMessageError] = useState(false);
  const [serviceBusy, setServiceBusy] = useState(false);
  const [serviceFilter, setServiceFilter] = useState("pending");
  const [serviceSearch, setServiceSearch] = useState("");
  const [profile, setProfile] = useState({
    name: user.name || "",
    phone: user.phone || "",
    area: user.area || "",
    bio: user.bio || "",
  });
  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState(false);
  const [profileBusy, setProfileBusy] = useState(false);

  const bookingRows = bookings.data || [];
  const serviceRows = services.data || [];
  const profileCompletion = [
    user.image,
    profile.name.trim(),
    profile.phone.trim(),
    profile.area.trim(),
    profile.bio.trim(),
  ].filter(Boolean).length * 20;
  const filteredBookings = useMemo(
    () => statusFilter === "all" ? bookingRows : bookingRows.filter((booking) => booking.status === statusFilter),
    [bookingRows, statusFilter],
  );
  const filteredServices = useMemo(() => {
    const query = serviceSearch.trim().toLowerCase();
    return serviceRows.filter((service) => {
      if (serviceFilter !== "all" && service.approvalStatus !== serviceFilter) return false;
      if (!query) return true;
      return [service.title, service.category, service.technicianName, service.technicianEmail, service.serviceArea]
        .some((value) => String(value || "").toLowerCase().includes(query));
    });
  }, [serviceRows, serviceFilter, serviceSearch]);
  const activeJobs = bookingRows.filter((booking) => ["requested", "accepted", "in-progress"].includes(booking.status)).length;
  const completedJobs = bookingRows.filter((booking) => booking.status === "completed").length;
  const pendingServices = serviceRows.filter((service) => service.approvalStatus === "pending").length;
  const approvedServices = serviceRows.filter((service) => service.approvalStatus === "approved").length;

  async function saveProfile(event) {
    event.preventDefault();
    setProfileBusy(true);
    setProfileMessage("");
    setProfileError(false);
    try {
      const result = await authClient.updateUser({
        name: profile.name.trim(),
        phone: profile.phone.trim(),
        area: profile.area.trim(),
        bio: profile.bio.trim(),
      });
      if (result.error) throw new Error(result.error.message);
      setProfileMessage("Your profile has been updated.");
      toast.success("Profile updated.");
    } catch (error) {
      setProfileError(true);
      setProfileMessage(error.message || "We couldn't update your profile. Please try again.");
      toast.error(error.message || "We couldn't update your profile. Please try again.");
    } finally {
      setProfileBusy(false);
    }
  }

  async function act(path, method, body, successMessage = "Your update has been saved.") {
    setBusy(true);
    setMessage("");
    setMessageError(false);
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
      setMessageError(true);
      setMessage(error.message || "We couldn't save that update. Please try again.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function downloadBookingInvoice(bookingId) {
    setBusy(true);
    setMessage("");
    setMessageError(false);
    try {
      await downloadInvoice(bookingId);
      setMessage("Your invoice download has started.");
    } catch (error) {
      setMessageError(true);
      setMessage(error.message || "We couldn't download your invoice.");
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
    setServiceMessageError(false);
    try {
      const image = formValues.image;
      if (!(image instanceof File)) throw new Error("Choose a service image.");
      const uploadForm = new FormData();
      uploadForm.append("image", image);
      const uploadResponse = await fetch("/api/service-image", { method: "POST", body: uploadForm });
      const uploadResult = await uploadResponse.json();
      if (!uploadResponse.ok) throw new Error(uploadResult.message || "We couldn't upload the service image.");
      toast.success("Service image uploaded.");

      await api("/api/services", {
        method: "POST",
        body: { ...formValues, image: uploadResult.url, basePrice: Number(formValues.basePrice) },
      });
      setServiceMessage("Your service was submitted and is waiting for admin approval.");
      form.reset();
    } catch (error) {
      setServiceMessageError(true);
      setServiceMessage(error.message || "We couldn't submit your service. Please try again.");
      toast.error(error.message || "We couldn't submit your service. Please try again.");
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
        setMessageError(true);
        setMessage("Enter a final amount of at least $0.50.");
        return;
      }
    }
    setConfirmAction(null);
    if (action.type === "cancel") await act(`/api/bookings/${action.booking._id}/cancel`, "PATCH", undefined, "Repair request cancelled.");
    if (action.type === "reject") await act(`/api/bookings/${action.booking._id}/status`, "PATCH", { status: "rejected" }, "Request rejected.");
    if (action.type === "reject-service") await act(`/api/admin/services/${action.service._id}/approval`, "PATCH", { approvalStatus: "rejected" }, "Service rejected.");
    if (action.type === "complete") {
      const amount = Number(finalAmount);
      await act(`/api/bookings/${action.booking._id}/status`, "PATCH", { status: "completed", finalAmount: amount }, "Repair marked as complete.");
      setFinalAmount("");
    }
  }

  async function updateApproval(service, approvalStatus) {
    if (approvalStatus === "rejected") {
      setConfirmAction({ type: "reject-service", service });
      return;
    }
    await act(`/api/admin/services/${service._id}/approval`, "PATCH", { approvalStatus }, `Service ${approvalStatus}.`);
  }

  async function updateAvailability(service) {
    const isAvailable = !service.isAvailable;
    await act(`/api/admin/services/${service._id}/availability`, "PATCH", { isAvailable }, `Service ${isAvailable ? "published" : "paused"}.`);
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

      <details className="profile-editor panel">
        <summary>
          <div className="profile-summary">
            {user.image ? <img className="profile-avatar" src={user.image} alt="" /> : <span className="profile-avatar">{user.name?.trim()?.[0]?.toUpperCase() || "U"}</span>}
            <div className="profile-summary-copy">
              <span className="eyebrow">Your account</span>
              <strong>Profile details</strong>
              <small>{user.email}</small>
            </div>
          </div>
          <div className="profile-summary-progress">
            <span>Profile complete</span>
            <strong>{profileCompletion}%</strong>
            <span aria-hidden="true" className="profile-progress-track"><span style={{ width: `${profileCompletion}%` }} /></span>
          </div>
          <span aria-hidden="true" className="profile-edit-label">Edit profile <span>⌄</span></span>
        </summary>
        <form className="profile-form" onSubmit={saveProfile}>
          <div className="profile-form-heading"><h2>Keep your details up to date</h2><p>Your name and service area help people recognize your profile.</p></div>
          <div className="profile-fields">
            <div className="field"><label htmlFor="profile-name">Full name</label><input autoComplete="name" id="profile-name" maxLength={100} minLength={2} name="name" onChange={(event) => setProfile({ ...profile, name: event.target.value })} required value={profile.name} /></div>
            <div className="field"><label htmlFor="profile-phone">Phone number</label><input autoComplete="tel" id="profile-phone" maxLength={20} name="phone" onChange={(event) => setProfile({ ...profile, phone: event.target.value })} type="tel" value={profile.phone} /></div>
            <div className="field"><label htmlFor="profile-area">Service area</label><input autoComplete="address-level2" id="profile-area" maxLength={120} name="area" onChange={(event) => setProfile({ ...profile, area: event.target.value })} placeholder="e.g. Mirpur, Dhaka" value={profile.area} /></div>
            <div className="field profile-bio-field"><label htmlFor="profile-bio">About you</label><textarea id="profile-bio" maxLength={500} name="bio" onChange={(event) => setProfile({ ...profile, bio: event.target.value })} placeholder="Share a little about yourself or your repair experience." value={profile.bio} /></div>
          </div>
          {profileMessage && <p className={profileError ? "error form-message" : "form-message"} role={profileError ? "alert" : "status"}>{profileMessage}</p>}
          <button className="button" disabled={profileBusy} type="submit">{profileBusy ? "Saving profile…" : "Save profile"}</button>
        </form>
      </details>

      <div className="stats-grid">
        {statCards.map(([icon, label, value]) => <article className="stat-card" key={label}><span className="stat-icon">{icon}</span><div><span>{label}</span><strong>{bookings.loading || services.loading ? "—" : value}</strong></div></article>)}
      </div>

      {message && <p className={messageError ? "form-message error" : "form-message"} role={messageError ? "alert" : "status"} style={{ marginBottom: 16 }}>{message}</p>}

      <div className="dashboard-columns">
        <section className="panel">
          <div className="panel-heading">
            <h2>{isAdmin ? "Service approvals" : isTechnician ? "Repair requests" : "Your repair requests"}</h2>
            {isAdmin ? <div className="admin-panel-tools"><span className="badge status-pending">{pendingServices} pending</span><button className="button button-secondary button-small" disabled={services.loading} onClick={reloadServices} type="button">Refresh</button></div> : <span className="badge status-pending">{bookingRows.length} total</span>}
          </div>
          {isAdmin ? (
            services.loading ? <LoadingSkeleton variant="table" />
              : services.error ? <p className="error" role="alert">{services.error}</p>
                : serviceRows.length ? (
                  <>
                    <div className="admin-service-controls">
                      <label className="admin-service-search"><span className="sr-only">Search services</span><input onChange={(event) => setServiceSearch(event.target.value)} placeholder="Search title, category, technician…" type="search" value={serviceSearch} /></label>
                      <div aria-label="Filter services by approval status" className="filter-row">
                        {["all", ...serviceStatuses].map((status) => {
                          const count = status === "all" ? serviceRows.length : serviceRows.filter((service) => service.approvalStatus === status).length;
                          return <button aria-pressed={serviceFilter === status} className={`filter-chip${serviceFilter === status ? " active" : ""}`} key={status} onClick={() => setServiceFilter(status)} type="button">{status === "all" ? "All" : status} <span>{count}</span></button>;
                        })}
                      </div>
                    </div>
                    {filteredServices.length ? filteredServices.map((service) => (
                      <article className="admin-service-card" key={service._id}>
                        <div className="admin-service-card-head">
                          <div className="admin-service-identity">
                            {service.image ? <img alt="" className="admin-service-image" loading="lazy" src={service.image} /> : <span aria-hidden="true" className="admin-service-image admin-service-image-placeholder">⌕</span>}
                            <div className="admin-service-heading">
                              <span className="admin-service-category">{service.category}</span>
                              <h3>{service.title}</h3>
                              <p>Provided by <strong>{service.technicianName}</strong></p>
                            </div>
                          </div>
                          <div className="admin-service-badges">
                            <span className={badgeClass(service.approvalStatus)}>{service.approvalStatus}</span>
                            {service.approvalStatus === "approved" && <span className={`badge ${service.isAvailable ? "status-completed" : "status-rejected"}`}>{service.isAvailable ? "live" : "paused"}</span>}
                          </div>
                        </div>
                        <p className="admin-service-description">{service.description}</p>
                        <div className="admin-service-meta">
                          <span>{service.serviceMode}</span><span>{service.estimatedDuration}</span><span>{service.serviceArea}</span><strong>${service.basePrice}</strong>
                        </div>
                        <div className="admin-service-card-footer">
                          <span className="admin-service-email">{service.technicianEmail}</span>
                          <div className="admin-service-actions">
                            <button className="button button-small" disabled={busy || service.approvalStatus === "approved"} onClick={() => updateApproval(service, "approved")}>Approve</button>
                            <button className="button button-secondary button-small" disabled={busy || service.approvalStatus === "rejected"} onClick={() => updateApproval(service, "rejected")}>Reject</button>
                            {service.approvalStatus === "approved" && <button className="button button-secondary button-small" disabled={busy} onClick={() => updateAvailability(service)}>{service.isAvailable ? "Pause listing" : "Publish listing"}</button>}
                          </div>
                        </div>
                      </article>
                    )) : <div className="empty-state"><div className="empty-state-icon">⌕</div><h2>No matching services</h2><p>Try another search or approval filter.</p></div>}
                  </>
                ) : <div className="empty-state"><div className="empty-state-icon">✓</div><h2>All caught up</h2><p>No services have been submitted yet.</p></div>
          ) : (
            <>
              {isTechnician && <div className="filter-row">{statuses.map((status) => <button className={`filter-chip${statusFilter === status ? " active" : ""}`} key={status} onClick={() => setStatusFilter(status)} type="button">{status === "all" ? "All requests" : status.replace("-", " ")}</button>)}</div>}
              {bookings.loading ? <LoadingSkeleton variant="table" />
                : bookings.error ? <p className="error" role="alert">{bookings.error}</p>
                  : filteredBookings.length ? (
                    <div className="booking-list">
                      {filteredBookings.map((booking) => (
                        <article className="booking-card" key={booking._id}>
                          <div className="booking-card-head">
                            {isTechnician ? (
                              <div><h3>{booking.serviceTitle}</h3><span className="booking-info">Customer: {booking.customerName}</span></div>
                            ) : (
                              <div className="booking-customer-tech">
                                {booking.technicianImage
                                  ? <img alt={`${booking.technicianName || "Technician"} profile photo`} className="technician-avatar" loading="lazy" src={booking.technicianImage} />
                                  : <span aria-hidden="true" className="technician-avatar">{booking.technicianName?.trim()?.[0]?.toUpperCase() || "T"}</span>}
                                <div><h3>{booking.serviceTitle}</h3><span className="booking-info">Technician: {booking.technicianName}</span></div>
                              </div>
                            )}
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
                            {!isTechnician && booking.paymentStatus === "paid" && <button className="button button-secondary button-small" disabled={busy} onClick={() => downloadBookingInvoice(booking._id)} type="button">Download invoice</button>}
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
              <p style={{ color: "var(--muted)", fontSize: 15 }}>Share your expertise with nearby customers. Services are reviewed before going live.</p>
              <div className="field"><label htmlFor="service-title">Service title</label><input id="service-title" name="title" placeholder="e.g. Laptop screen replacement" minLength={3} maxLength={120} required /></div>
              <div className="field"><label htmlFor="service-category">Category</label><select id="service-category" name="category">{categories.map((category) => <option key={category}>{category}</option>)}</select></div>
              <div className="field"><label htmlFor="service-description">What's included?</label><textarea id="service-description" name="description" placeholder="Describe the service (at least 20 characters)" minLength={20} required /></div>
              <div className="field"><label htmlFor="service-image">Service image</label><input accept="image/jpeg,image/png,image/webp" className="service-image-input" id="service-image" name="image" required type="file" /><small>JPEG, PNG or WebP · up to 5 MB. Uploaded to ImgBB when submitted.</small></div>
              <div className="field"><label htmlFor="service-price">Starting price (USD)</label><input id="service-price" name="basePrice" type="number" step="0.01" min="0.5" placeholder="25.00" required /></div>
              <div className="field"><label htmlFor="service-duration">Estimated duration</label><input id="service-duration" name="estimatedDuration" placeholder="e.g. 2–3 hours" required /></div>
              <div className="field"><label htmlFor="service-mode">Service mode</label><select id="service-mode" name="serviceMode"><option>Home Visit</option><option>Shop Drop-off</option></select></div>
              <div className="field"><label htmlFor="service-area">Service area</label><input id="service-area" name="serviceArea" placeholder="e.g. Mirpur, Dhaka" required /></div>
              {serviceMessage && <p className={serviceMessageError ? "form-message error" : "form-message"} role={serviceMessageError ? "alert" : "status"}>{serviceMessage}</p>}
              <button className="button" disabled={serviceBusy} type="submit">{serviceBusy ? "Uploading image…" : "Submit for approval"}</button>
            </form>
          ) : (
            <div className="dashboard-form">
              <span className="eyebrow">{isAdmin ? "Quick links" : "Good to know"}</span>
              <h2>{isAdmin ? "Keep FixMate moving" : "Repairs, on your terms"}</h2>
              <p style={{ color: "var(--muted)", fontSize: 15 }}>{isAdmin ? "Review submitted listings and help customers find trusted local services." : "Your booking updates appear here. Payment is available securely after your technician completes the repair."}</p>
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
            ) : confirmAction.type === "reject-service" ? (
              <><span className="eyebrow">Please confirm</span><h2 id="confirm-title">Reject this service?</h2><p>“{confirmAction.service.title}” will not be available to customers.</p></>
            ) : (
              <><span className="eyebrow">Please confirm</span><h2 id="confirm-title">{confirmAction.type === "cancel" ? "Cancel this repair request?" : "Reject this repair request?"}</h2><p>{confirmAction.type === "cancel" ? "You can browse services and send a new request whenever you're ready." : "This request will be closed and won't appear as an active job."}</p></>
            )}
            <div className="booking-actions"><button className="button button-secondary" onClick={() => setConfirmAction(null)} type="button">Go back</button><button className="button" disabled={busy} onClick={confirm} type="button">{confirmAction.type === "complete" ? "Mark complete" : confirmAction.type === "cancel" ? "Cancel request" : confirmAction.type === "reject-service" ? "Reject service" : "Reject request"}</button></div>
          </section>
        </div>
      )}
    </div>
  );
}
