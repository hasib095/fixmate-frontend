import "server-only";

const maxImageSize = 5 * 1024 * 1024;
const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

export class ImageUploadError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export async function uploadImageFromRequest(request) {
  const apiKey = process.env.IMGBB_API_KEY;
  if (!apiKey) throw new ImageUploadError(503, "Image uploads are not configured.");

  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > maxImageSize + 64 * 1024)
    throw new ImageUploadError(413, "Choose an image smaller than 5 MB.");

  let form;
  try {
    form = await request.formData();
  } catch {
    throw new ImageUploadError(400, "Choose a valid image file.");
  }

  const image = form.get("image");
  if (!(image instanceof File) || image.size === 0)
    throw new ImageUploadError(400, "Choose an image file to upload.");
  if (!allowedTypes.has(image.type))
    throw new ImageUploadError(415, "Use a JPEG, PNG, or WebP image.");
  if (image.size > maxImageSize)
    throw new ImageUploadError(413, "Choose an image smaller than 5 MB.");

  const upload = new FormData();
  upload.append("image", image, "fixmate-image");

  let response;
  try {
    response = await fetch(`https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`, {
      method: "POST",
      body: upload,
      cache: "no-store",
    });
  } catch {
    throw new ImageUploadError(502, "The image upload service is unavailable. Please try again.");
  }

  let result;
  try {
    result = await response.json();
  } catch {
    throw new ImageUploadError(502, "The image upload service returned an invalid response.");
  }

  const url = result?.data?.display_url || result?.data?.url;
  if (!response.ok || !result?.success || typeof url !== "string" || !url.startsWith("https://"))
    throw new ImageUploadError(502, "The image could not be uploaded. Check your ImgBB API key and try again.");

  return url;
}
