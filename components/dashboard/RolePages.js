"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { api, downloadInvoice, uploadServiceImage } from "@/lib/api-client";
import { authClient } from "@/lib/auth-client";
import LoadingSkeleton from "@/components/LoadingSkeleton";
import DashboardServiceForm from "@/components/dashboard/ServiceForm";
import { toast } from "sonner";
import {
  ConfirmDialog,
  DataTable,
  formatDate,
  formatMoney,
  Notice,
  PageHeader,
  StatsCards,
  StatusBadge,
} from "@/components/dashboard/DashboardShared";

function useDashboardData(paths) {
  const [state, setState] = useState({ loading: true, items: [], error: "" });
  const [revision, setRevision] = useState(0);
  const pathKey = paths.join("\n");
  useEffect(() => {
    let active = true;
    setState({ loading: true, items: [], error: "" });
    Promise.all(paths.map((path) => api(path)))
      .then((results) => {
        if (active) setState({ loading: false, items: results.map((result) => result.data), error: "" });
      })
      .catch((error) => {
        if (active) setState({ loading: false, items: [], error: error.message || "Couldn't load dashboard data." });
      });
    return () => { active = false; };
  }, [pathKey, revision]);
  return { ...state, reload: () => setRevision((value) => value + 1) };
}

function LoadingOrError({ loading, error }) {
  if (loading) return <LoadingSkeleton variant="table" />;
  if (error) return <Notice error>{error}</Notice>;
  return null;
}

function ServiceTitle({ service }) {
  return (
    <div className="dashboard-table-service">
      {service.serviceImage || service.image
        ? <img alt="" loading="lazy" src={service.serviceImage || service.image} />
        : <span aria-hidden="true" className="dashboard-table-image-placeholder">⌕</span>}
      <strong>{service.serviceTitle || service.title || "Repair service"}</strong>
    </div>
  );
}

export function OverviewPage({ role }) {
  const paths = role === "admin"
    ? ["/api/admin/stats"]
    : role === "technician"
      ? ["/api/technician/services", "/api/bookings/technician"]
      : ["/api/bookings/my"];
  const { loading, error, items } = useDashboardData(paths);
  let stats = [];
  if (role === "admin") {
    const values = items[0] || {};
    stats = [
      { icon: "♙", label: "Total users", value: loading ? "—" : values.totalUsers },
      { icon: "✓", label: "Total technicians", value: loading ? "—" : values.totalTechnicians },
      { icon: "◷", label: "Pending services", value: loading ? "—" : values.pendingServices },
    ];
  } else if (role === "technician") {
    const services = items[0] || [];
    const bookings = items[1] || [];
    stats = [
      { icon: "▤", label: "Total services", value: loading ? "—" : services.length },
      { icon: "✓", label: "Approved services", value: loading ? "—" : services.filter((service) => service.approvalStatus === "approved").length },
      { icon: "◷", label: "Pending requests", value: loading ? "—" : bookings.filter((booking) => booking.status === "requested").length },
    ];
  } else {
    const bookings = items[0] || [];
    stats = [
      { icon: "▤", label: "Total requests", value: loading ? "—" : bookings.length },
      { icon: "◷", label: "Active jobs", value: loading ? "—" : bookings.filter((booking) => ["requested", "accepted", "in-progress"].includes(booking.status)).length },
      { icon: "✓", label: "Completed jobs", value: loading ? "—" : bookings.filter((booking) => booking.status === "completed").length },
    ];
  }

  const heading = {
    customer: ["Your repair space", "Customer overview", "Track your repair requests and payments."],
    technician: ["Technician workspace", "Technician overview", "Manage your listings and keep repair requests moving."],
    admin: ["Platform overview", "Admin overview", "Monitor FixMate users and pending service listings."],
  }[role];
  return (
    <section className="dashboard-page">
      <PageHeader eyebrow={heading[0]} title={heading[1]} description={heading[2]} />
      {error && <Notice error>{error}</Notice>}
      <StatsCards items={stats} />
      {role === "customer" && (
        <div className="dashboard-overview-card">
          <h2>Need a repair?</h2>
          <p>Browse local services and request help. You only pay after the work is complete.</p>
          <Link className="button" href="/services">Browse services <span aria-hidden="true">→</span></Link>
        </div>
      )}
      {role === "technician" && (
        <div className="dashboard-overview-card">
          <h2>Quick links</h2>
          <div className="dashboard-quick-links">
            <Link className="button" href="/dashboard/technician/add-service">Add a service</Link>
            <Link className="button button-secondary" href="/dashboard/technician/requests">Manage requests</Link>
            <Link className="button button-secondary" href="/dashboard/technician/my-services">My services</Link>
          </div>
        </div>
      )}
      {role === "admin" && (
        <div className="dashboard-overview-card">
          <h2>Administration</h2>
          <p>Review new service listings, manage users and monitor completed transactions.</p>
          <div className="dashboard-quick-links">
            <Link className="button" href="/dashboard/admin/services">Review services</Link>
            <Link className="button button-secondary" href="/dashboard/admin/users">Manage users</Link>
          </div>
        </div>
      )}
      {loading && <LoadingOrError loading error="" />}
    </section>
  );
}

