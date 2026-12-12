import type {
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
  let best: { p: Page; toks: Token[]; i: number; len: number; score: number } | null = null;
  for (const p of ordered) {
    const toks = tokenize(p.text);
    for (const len of [q.length, q.length - 1, q.length + 1]) {
      if (len < 2) continue;
      for (let i = 0; i + len <= toks.length; i++) {
        const score = lcs(q, toks.slice(i, i + len).map((t) => t.norm)) / Math.max(q.length, len);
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

  return {
    lang,
    doc_title: raw.doc_title,
    doc_kind: raw.doc_kind,
    summary: raw.summary,
    simple_summary: raw.simple_summary,
    key_facts,
    checklist,
    risks,
    ask_a_professional: raw.ask_a_professional,
    dropped,
  };
}

export const NOT_IN_DOC: Record<Lang, string> = {
  en: "The document doesn't say. Ask the office that issued it if you need to know.",
  id: "Dokumen ini tidak menyebutkannya. Tanyakan ke pihak yang menerbitkan dokumen jika kamu perlu tahu.",
};

/** A chat answer is shown only if at least one of its quotes is really in the document. */
export function checkChat(raw: ChatResult, pages: Page[], lang: Lang): ChatAnswer {
  if (!raw.found || !raw.answer.trim()) return { found: false, answer: NOT_IN_DOC[lang], quotes: [] };
  const quotes = raw.quotes.map((q) => check(q.quote, q.page, pages)).filter((q) => q.verified);
  if (quotes.length === 0) return { found: false, answer: NOT_IN_DOC[lang], quotes: [] };
  return { found: true, answer: raw.answer, quotes };
}
