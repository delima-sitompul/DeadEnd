import { z } from "zod";
import { explainDocument } from "@/lib/ai";
import { PagesSchema, fail, handleError, mockFlag } from "@/lib/http";
import { isLang, type Lang } from "@/lib/schema";
import { checkExplained } from "@/lib/verify";

export const maxDuration = 180;

const Body = z.object({ pages: PagesSchema, lang: z.string().refine(isLang) });

/** Explains the transcribed text in the reader's language, then checks every quote, date and amount in code. */
export async function POST(request: Request) {
  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success) return fail("invalid", "The document text or language is missing.");
  const { pages } = body.data;
  const lang = body.data.lang as Lang;
  try {
    const raw = await explainDocument(pages, lang);
    return Response.json({ ...checkExplained(raw, pages, lang), ...mockFlag() });
  } catch (e) {
    return handleError(e);
  }
}