export function CustomerBookingsPage() {
  const { loading, error, items, reload } = useDashboardData(["/api/bookings/my"]);
  const [confirmBooking, setConfirmBooking] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [noticeError, setNoticeError] = useState(false);
  const bookings = items[0] || [];

  async function cancelBooking() {
    setBusy(true);
    setNotice("");
    setNoticeError(false);
    try {
      await api(`/api/bookings/${confirmBooking._id}/cancel`, { method: "PATCH" });
      setConfirmBooking(null);
      setNotice("Your repair request was cancelled.");
      reload();
    } catch (actionError) {
      setNoticeError(true);
      setNotice(actionError.message || "We couldn't cancel this request.");
    } finally {
      setBusy(false);
    }
  }

  async function payForBooking(booking) {
    setBusy(true);
    setNotice("");
    setNoticeError(false);
    try {
      const result = await api("/api/payments/create-checkout-session", {
        method: "POST",
        body: { bookingId: booking._id },
      });
      if (!result.data?.url) throw new Error("Checkout could not be opened.");
      location.assign(result.data.url);
    } catch (actionError) {
      setNoticeError(true);
      setNotice(actionError.message || "We couldn't start checkout.");
      setBusy(false);
    }
  }

  const columns = [
    { key: "service", label: "Service", render: (booking) => <ServiceTitle service={booking} /> },
    { key: "technicianName", label: "Technician" },
    { key: "preferredDate", label: "Preferred date", render: (booking) => formatDate(booking.preferredDate) },
    { key: "amount", label: "Base / final amount", render: (booking) => `${formatMoney(booking.basePrice)} / ${formatMoney(booking.finalAmount ?? booking.basePrice)}` },
    { key: "status", label: "Status", render: (booking) => <StatusBadge status={booking.status} /> },
    { key: "paymentStatus", label: "Payment", render: (booking) => <StatusBadge status={booking.paymentStatus} /> },
    {
      key: "actions",
      label: "Actions",
      render: (booking) => booking.status === "requested"
        ? <button className="button button-secondary button-small" disabled={busy} onClick={() => setConfirmBooking(booking)} type="button">Cancel request</button>
        : booking.status === "completed" && booking.paymentStatus === "unpaid"
          ? <button className="button button-small" disabled={busy} onClick={() => payForBooking(booking)} type="button">{busy ? "Opening…" : "Pay now"}</button>
          : booking.paymentStatus === "paid" ? <StatusBadge status="paid" /> : "—",
    },
  ];

  return (
    <section className="dashboard-page">
      <PageHeader eyebrow="Customer workspace" title="My bookings" description="Follow each repair from request to payment." />
      <Notice error={noticeError}>{notice}</Notice>
      <Notice error>{error}</Notice>
      <LoadingOrError loading={loading} error="" />
      {!loading && !error && <DataTable columns={columns} emptyTitle="No bookings yet" emptyMessage="When you request a repair, you can follow it here." emptyAction={<Link className="button" href="/services">Browse services</Link>} rows={bookings} />}
      {confirmBooking && (
        <ConfirmDialog
          busy={busy}
          confirmLabel="Cancel request"
          message={`Cancel your request for ${confirmBooking.serviceTitle}?`}
          onCancel={() => setConfirmBooking(null)}
          onConfirm={cancelBooking}
          title="Cancel this repair request?"
        />
      )}
    </section>
  );
}

