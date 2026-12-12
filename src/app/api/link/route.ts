import { z } from "zod";
import { readDocument } from "@/lib/ai";
import { LinkError, fetchDocument } from "@/lib/fetch-url";
import { fail, handleError, mockFlag } from "@/lib/http";

export const maxDuration = 180;

const Body = z.object({ url: z.string().trim().min(8).max(2000) });

/** Reads a document from a link: web pages are turned into text in code; PDFs and images are read by the AI. */
export async function POST(request: Request) {
  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success) return fail("bad_url", "Paste a full link that starts with https://");
  try {
    const doc = await fetchDocument(body.data.url);
    if (doc.kind === "text") {
      return Response.json({ readable: true, quality_note: "Text taken from the web page", pages: doc.pages, source: doc.finalUrl, ...mockFlag() });
    }
    const result = await readDocument({ mimeType: doc.mimeType, base64: doc.base64 }, 1);
    return Response.json({ ...result, source: doc.finalUrl, ...mockFlag() });
  } catch (e) {
    if (e instanceof LinkError) return fail(e.code, e.message, e.code === "too_big" ? 413 : 422);
    return handleError(e);
  }
}
