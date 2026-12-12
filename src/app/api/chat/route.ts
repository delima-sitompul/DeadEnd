import { z } from "zod";
import { askDocument } from "@/lib/ai";
import { PagesSchema, fail, handleError, mockFlag } from "@/lib/http";
import { isLang, type Lang } from "@/lib/schema";
import { checkChat } from "@/lib/verify";

export const maxDuration = 180;

const Body = z.object({
  pages: PagesSchema,
  lang: z.string().refine(isLang),
  question: z.string().trim().min(2).max(500),
});

/** Answers a question from the document only. An answer without a verified quote becomes "the document doesn't say". */
export async function POST(request: Request) {
  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success) return fail("invalid", "Write a question of 2 to 500 characters.");
  const { pages, question } = body.data;
  const lang = body.data.lang as Lang;
  try {
    const raw = await askDocument(pages, question, lang);
    return Response.json({ ...checkChat(raw, pages, lang), ...mockFlag() });
  } catch (e) {
    return handleError(e);
  }
}