export function CustomerPaymentsPage() {
  const { loading, error, items } = useDashboardData(["/api/payments/my"]);
  const [downloading, setDownloading] = useState("");
  const [notice, setNotice] = useState("");
  const [noticeError, setNoticeError] = useState(false);
  const payments = items[0] || [];

  async function invoice(payment) {
    setDownloading(payment.bookingId);
    setNotice("");
    setNoticeError(false);
    try {
      await downloadInvoice(payment.bookingId);
      setNotice("Your invoice download has started.");
    } catch (actionError) {
      setNoticeError(true);
      setNotice(actionError.message || "We couldn't download this invoice.");
    } finally {
      setDownloading("");
    }
  }

  const columns = [
    { key: "serviceTitle", label: "Service" },
    { key: "technicianName", label: "Technician" },
    { key: "amount", label: "Amount", render: (payment) => formatMoney(payment.amount, payment.currency?.toUpperCase() || "USD") },
    { key: "transactionId", label: "Transaction ID" },
    { key: "paidAt", label: "Payment date", render: (payment) => formatDate(payment.paidAt) },
    { key: "invoice", label: "Invoice", render: (payment) => <button className="button button-secondary button-small" disabled={downloading === payment.bookingId} onClick={() => invoice(payment)} type="button">{downloading === payment.bookingId ? "Preparing…" : "Download"}</button> },
  ];

  return (
    <section className="dashboard-page">
      <PageHeader eyebrow="Customer workspace" title="Payment history" description="View completed payments and download receipts." />
      <Notice error={noticeError}>{notice}</Notice>
      <Notice error>{error}</Notice>
      <LoadingOrError loading={loading} error="" />
      {!loading && !error && <DataTable columns={columns} emptyTitle="No payments yet" emptyMessage="Once a completed repair is paid, its receipt will appear here." emptyAction={<Link className="button button-secondary" href="/dashboard/customer/bookings">View my bookings</Link>} rows={payments} />}
    </section>
  );
}

