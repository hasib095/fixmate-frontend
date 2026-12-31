import { authClient } from "./auth-client";
export async function api(path, { method = "GET", body } = {}) {
  const { data } = await authClient.token();
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}${path}`, {
    method,
    headers: { ...(data?.token && { Authorization: `Bearer ${data.token}` }), ...(body && { "Content-Type": "application/json" }) },
    body: body && JSON.stringify(body),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message);
  return json;
}
