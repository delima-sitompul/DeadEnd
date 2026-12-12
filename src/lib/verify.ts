import type {
  Change,
  CompareResult,
  Compared,
  ChatAnswer,
  ChatResult,
  Checked,
  Explained,
  ExplainResult,
  Lang,
  Page,
  Span,
} from "./schema";

/**
 * Code-side checks on what the model returns.
 * The model is never trusted to quote correctly: every quote is searched for in the
 * transcript. Items whose quote cannot be found are dropped, and dates or amounts that
 * do not appear in their own quote are removed.
 */

type Token = { norm: string; start: number; end: number };

const QUOTES = /[‘’‚‛′`´]/g;
const DQUOTES = /[“”„‟″]/g;
const DASHES = /[‐-―−]/g;

export function normalizeWord(w: string): string {
  return w
    .normalize("NFKC")
    .replace(/­/g, "")
    .replace(QUOTES, "'")
    .replace(DQUOTES, '"')
    .replace(DASHES, "-")
    .toLowerCase()
    .replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
}

export function tokenize(text: string): Token[] {
  const out: Token[] = [];
  for (const m of text.matchAll(/\S+/g)) {
    const norm = normalizeWord(m[0]);
    if (norm) out.push({ norm, start: m.index!, end: m.index! + m[0].length });
  }
  return out;
}

export type Located = { span: Span; exact: boolean; text: string };

/** Find a quote in the pages. Exact word-sequence match first, then a close match (>= 85% of words, same length). */
export function locateQuote(quote: string, pages: Page[], hintPage?: number): Located | null {
  const q = tokenize(quote).map((t) => t.norm);
  if (q.length < 2) return null;

  const ordered = [...pages].sort((a, b) =>
    a.page === hintPage ? -1 : b.page === hintPage ? 1 : a.page - b.page,
  );

  // exact
  for (const p of ordered) {
    const toks = tokenize(p.text);
    for (let i = 0; i + q.length <= toks.length; i++) {
      let ok = true;
      for (let j = 0; j < q.length; j++) {
        if (toks[i + j].norm !== q[j]) {
          ok = false;
          break;
        }
      }
      if (ok) return found(p, toks, i, q.length, true);
    }
  }

  // close (the model fixed a typo or dropped a word); windows of the same length, words compared in order
  if (q.length < 4) return null;
  const qNumbers = q.filter((w) => /\d/.test(w));
  let best: { p: Page; toks: Token[]; i: number; len: number; score: number } | null = null;
  for (const p of ordered) {
    const toks = tokenize(p.text);
    for (const len of [q.length, q.length - 1, q.length + 1]) {
      if (len < 2) continue;
      for (let i = 0; i + len <= toks.length; i++) {
        const window = toks.slice(i, i + len).map((t) => t.norm);
        // a close match may differ in small words, never in a number
        if (qNumbers.some((n) => !window.includes(n))) continue;
        const score = lcs(q, window) / Math.max(q.length, len);
        if (!best || score > best.score) best = { p, toks, i, len, score };
      }
    }
  }
  if (best && best.score >= 0.85) return found(best.p, best.toks, best.i, best.len, false);
  return null;
}

function found(p: Page, toks: Token[], i: number, len: number, exact: boolean): Located {
  const start = toks[i].start;
  const end = toks[i + len - 1].end;
  return { span: { page: p.page, start, end }, exact, text: p.text.slice(start, end) };
}

function lcs(a: string[], b: string[]): number {
  const dp = new Array(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    let prev = 0;
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j];
      dp[j] = a[i - 1] === b[j - 1] ? prev + 1 : Math.max(dp[j], dp[j - 1]);
      prev = tmp;
    }
  }
  return dp[b.length];
}

export function check(quote: string, page: number, pages: Page[]): Checked {
  const loc = locateQuote(quote, pages, page);
  if (!loc) return { quote, page, span: null, verified: false };
  // Always show the document's own words, not the model's version.
  return { quote: loc.text, page: loc.span.page, span: loc.span, verified: true };
}

const digits = (s: string) => s.replace(/\D/g, "");

/** An amount is kept only if its digits appear in the quote (e.g. 2500000 in "Rp2.500.000"). */
export function amountInQuote(amount: number, quote: string): boolean {
  if (!Number.isFinite(amount)) return false;
  const whole = digits(String(Math.round(amount)));
  const q = digits(quote);
  if (!whole) return false;
  if (q.includes(whole)) return true;
  // "Rp 2,5 juta" style: accept when the leading digits match and the quote names a magnitude word
  const lead = whole.replace(/0+$/, "");
  return lead.length > 0 && q.includes(lead) && /juta|ribu|miliar|million|thousand|billion/i.test(quote);
}

/** A date is kept only if it is a real calendar date and its day and year appear in the quote. */
export function dateInQuote(iso: string, quote: string): boolean {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return false;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return false;
  if (y < 2000 || y > 2100) return false;
  const nums = (quote.match(/\d+/g) ?? []).map(Number);
  return nums.includes(y) && nums.includes(d);
}

export function checkExplained(raw: ExplainResult, pages: Page[], lang: Lang): Explained {
  let dropped = 0;
  const keep = <T extends { verified: boolean }>(x: T) => {
    if (!x.verified) dropped++;
    return x.verified;
  };

  const key_facts = raw.key_facts
    .map((f) => {
      const c = check(f.quote, f.page, pages);
      const amount = f.amount !== null && amountInQuote(f.amount, c.quote) ? f.amount : null;
      const date = f.date && dateInQuote(f.date, c.quote) ? f.date : null;
      return { ...f, ...c, amount, currency: amount === null ? null : f.currency, date };
    })
    .filter(keep);

  const checklist = raw.checklist
    .map((s) => {
      const c = check(s.quote, s.page, pages);
      return { ...s, ...c, due: s.due && dateInQuote(s.due, c.quote) ? s.due : null };
    })
    .filter(keep);

  const risks = raw.risks.map((r) => ({ ...r, ...check(r.quote, r.page, pages) })).filter(keep);

  const file_rules = (raw.file_rules ?? [])
    .map((f) => {
      const c = check(f.quote, f.page, pages);
      const formats = f.formats
        .map((x) => x.toLowerCase().replace(/^\./, "").trim())
        .filter((x) => x && formatInQuote(x, c.quote));
      const max_kb = f.max_kb !== null && sizeInQuote(f.max_kb, c.quote) ? f.max_kb : null;
      return { ...f, ...c, formats: [...new Set(formats)], max_kb };
    })
    .filter(keep)
    .filter((f) => f.formats.length > 0 || f.max_kb !== null || f.other);

  return {
    lang,
    doc_title: raw.doc_title,
    doc_kind: raw.doc_kind,
    summary: raw.summary,
    simple_summary: raw.simple_summary,
    key_facts,
    checklist,
    risks,
    file_rules,
    ask_a_professional: raw.ask_a_professional,
    dropped,
  };
}

const FORMAT_ALIASES: Record<string, string[]> = {
  jpg: ["jpg", "jpeg"],
  jpeg: ["jpg", "jpeg"],
  doc: ["doc", "word"],
  docx: ["docx", "word"],
};

/** A file type is kept only if the quote names it (JPG, .pdf, "Word"...). */
export function formatInQuote(format: string, quote: string): boolean {
  const q = quote.toLowerCase();
  return (FORMAT_ALIASES[format] ?? [format]).some((f) => new RegExp(`(^|[^a-z])\\.?${f}([^a-z]|$)`).test(q));
}

/** A size limit is kept only if its number appears in the quote, in KB or in MB. */
export function sizeInQuote(maxKb: number, quote: string): boolean {
  if (!Number.isFinite(maxKb) || maxKb <= 0) return false;
  const nums = (quote.replace(/(\d),(\d)/g, "$1.$2").match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
  const mb = /\bmb\b|megabyte/i.test(quote);
  const kb = /\bkb\b|kilobyte/i.test(quote);
  return nums.some(
    (n) => (kb && Math.abs(n - maxKb) < 1) || (mb && (Math.abs(n * 1024 - maxKb) < 2 || Math.abs(n * 1000 - maxKb) < 2)),
  );
}

export type FileCheck = { ok: boolean; problems: string[] };

/** Checks a reader's own file against a rule, in the browser: type and size only. */
export function checkFileAgainstRule(file: { name: string; size: number }, rule: { formats: string[]; max_kb: number | null }): FileCheck {
  const problems: string[] = [];
  const ext = (file.name.split(".").pop() ?? "").toLowerCase();
  if (rule.formats.length) {
    const allowed = rule.formats.flatMap((f) => FORMAT_ALIASES[f] ?? [f]);
    if (!allowed.includes(ext)) problems.push(`This is a .${ext || "?"} file. The document asks for ${rule.formats.map((f) => f.toUpperCase()).join(" or ")}.`);
  }
  if (rule.max_kb !== null) {
    const kb = file.size / 1024;
    if (kb > rule.max_kb) problems.push(`This file is ${formatKb(kb)}. The limit is ${formatKb(rule.max_kb)}, so it is ${formatKb(kb - rule.max_kb)} too big.`);
  }
  return { ok: problems.length === 0, problems };
}

export function formatKb(kb: number): string {
  return kb >= 1024 ? `${(kb / 1024).toFixed(1).replace(/\.0$/, "")} MB` : `${Math.round(kb)} KB`;
}

/**
 * A change is shown only if its "before" quote is really in the old version and its "after" quote
 * is really in the new one (an added rule needs only "after", a removed one only "before").
 */
const EASTERN_DIGITS = /[\u0660-\u0669\u06F0-\u06F9]/g;
const westernDigits = (s: string) =>
  s.replace(EASTERN_DIGITS, (d) => String((d.charCodeAt(0) & 0xf) % 10));

/** Day + year pairs written as "28 February 2027", "February 28, 2027" or "28 Februari 2027". */
function datePairs(text: string): string[] {
  const t = westernDigits(text);
  const out: string[] = [];
  for (const m of t.matchAll(/\b(\d{1,2})\.?\s+\p{L}+\.?,?\s+(\d{4})\b/gu)) out.push(`${+m[1]}/${m[2]}`);
  for (const m of t.matchAll(/\p{L}+\.?\s+(\d{1,2}),?\s+(\d{4})\b/gu)) out.push(`${+m[1]}/${m[2]}`);
  return out;
}

/** Large amounts (4+ digits, not a year), with separators removed. */
function bigNumbers(text: string): string[] {
  return (westernDigits(text).match(/\d[\d.,\u00a0 ]*\d/g) ?? [])
    .map((n) => n.replace(/[.,\u00a0 ]/g, ""))
    .filter((n) => n.length >= 4 && !(n.length === 4 && +n >= 1900 && +n <= 2100));
}

/** True when every date and large amount in the AI's sentence also appears in one of the quotes. */
export function proseMatchesQuotes(prose: string, quotes: string[]): boolean {
  if (!prose) return true;
  const qDates = new Set(quotes.flatMap(datePairs));
  const qNums = new Set(quotes.flatMap(bigNumbers));
  return datePairs(prose).every((d) => qDates.has(d)) && bigNumbers(prose).every((n) => qNums.has(n));
}

export function checkCompare(raw: CompareResult, oldPages: Page[], newPages: Page[], lang: Lang): Compared {
  let dropped = 0;
  const changes: Change[] = [];
  for (const c of raw.changes) {
    const before = c.old_quote
      ? { ...check(c.old_quote, c.old_page ?? 1, oldPages), quote_translation: c.old_quote_translation ?? null }
      : null;
    const after = c.new_quote
      ? { ...check(c.new_quote, c.new_page ?? 1, newPages), quote_translation: c.new_quote_translation ?? null }
      : null;
    const needOld = c.kind !== "added";
    const needNew = c.kind !== "removed";
    if ((needOld && !before?.verified) || (needNew && !after?.verified)) {
      dropped++;
      continue;
    }
    if (before && after && normalizeWord(before.quote) === normalizeWord(after.quote) && before.quote === after.quote) {
      dropped++; // identical text in both versions is not a change
      continue;
    }
    // The AI's own sentences may restate dates and amounts: they must match the quotes, or they are not shown.
    const quotes = [before?.quote, after?.quote].filter((q): q is string => !!q);
    changes.push({
      kind: c.kind,
      topic: c.topic,
      what_changed: proseMatchesQuotes(c.what_changed, quotes) ? c.what_changed : "",
      why_it_matters: proseMatchesQuotes(c.why_it_matters, quotes) ? c.why_it_matters : "",
      better_or_worse: c.better_or_worse,
      old: before?.verified ? before : null,
      new: after?.verified ? after : null,
    });
  }
  const order = { worse: 0, better: 1, neutral: 2 };
  changes.sort((a, b) => order[a.better_or_worse] - order[b.better_or_worse]);
  return { lang, summary: raw.summary, changes, dropped };
}

export const NOT_IN_DOC: Record<Lang, string> = {
  en: "The document doesn't say. Ask the office that issued it if you need to know.",
  id: "Dokumen ini tidak menyebutkannya. Tanyakan ke pihak yang menerbitkan dokumen jika kamu perlu tahu.",
  hi: "दस्तावेज़ में इसके बारे में कुछ नहीं लिखा है। ज़रूरत हो तो दस्तावेज़ जारी करने वाले कार्यालय से पूछें।",
  es: "El documento no lo dice. Si necesitas saberlo, pregunta a la oficina que lo emitió.",
  fr: "Le document ne le dit pas. Si vous avez besoin de le savoir, demandez au bureau qui l'a publié.",
  pt: "O documento não diz isso. Se precisar saber, pergunte ao escritório que o emitiu.",
  ar: "لا يذكر المستند ذلك. إذا كنت بحاجة إلى معرفته، فاسأل الجهة التي أصدرته.",
  zh: "文件中没有说明。如需了解，请询问发布该文件的机构。",
};

/** A chat answer is shown only if at least one of its quotes is really in the document. */
export function checkChat(raw: ChatResult, pages: Page[], lang: Lang): ChatAnswer {
  if (!raw.found || !raw.answer.trim()) return { found: false, answer: NOT_IN_DOC[lang], quotes: [] };
  const quotes = raw.quotes
    .map((q) => ({ ...check(q.quote, q.page, pages), quote_translation: q.quote_translation ?? null }))
    .filter((q) => q.verified);
  if (quotes.length === 0) return { found: false, answer: NOT_IN_DOC[lang], quotes: [] };
  return { found: true, answer: raw.answer, quotes };
}
