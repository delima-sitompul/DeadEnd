import { readDocument } from "@/lib/ai";
import { ACCEPTED_TYPES, MAX_UPLOAD_BYTES, fail, handleError, mockFlag } from "@/lib/http";

export const maxDuration = 180;

/** Reads (transcribes) one uploaded file: a PDF, or a photo of one page. Nothing is stored. */
export async function POST(request: Request) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail("invalid", "Send the file as form data.");
  }
  const file = form.get("file");
  const firstPage = Math.max(1, Math.min(200, Number(form.get("firstPage") ?? 1) || 1));
  if (!(file instanceof File)) return fail("invalid", "No file was sent.");
  if (!ACCEPTED_TYPES.includes(file.type as (typeof ACCEPTED_TYPES)[number])) {
    return fail("file_type", "Use a PDF, JPG, PNG or WebP file.", 415);
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return fail("file_size", "This file is larger than 4 MB. Upload fewer pages or a smaller photo.", 413);
  }
  try {
    const base64 = Buffer.from(await file.arrayBuffer()).toString("base64");
    const result = await readDocument({ mimeType: file.type, base64 }, firstPage);
    return Response.json({ ...result, ...mockFlag() });
  } catch (e) {
    return handleError(e);
  }
}
