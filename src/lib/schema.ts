import { z } from "zod";

export const LANGUAGES = {
  en: { label: "English", speech: "en-US", promptName: "English" },
  hi: { label: "हिन्दी (Hindi)", speech: "hi-IN", promptName: "Hindi" },
  es: { label: "Español (Spanish)", speech: "es-ES", promptName: "Spanish" },
  fr: { label: "Français (French)", speech: "fr-FR", promptName: "French" },
  id: { label: "Bahasa Indonesia", speech: "id-ID", promptName: "Indonesian (Bahasa Indonesia)" },
  pt: { label: "Português (Portuguese)", speech: "pt-BR", promptName: "Portuguese" },
  ar: { label: "العربية (Arabic)", speech: "ar-SA", promptName: "Arabic" },
  zh: { label: "中文 (Chinese)", speech: "zh-CN", promptName: "Simplified Chinese" },
} as const;

export type Lang = keyof typeof LANGUAGES;
export const isLang = (v: unknown): v is Lang => typeof v === "string" && v in LANGUAGES;

/* ---------- Step 1: reading (transcription) ---------- */

export const ReadResultSchema = z.object({
  readable: z
    .boolean()
    .describe("false when most of the text cannot be read (blurry, cropped, dark, not a document)"),
  quality_note: z
    .string()
    .describe("One short sentence about legibility, e.g. 'Clear' or 'Bottom of the page is cut off'"),
  pages: z
    .array(
      z.object({
        page: z.number().int().describe("Page number, starting at 1"),
        text: z.string().describe("Full text of the page, exactly as written, with line breaks"),
      }),
    )
    .describe("One entry per page, in order"),
});
export type ReadResult = z.infer<typeof ReadResultSchema>;

export type Page = { page: number; text: string };

/* ---------- Step 2: explaining ---------- */

export const FACT_KINDS = ["deadline", "amount", "obligation", "consequence"] as const;
export type FactKind = (typeof FACT_KINDS)[number];

const quoteFields = {
  quote: z
    .string()
    .describe(
      "Exact words copied from the document text that support this item: one contiguous span, 4 to 30 words, never paraphrased or translated",
    ),
  page: z.number().int().describe("Page number where the quote appears"),
  quote_translation: z
    .string()
    .nullable()
    .optional()
    .describe(
      "The quote translated into the reader's language, faithfully and completely. null when the document is already in the reader's language",
    ),
};

export const ExplainResultSchema = z.object({
  doc_title: z.string().describe("Short title of the document, in the reader's language"),
  doc_kind: z.string().describe("What kind of document this is, in a few words, in the reader's language"),
  summary: z
    .array(z.string())
    .describe("3 to 6 plain-language sentences explaining what the document is and what it means for the reader"),
  simple_summary: z
    .array(z.string())
    .describe("The same ideas as 3 to 6 very short sentences of at most 10 words each, for low-literacy readers"),
  key_facts: z
    .array(
      z.object({
        kind: z.enum(FACT_KINDS),
        label: z.string().describe("What this fact is about, 2 to 6 words, in the reader's language"),
        value: z.string().describe("The fact in plain words, in the reader's language"),
        date: z
          .string()
          .nullable()
          .describe("For deadlines: the date as YYYY-MM-DD only if the document gives day, month and year; otherwise null"),
        amount: z
          .number()
          .nullable()
          .describe("For amounts: the number exactly as in the document (no currency conversion); otherwise null"),
        currency: z.string().nullable().describe("Currency code such as IDR or USD when amount is set; otherwise null"),
        ...quoteFields,
      }),
    )
    .describe("Deadlines, amounts of money, obligations of the reader, and consequences of not complying"),
  checklist: z
    .array(
      z.object({
        task: z.string().describe("One next step the reader must do, starting with a verb, in the reader's language"),
        due: z
          .string()
          .nullable()
          .describe("YYYY-MM-DD if the document gives a full date for this step; otherwise null"),
        ...quoteFields,
      }),
    )
    .describe("Ordered next steps for the reader"),
  risks: z
    .array(
      z.object({
        title: z.string().describe("Short name of the risky term, in the reader's language"),
        why: z
          .string()
          .describe("Why it is unusual, one-sided or costly for the reader, in plain words, in the reader's language"),
        level: z.enum(["high", "medium"]),
        ...quoteFields,
      }),
    )
    .describe("Terms that are unusual, one-sided or risky for the reader"),
  file_rules: z
    .array(
      z.object({
        document: z.string().describe("The file the reader must submit, e.g. 'Passport photo', in the reader's language"),
        formats: z
          .array(z.string())
          .describe("Allowed file types as lowercase extensions exactly as the document names them, e.g. ['jpg'] or ['pdf']; empty if not stated"),
        max_kb: z
          .number()
          .nullable()
          .describe("Largest allowed size in kilobytes if the document states one (2 MB = 2048); otherwise null"),
        other: z
          .string()
          .nullable()
          .describe("Other conditions on this file that software cannot check (size in cm, signed, legalised, word count), in the reader's language; otherwise null"),
        ...quoteFields,
      }),
    )
    .describe("Rules for each file the reader must upload or submit, only when the document states a format, a size or another condition"),
  ask_a_professional: z
    .string()
    .describe("One or two sentences on when the reader should ask the issuing office or a professional, in the reader's language"),
});
export type ExplainResult = z.infer<typeof ExplainResultSchema>;