export function TechnicianAddServicePage() {
  const { data: session } = authClient.useSession();
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [noticeError, setNoticeError] = useState(false);

  async function save(fields, form) {
    setSaving(true);
    setNotice("");
    setNoticeError(false);
    try {
      const image = fields.imageFile instanceof File && fields.imageFile.size
        ? await uploadServiceImage(fields.imageFile)
        : fields.existingImage;
      if (!image) throw new Error("Choose a service image.");
      await api("/api/services", {
        method: "POST",
        body: { ...fields, image, basePrice: Number(fields.basePrice) },
      });
      form.reset();
      setNotice("Your service is waiting for admin approval.");
    } catch (error) {
      setNoticeError(true);
      setNotice(error.message || "We couldn't submit your service.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="dashboard-page">
      <PageHeader eyebrow="Technician workspace" title="Add a service" description="Create a listing for customers in your service area." />
      <div className="panel dashboard-form-panel">
        <Notice error={noticeError}>{notice}</Notice>
        <DashboardServiceForm onSave={save} saving={saving} user={session?.user} />
      </div>
    </section>
  );
}

export function TechnicianServicesPage() {
  const { loading, error, items, reload } = useDashboardData(["/api/technician/services"]);
  const { data: session } = authClient.useSession();
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [noticeError, setNoticeError] = useState(false);
  const services = items[0] || [];

  async function saveEdit(fields, form) {
    setBusy(true);
    setNotice("");
    setNoticeError(false);
    try {
      const { imageFile, existingImage, ...serviceFields } = fields;
      const image = imageFile instanceof File && imageFile.size ? await uploadServiceImage(imageFile) : existingImage;
      if (!image) throw new Error("Choose a service image.");
      await api(`/api/technician/services/${editing._id}`, {
        method: "PUT",
        body: { ...serviceFields, image, basePrice: Number(serviceFields.basePrice) },
      });
      form.reset();
      setEditing(null);
      setNotice("Service updated and sent back for approval.");
      reload();
    } catch (actionError) {
      setNoticeError(true);
      setNotice(actionError.message || "We couldn't update this service.");
    } finally {
      setBusy(false);
    }
  }

  async function removeService() {
    setBusy(true);
    setNotice("");
    setNoticeError(false);
    try {
      await api(`/api/technician/services/${deleting._id}`, { method: "DELETE" });
      setDeleting(null);
      setNotice("Service deleted.");
      reload();
    } catch (actionError) {
      setNoticeError(true);
      setNotice(actionError.message || "We couldn't delete this service.");
      setDeleting(null);
    } finally {
      setBusy(false);
    }
  }

  async function toggleAvailability(service) {
    setBusy(true);
    setNotice("");
    setNoticeError(false);
    try {
      await api(`/api/technician/services/${service._id}/availability`, {
        method: "PATCH",
        body: { isAvailable: !service.isAvailable },
      });
      setNotice(service.isAvailable ? "Service is now unavailable." : "Service availability updated.");
      reload();
    } catch (actionError) {
      setNoticeError(true);
      setNotice(actionError.message || "We couldn't update availability.");
    } finally {
      setBusy(false);
    }
  }

  const columns = [
    { key: "service", label: "Service", render: (service) => <ServiceTitle service={service} /> },
    { key: "category", label: "Category" },
    { key: "basePrice", label: "Price", render: (service) => formatMoney(service.basePrice) },
    { key: "approvalStatus", label: "Approval", render: (service) => <StatusBadge status={service.approvalStatus} /> },
    { key: "availability", label: "Availability", render: (service) => (
      <button
        aria-pressed={service.isAvailable}
        className={`availability-switch${service.isAvailable ? " active" : ""}`}
        disabled={busy || (!service.isAvailable && service.approvalStatus !== "approved")}
        onClick={() => toggleAvailability(service)}
        type="button"
      >{service.isAvailable ? "Available" : "Unavailable"}</button>
    ) },
    { key: "actions", label: "Actions", render: (service) => <div className="table-actions">
      <button className="button button-secondary button-small" disabled={busy} onClick={() => setEditing(service)} type="button">Edit</button>
      <button className="button button-danger button-small" disabled={busy} onClick={() => setDeleting(service)} type="button">Delete</button>
    </div> },
  ];

  return (
    <section className="dashboard-page">
      <PageHeader eyebrow="Technician workspace" title="My services" description="Edit listings, check approval, and control availability.">
        <Link className="button" href="/dashboard/technician/add-service">Add a service</Link>
      </PageHeader>
      <Notice error={noticeError}>{notice}</Notice>
      <Notice error>{error}</Notice>
      <LoadingOrError loading={loading} error="" />
      {!loading && !error && <DataTable columns={columns} emptyTitle="No service listings yet" emptyMessage="Create your first listing to start receiving repair requests." emptyAction={<Link className="button" href="/dashboard/technician/add-service">Add a service</Link>} rows={services} />}
      {editing && (
        <div className="modal-backdrop" onClick={(event) => {
          if (event.target === event.currentTarget && !busy) setEditing(null);
        }} role="presentation">
          <section aria-labelledby="edit-service-title" aria-modal="true" className="service-edit-modal" role="dialog">
            <header><span className="eyebrow">Service listing</span><h2 id="edit-service-title">Edit service</h2></header>
            <DashboardServiceForm buttonLabel="Save and request approval" onSave={saveEdit} saving={busy} service={editing} user={session?.user} />
            <button className="button button-secondary" disabled={busy} onClick={() => setEditing(null)} type="button">Close</button>
          </section>
        </div>
      )}
      {deleting && (
        <ConfirmDialog
          busy={busy}
          confirmLabel="Delete service"
          message={`Delete "${deleting.title}"? This can't be undone.`}
          onCancel={() => setDeleting(null)}
          onConfirm={removeService}
          title="Delete this service?"
        />
      )}
    </section>
  );
}

export function TechnicianRequestsPage() {
  const { loading, error, items, reload } = useDashboardData(["/api/bookings/technician"]);
  const [filter, setFilter] = useState("all");
  const [busy, setBusy] = useState(false);
  const [completing, setCompleting] = useState(null);
  const [rejecting, setRejecting] = useState(null);
  const [amount, setAmount] = useState("");
  const [notice, setNotice] = useState("");
  const [noticeError, setNoticeError] = useState(false);
  const bookings = items[0] || [];
  const filters = ["all", "requested", "accepted", "in-progress", "completed"];
  const rows = useMemo(() => filter === "all" ? bookings : bookings.filter((booking) => booking.status === filter), [bookings, filter]);

  async function updateStatus(booking, status, finalAmount) {
    setBusy(true);
    setNotice("");
    setNoticeError(false);
    try {
      await api(`/api/bookings/${booking._id}/status`, {
        method: "PATCH",
        body: { status, ...(status === "completed" ? { finalAmount: Number(finalAmount) } : {}) },
      });
      setCompleting(null);
      setRejecting(null);
      setAmount("");
      setNotice(`Request ${status === "in-progress" ? "started" : status}.`);
      reload();
    } catch (actionError) {
      setNoticeError(true);
      setNotice(actionError.message || "We couldn't update this request.");
    } finally {
      setBusy(false);
    }
  }

  const columns = [
    { key: "serviceTitle", label: "Service" },
    { key: "customerName", label: "Customer" },
    { key: "customerPhone", label: "Phone" },
    { key: "address", label: "Address" },
    { key: "preferredDate", label: "Preferred date", render: (booking) => formatDate(booking.preferredDate) },
    { key: "problemDescription", label: "Problem" },
    { key: "status", label: "Status", render: (booking) => <StatusBadge status={booking.status} /> },
    { key: "actions", label: "Actions", render: (booking) => <div className="table-actions">
      {booking.status === "requested" && <>
        <button className="button button-small" disabled={busy} onClick={() => updateStatus(booking, "accepted")} type="button">Accept</button>
        <button className="button button-secondary button-small" disabled={busy} onClick={() => setRejecting(booking)} type="button">Reject</button>
      </>}
      {booking.status === "accepted" && <button className="button button-small" disabled={busy} onClick={() => updateStatus(booking, "in-progress")} type="button">Start repair</button>}
      {booking.status === "in-progress" && <button className="button button-small" disabled={busy} onClick={() => {
        setAmount(String(booking.finalAmount ?? booking.basePrice));
        setCompleting(booking);
      }} type="button">Complete</button>}
      {!["requested", "accepted", "in-progress"].includes(booking.status) && "—"}
    </div> },
  ];

  return (
    <section className="dashboard-page">
      <PageHeader eyebrow="Technician workspace" title="Manage requests" description="Review customer details and move each repair through its valid statuses." />
      <Notice error={noticeError}>{notice}</Notice>
      <Notice error>{error}</Notice>
      <div aria-label="Filter requests by status" className="filter-row">
        {filters.map((value) => <button aria-pressed={filter === value} className={`filter-chip${filter === value ? " active" : ""}`} key={value} onClick={() => setFilter(value)} type="button">{value === "all" ? "All" : value === "in-progress" ? "In Progress" : value}</button>)}
      </div>
      <LoadingOrError loading={loading} error="" />
      {!loading && !error && <DataTable
        columns={columns}
        emptyTitle={bookings.length ? "No requests in this status" : "No repair requests yet"}
        emptyMessage={bookings.length ? "Choose another status filter to see more requests." : "New customer requests will appear here once your service is live."}
        emptyAction={bookings.length
          ? <button className="button button-secondary" onClick={() => setFilter("all")} type="button">Show all requests</button>
          : <Link className="button" href="/dashboard/technician/add-service">Add a service</Link>}
        rows={rows}
      />}
      {rejecting && (
        <ConfirmDialog
          busy={busy}
          confirmLabel="Reject request"
          message={`Reject the repair request for ${rejecting.serviceTitle}?`}
          onCancel={() => setRejecting(null)}
          onConfirm={() => updateStatus(rejecting, "rejected")}
          title="Reject this repair request?"
        />
      )}
      {completing && (
        <ConfirmDialog
          busy={busy}
          confirmLabel="Complete repair"
          message={`Enter the final price for ${completing.serviceTitle}.`}
          onCancel={() => setCompleting(null)}
          onConfirm={() => updateStatus(completing, "completed", amount)}
          title="Complete this repair?"
        >
          <div className="field confirm-amount-field">
            <label htmlFor="final-amount">Final amount (USD)</label>
            <input id="final-amount" min="0.5" onChange={(event) => setAmount(event.target.value)} step="0.01" type="number" value={amount} />
          </div>
        </ConfirmDialog>
      )}
    </section>
  );
}

export function AdminUsersPage() {
  const { loading, error, items, reload } = useDashboardData(["/api/admin/users"]);
  const { data: session } = authClient.useSession();
  const [busyId, setBusyId] = useState("");
  const [notice, setNotice] = useState("");
  const [noticeError, setNoticeError] = useState(false);
  const users = items[0] || [];

  async function changeRole(user, role) {
    setBusyId(String(user._id));
    setNotice("");
    setNoticeError(false);
    try {
      await api(`/api/admin/users/${user._id}/role`, { method: "PATCH", body: { role } });
      setNotice(`Role updated for ${user.name || user.email}.`);
      reload();
    } catch (actionError) {
      setNoticeError(true);
      setNotice(actionError.message || "We couldn't change this user's role.");
    } finally {
      setBusyId("");
    }
  }

  const columns = [
    { key: "user", label: "User", render: (user) => (
      <div className="admin-user-cell">
        {user.image
          ? <img alt="" className="admin-user-photo" loading="lazy" src={user.image} />
          : <span aria-hidden="true" className="admin-user-photo admin-user-initial">{user.name?.trim()?.[0]?.toUpperCase() || "U"}</span>}
        <span className="admin-user-identity">
          <strong>{user.name || "Unnamed user"}</strong>
          <small>{user.email || "No email provided"}</small>
        </span>
      </div>
    ) },
    { key: "role", label: "Role", render: (user) => {
      const ownAccount = String(user._id) === String(session?.user?.id || session?.user?._id);
      return <select aria-label={`Role for ${user.name || user.email}`} disabled={ownAccount || busyId === String(user._id)} onChange={(event) => changeRole(user, event.target.value)} value={user.role || "customer"}>
        {["customer", "technician", "admin"].map((role) => <option key={role} value={role}>{role}</option>)}
      </select>;
    } },
    { key: "createdAt", label: "Joined", render: (user) => formatDate(user.createdAt) },
  ];

  return (
    <section className="dashboard-page">
      <PageHeader eyebrow="Admin workspace" title="Manage users" description="Review account details and assign platform roles." />
      <Notice error={noticeError}>{notice}</Notice>
      <Notice error>{error}</Notice>
      {!loading && !error && <StatsCards items={[
        { label: "Total accounts", value: users.length, icon: "♙" },
        { label: "Technicians", value: users.filter((user) => user.role === "technician").length, icon: "⚒" },
        { label: "Admin team", value: users.filter((user) => user.role === "admin").length, icon: "✓" },
      ]} />}
      <LoadingOrError loading={loading} error="" />
      {!loading && !error && <DataTable columns={columns} emptyMessage="No users found." rows={users} />}
    </section>
  );
}

export function AdminServicesPage() {
  const { loading, error, items, reload } = useDashboardData(["/api/admin/services"]);
  const [filter, setFilter] = useState("pending");
  const [rejecting, setRejecting] = useState(null);
  const [busyId, setBusyId] = useState("");
  const [notice, setNotice] = useState("");
  const [noticeError, setNoticeError] = useState(false);
  const services = items[0] || [];
  const filters = ["pending", "approved", "rejected", "all"];
  const rows = useMemo(() => filter === "all" ? services : services.filter((service) => service.approvalStatus === filter), [filter, services]);

  async function setApproval(service, approvalStatus) {
    setBusyId(String(service._id));
    setNotice("");
    setNoticeError(false);
    try {
      await api(`/api/admin/services/${service._id}/approval`, { method: "PATCH", body: { approvalStatus } });
      setNotice(`Service ${approvalStatus}.`);
      if (approvalStatus === "rejected") setRejecting(null);
      reload();
    } catch (actionError) {
      setNoticeError(true);
      setNotice(actionError.message || "We couldn't update this service.");
    } finally {
      setBusyId("");
    }
  }

  const columns = [
    { key: "service", label: "Service", render: (service) => <ServiceTitle service={service} /> },
    { key: "technicianName", label: "Technician" },
    { key: "category", label: "Category" },
    { key: "basePrice", label: "Price", render: (service) => formatMoney(service.basePrice) },
    { key: "approvalStatus", label: "Approval", render: (service) => <StatusBadge status={service.approvalStatus} /> },
    { key: "actions", label: "Actions", render: (service) => service.approvalStatus === "pending"
      ? <div className="table-actions">
        <button className="button button-small" disabled={busyId === String(service._id)} onClick={() => setApproval(service, "approved")} type="button">Approve</button>
        <button className="button button-secondary button-small" disabled={busyId === String(service._id)} onClick={() => setRejecting(service)} type="button">Reject</button>
      </div>
      : "—" },
  ];

  return (
    <section className="dashboard-page">
      <PageHeader eyebrow="Admin workspace" title="Service approval" description="Review service listings from technicians. Pending services are shown first." />
      <Notice error={noticeError}>{notice}</Notice>
      <Notice error>{error}</Notice>
      <div aria-label="Filter services by approval status" className="filter-row">
        {filters.map((value) => <button aria-pressed={filter === value} className={`filter-chip${filter === value ? " active" : ""}`} key={value} onClick={() => setFilter(value)} type="button">{value === "all" ? "All" : value}</button>)}
      </div>
      <LoadingOrError loading={loading} error="" />
      {!loading && !error && <DataTable
        columns={columns}
        emptyTitle={services.length ? "No services in this status" : "No service listings"}
        emptyMessage={services.length ? "Choose another approval filter." : "Approved services from technicians will appear here for review."}
        emptyAction={services.length
          ? <button className="button button-secondary" onClick={() => setFilter("all")} type="button">Show all services</button>
          : <Link className="button button-secondary" href="/services">Browse public services</Link>}
        rows={rows}
      />}
      {rejecting && (
        <ConfirmDialog
          busy={busyId === String(rejecting._id)}
          confirmLabel="Reject service"
          message={`Reject "${rejecting.title}"? It will not be available to customers.`}
          onCancel={() => setRejecting(null)}
          onConfirm={() => setApproval(rejecting, "rejected")}
          title="Reject this service?"
        />
      )}
    </section>
  );
}

export function AdminBookingsPage() {
  const { loading, error, items } = useDashboardData(["/api/admin/bookings"]);
  const [filter, setFilter] = useState("all");
  const bookings = items[0] || [];
  const filters = ["all", "requested", "accepted", "in-progress", "completed", "rejected", "cancelled"];
  const rows = useMemo(() => filter === "all" ? bookings : bookings.filter((booking) => booking.status === filter), [bookings, filter]);
  const activeBookings = bookings.filter((booking) => ["requested", "accepted", "in-progress"].includes(booking.status)).length;
  const paidBookings = bookings.filter((booking) => booking.paymentStatus === "paid").length;
  const columns = [
    { key: "serviceTitle", label: "Service", render: (booking) => (
      <span className="table-primary">
        <strong>{booking.serviceTitle || "Repair booking"}</strong>
        {booking.serviceMode && <small>{booking.serviceMode}</small>}
      </span>
    ) },
    { key: "customerName", label: "Customer", render: (booking) => (
      <span className="table-person">
        <strong>{booking.customerName || "Customer"}</strong>
        {booking.customerEmail && <small>{booking.customerEmail}</small>}
      </span>
    ) },
    { key: "technicianName", label: "Technician", render: (booking) => (
      <span className="table-person">
        <strong>{booking.technicianName || "Unassigned"}</strong>
        {booking.technicianEmail && <small>{booking.technicianEmail}</small>}
      </span>
    ) },
    { key: "preferredDate", label: "Date", render: (booking) => formatDate(booking.preferredDate) },
    { key: "status", label: "Status", render: (booking) => <StatusBadge status={booking.status} /> },
    { key: "paymentStatus", label: "Payment", render: (booking) => <StatusBadge status={booking.paymentStatus} /> },
    { key: "amount", label: "Amount", render: (booking) => formatMoney(booking.finalAmount ?? booking.basePrice) },
  ];

  return (
    <section className="dashboard-page">
      <PageHeader eyebrow="Admin workspace" title="All bookings" description="Read-only view of repair bookings across the platform." />
      <Notice error>{error}</Notice>
      {!loading && !error && <StatsCards items={[
        { label: "Total bookings", value: bookings.length, icon: "▤" },
        { label: "Active repairs", value: activeBookings, icon: "◷" },
        { label: "Payments received", value: paidBookings, icon: "৳" },
      ]} />}
      <div aria-label="Filter bookings by status" className="filter-row">
        {filters.map((value) => {
          const count = loading ? "—" : value === "all" ? bookings.length : bookings.filter((booking) => booking.status === value).length;
          const label = value === "all" ? "All" : value === "in-progress" ? "In Progress" : value;
          return <button aria-pressed={filter === value} className={`filter-chip${filter === value ? " active" : ""}`} key={value} onClick={() => setFilter(value)} type="button">{label}<span>{count}</span></button>;
        })}
      </div>
      <LoadingOrError loading={loading} error="" />
      {!loading && !error && <DataTable
        columns={columns}
        emptyTitle={bookings.length ? "No bookings in this status" : "No bookings yet"}
        emptyMessage={bookings.length ? "Choose another status to see more bookings." : "Repair bookings will appear here as customers send requests."}
        emptyAction={bookings.length
          ? <button className="button button-secondary" onClick={() => setFilter("all")} type="button">Show all bookings</button>
          : <Link className="button button-secondary" href="/dashboard/admin/services">Review services</Link>}
        rows={rows}
      />}
    </section>
  );
}

export function AdminTransactionsPage() {
  const { loading, error, items } = useDashboardData(["/api/admin/payments"]);
  const result = items[0] || {};
  const payments = result.payments || [];
  const columns = [
    { key: "customerName", label: "Customer" },
    { key: "technicianName", label: "Technician" },
    { key: "serviceTitle", label: "Service" },
    { key: "amount", label: "Amount", render: (payment) => formatMoney(payment.amount, payment.currency?.toUpperCase() || "USD") },
    { key: "transactionId", label: "Transaction ID" },
    { key: "paidAt", label: "Payment date", render: (payment) => formatDate(payment.paidAt) },
  ];
  return (
    <section className="dashboard-page">
      <PageHeader eyebrow="Admin workspace" title="Transactions" description="All verified payments recorded by FixMate." />
      <article className="revenue-card"><span>Total revenue</span><strong>{loading ? "—" : formatMoney(result.totalRevenue)}</strong></article>
      <Notice error>{error}</Notice>
      <LoadingOrError loading={loading} error="" />
      {!loading && !error && <DataTable columns={columns} emptyTitle="No payments recorded" emptyMessage="Verified repair payments will appear here." emptyAction={<Link className="button button-secondary" href="/dashboard/admin/bookings">View bookings</Link>} rows={payments} />}
    </section>
  );
}

export function ProfilePage() {
  const { data: session } = authClient.useSession();
  const user = session?.user;
  const [fields, setFields] = useState(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [noticeError, setNoticeError] = useState(false);

  useEffect(() => {
    if (user) setFields({
      name: user.name || "",
      phone: user.phone || "",
      area: user.area || "",
      bio: user.bio || "",
    });
  }, [user?.id, user?.name, user?.phone, user?.area, user?.bio]);

  function changeField(name, value) {
    setFields((current) => ({ ...current, [name]: value }));
  }

  async function saveProfile(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const photo = new FormData(form).get("photo");
    setSaving(true);
    setNotice("");
    setNoticeError(false);
    try {
      let image;
      if (photo instanceof File && photo.size > 0) {
        const upload = new FormData();
        upload.append("image", photo);
        const response = await fetch("/api/profile/image", { method: "POST", body: upload });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "We couldn't upload your photo.");
        image = result.url;
      }
      const result = await authClient.updateUser({
        ...fields,
        ...(image ? { image } : {}),
      });
      if (result.error) throw new Error(result.error.message);
      setNotice("Your profile has been updated.");
      toast.success("Profile updated.");
    } catch (actionError) {
      setNoticeError(true);
      setNotice(actionError.message || "We couldn't update your profile.");
      toast.error(actionError.message || "We couldn't update your profile.");
    } finally {
      setSaving(false);
    }
  }

  if (!user || !fields) return <LoadingSkeleton variant="compact" />;

  return (
    <section className="dashboard-page">
      <PageHeader eyebrow="Account settings" title="Update profile" description="Keep your contact details and profile photo up to date." />
      <div className="panel dashboard-form-panel">
        <Notice error={noticeError}>{notice}</Notice>
        <form className="dashboard-service-form" onSubmit={saveProfile}>
          <div className="dashboard-form-grid">
            <div className="field"><label htmlFor="profile-name">Name</label><input autoComplete="name" id="profile-name" maxLength={100} minLength={2} onChange={(event) => changeField("name", event.target.value)} required value={fields.name} /></div>
            <div className="field"><label htmlFor="profile-phone">Phone</label><input autoComplete="tel" id="profile-phone" maxLength={20} onChange={(event) => changeField("phone", event.target.value)} type="tel" value={fields.phone} /></div>
            <div className="field"><label htmlFor="profile-area">Area</label><input autoComplete="address-level2" id="profile-area" maxLength={120} onChange={(event) => changeField("area", event.target.value)} value={fields.area} /></div>
            <div className="field"><label htmlFor="profile-email">Email (read-only)</label><input id="profile-email" readOnly value={user.email || ""} /></div>
            <div className="field dashboard-form-full"><label htmlFor="profile-bio">Bio</label><textarea id="profile-bio" maxLength={500} onChange={(event) => changeField("bio", event.target.value)} value={fields.bio} /></div>
            <div className="field"><label htmlFor="profile-role">Role (read-only)</label><input id="profile-role" readOnly value={user.role || "customer"} /></div>
            <div className="field"><label htmlFor="profile-photo">Profile photo</label><input accept="image/jpeg,image/png,image/webp" className="service-image-input" id="profile-photo" name="photo" type="file" /><small>JPEG, PNG or WebP · up to 5 MB</small></div>
          </div>
          <button className="button" disabled={saving} type="submit">{saving ? "Saving profile…" : "Save profile"}</button>
        </form>
      </div>
    </section>
  );
}
