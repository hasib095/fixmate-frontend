import { redirect } from "next/navigation";

export default async function SuccessPage({ searchParams }) {
  const { session_id: sessionId } = await searchParams;
  if (typeof sessionId !== "string" || !sessionId) redirect("/dashboard");
  redirect(`/payment/success?session_id=${encodeURIComponent(sessionId)}`);
}