/* ---------- Step 3: chat ---------- */

export const ChatResultSchema = z.object({
  found: z.boolean().describe("true only if the document itself answers the question"),
  answer: z.string().describe("The answer in plain words, in the reader's language. Empty if found is false"),
  quotes: z
    .array(z.object(quoteFields))
    .describe("1 to 3 exact quotes from the document that the answer is based on. Empty if found is false"),
});
export type ChatResult = z.infer<typeof ChatResultSchema>;

/* ---------- Bonus: compare two versions ---------- */

export const CompareResultSchema = z.object({
  summary: z.string().describe("Two or three plain sentences on what changed overall and what it means for the reader, in the reader's language"),
  changes: z
    .array(
      z.object({
        kind: z.enum(["added", "removed", "changed"]),
        topic: z.string().describe("What the change is about, 2 to 6 words, in the reader's language"),
        what_changed: z.string().describe("The change in plain words, with the old and new values, in the reader's language"),
        why_it_matters: z.string().describe("Why this matters to the reader, one sentence, in the reader's language"),
        better_or_worse: z.enum(["better", "worse", "neutral"]).describe("For the reader: is the new version better, worse or neither"),
        old_quote: z.string().nullable().describe("Exact words from the OLD version (contiguous, 4 to 30 words); null only when kind is added"),
        old_page: z.number().int().nullable(),
        old_quote_translation: z
    .string()
    .nullable()
    .optional()
    .describe(
      "The quote translated into the reader's language, faithfully and completely. null when the document is already in the reader's language",
    ),
        new_quote: z.string().nullable().describe("Exact words from the NEW version (contiguous, 4 to 30 words); null only when kind is removed"),
        new_page: z.number().int().nullable(),
        new_quote_translation: z
    .string()
    .nullable()
    .optional()
    .describe(
      "The quote translated into the reader's language, faithfully and completely. null when the document is already in the reader's language",
    ),
      }),
    )
    .describe("Every change in meaning between the versions (dates, amounts, rules, rights, duties); ignore pure wording or layout changes"),
});
export type CompareResult = z.infer<typeof CompareResultSchema>;

/* ---------- What the browser receives (after code checks) ---------- */

export type Span = { page: number; start: number; end: number };
export type Checked = {
  quote: string;
  page: number;
  span: Span | null;
  verified: boolean;
  /** AI translation of the quote into the reader's language; not checked by code, labelled as such */
  quote_translation?: string | null;
};

export type Fact = Checked & {
  kind: FactKind;
  label: string;
  value: string;
  date: string | null;
  amount: number | null;
  currency: string | null;
};
export type Step = Checked & { task: string; due: string | null };
export type Risk = Checked & { title: string; why: string; level: "high" | "medium" };
export type FileRule = Checked & { document: string; formats: string[]; max_kb: number | null; other: string | null };

export type Explained = {
  lang: Lang;
  doc_title: string;
  doc_kind: string;
  summary: string[];
  simple_summary: string[];
  key_facts: Fact[];
  checklist: Step[];
  risks: Risk[];
  file_rules: FileRule[];
  ask_a_professional: string;
  dropped: number;
};

export type Change = {
  kind: "added" | "removed" | "changed";
  topic: string;
  what_changed: string;
  why_it_matters: string;
  better_or_worse: "better" | "worse" | "neutral";
  old: Checked | null;
  new: Checked | null;
};
export type Compared = { lang: Lang; summary: string; changes: Change[]; dropped: number };

export type ChatAnswer = {
  found: boolean;
  answer: string;
  quotes: Checked[];
};

/** JSON schema for Gemini's responseJsonSchema (zod 4 built-in, without the $schema key). */
export function toGeminiSchema(schema: z.ZodType): Record<string, unknown> {
  const json = z.toJSONSchema(schema, { target: "draft-2020-12" }) as Record<string, unknown>;
  delete json.$schema;
  return simplify(json) as Record<string, unknown>;
}

/** Keeps to the JSON Schema subset Gemini documents: nullable types become anyOf, huge integer bounds are dropped. */
function simplify(node: unknown): unknown {
  if (Array.isArray(node)) return node.map(simplify);
  if (!node || typeof node !== "object") return node;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(node)) {
    if ((k === "minimum" || k === "maximum") && typeof v === "number" && Math.abs(v) > 1e9) continue;
    out[k] = simplify(v);
  }
  if (Array.isArray(out.type)) {
    const { type, description, ...rest } = out;
    return {
      ...(description ? { description } : {}),
      anyOf: (type as string[]).map((t) => (t === "null" ? { type: "null" } : { type: t, ...rest })),
    };
  }
  return out;
}
