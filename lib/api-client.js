import { authClient } from "./auth-client";
import { toast } from "sonner";

function mutationMessage(method, path) {
  if (path.includes("/create-checkout-session")) return "Opening secure checkout…";
  if (path.includes("/cancel")) return "Request cancelled.";
  if (path.includes("/approval")) return "Service approval updated.";
  if (path.includes("/availability")) return "Availability updated.";
  if (path.includes("/status")) return "Request status updated.";
  if (path.includes("/role")) return "User role updated.";
  if (method === "DELETE") return "Deleted successfully.";
  if (path === "/api/bookings") return "Repair request submitted.";
  if (path === "/api/services") return "Service submitted for review.";
  if (method === "PUT") return "Changes saved.";
  return "Update saved.";
}

export async function api(path, { method = "GET", body, successMessage } = {}) {
  const verb = method.toUpperCase();
  try {
    const { data } = await authClient.token();
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}${path}`, {
      method: verb,
      headers: { ...(data?.token && { Authorization: `Bearer ${data.token}` }), ...(body && { "Content-Type": "application/json" }) },
      body: body && JSON.stringify(body),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || `Request failed (${res.status}).`);
    if (verb !== "GET") toast.success(successMessage || mutationMessage(verb, path));
    return json;
  } catch (error) {
    toast.error(error.message || "The request failed. Please try again.");
    throw error;
  }
}

export async function downloadInvoice(bookingId) {
  try {
    const { data } = await authClient.token();
    const id = encodeURIComponent(String(bookingId));
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/payments/${id}/invoice`, {
      headers: { ...(data?.token && { Authorization: `Bearer ${data.token}` }) },
    });
    if (!res.ok) {
      const json = await res.json();
      throw new Error(json.message || "Invoice download failed");
    }

    const url = URL.createObjectURL(await res.blob());
    const link = document.createElement("a");
    link.href = url;
    link.download = `fixmate-invoice-${id}.pdf`;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast.success("Invoice download started.");
  } catch (error) {
    toast.error(error.message || "We couldn't download the invoice.");
    throw error;
  }
}

export async function uploadServiceImage(file) {
  try {
    const body = new FormData();
    body.append("image", file);
    const res = await fetch("/api/service-image", { method: "POST", body });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || "Service image upload failed.");
    toast.success("Service image uploaded.");
    return json.url;
  } catch (error) {
    toast.error(error.message || "We couldn't upload the service image.");
    throw error;
  }
}
