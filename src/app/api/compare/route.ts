import { z } from "zod";
import { compareDocuments } from "@/lib/ai";
import { PagesSchema, fail, handleError, mockFlag } from "@/lib/http";
import { isLang, type Lang } from "@/lib/schema";
import { checkCompare } from "@/lib/verify";

export const maxDuration = 180;

const Body = z.object({ oldPages: PagesSchema, newPages: PagesSchema, lang: z.string().refine(isLang) });

/** Bonus: compares two versions of a document; a change is shown only if its quotes are found in both versions. */
export async function POST(request: Request) {
  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success) return fail("invalid", "Both versions of the document are needed.");
  const { oldPages, newPages } = body.data;
  const lang = body.data.lang as Lang;
  try {
    const raw = await compareDocuments(oldPages, newPages, lang);
    return Response.json({ ...checkCompare(raw, oldPages, newPages, lang), ...mockFlag() });
  } catch (e) {
    return handleError(e);
  }
}
