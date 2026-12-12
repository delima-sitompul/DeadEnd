import type { Dict } from "@/lib/i18n";
import type { Checked } from "@/lib/schema";

/** The AI's translation of a quote in another language, shown under the original and labelled as such. */
export function Translation({ c, t }: { c: Checked; t: Dict }) {
  const tr = c.quote_translation?.trim();
  const norm = (x: string) => x.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
  if (!tr || norm(tr) === norm(c.quote)) return null;
  return (
    <span className="mt-1.5 block text-sm leading-6 text-ink/80" title={t.translationHint}>
      <span className="mr-1 rounded bg-sky/40 px-1.5 py-0.5 text-[11px] font-bold text-ink">{t.translationLabel}</span>
      <span dir="auto">{tr}</span>
    </span>
  );
}
