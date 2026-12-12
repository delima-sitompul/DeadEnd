import { z } from "zod";
import { AiError, isMock } from "./ai";

export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // Vercel functions accept 4.5 MB request bodies
export const ACCEPTED_TYPES = ["application/pdf", "image/jpeg", "image/png", "image/webp"] as const;

export const PagesSchema = z
  .array(z.object({ page: z.number().int().min(1).max(200), text: z.string().max(40_000) }))
  .min(1)
  .max(40);

const STATUS: Record<AiError["code"], number> = {
  no_key: 503,
  rate_limit: 429,
  bad_output: 502,
  blocked: 422,
  upstream: 502,
};

export function fail(code: string, message: string, status = 400) {
  return Response.json({ error: code, message }, { status });
}

export function handleError(e: unknown) {
  if (e instanceof AiError) {
    return Response.json(
      { error: e.code, message: e.message, retry_after: e.retryAfter ?? null },
      { status: STATUS[e.code], headers: e.retryAfter ? { "retry-after": String(e.retryAfter) } : undefined },
    );
  }
  console.error("Unexpected error", e instanceof Error ? e.message : e);
  return fail("server", "Something went wrong on the server. Try again.", 500);
}

export const mockFlag = () => ({ simulated: isMock() });
