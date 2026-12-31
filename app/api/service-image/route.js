import { auth } from "@/lib/auth";
import { ImageUploadError, uploadImageFromRequest } from "@/lib/imgbb-upload";

export async function POST(request) {
  const session = await auth.api.getSession({
    headers: request.headers,
    query: { disableCookieCache: true },
  });
  if (!session) return Response.json({ message: "Sign in to upload a service image." }, { status: 401 });
  if (session.user.role !== "technician")
    return Response.json({ message: "Only technicians can upload service images." }, { status: 403 });

  try {
    const url = await uploadImageFromRequest(request);
    return Response.json({ url });
  } catch (error) {
    if (error instanceof ImageUploadError)
      return Response.json({ message: error.message }, { status: error.status });
    throw error;
  }
}
