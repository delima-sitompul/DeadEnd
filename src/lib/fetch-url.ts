import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import type { Page } from "./schema";

/**
 * Fetches a public document from a link the reader pasted (a PDF, an image or a web page).
 * Guards: http(s) only, standard ports, no private or local addresses (checked again after
 * every redirect), at most 3 redirects, 15 s, 4 MB.
 */

export class LinkError extends Error {
  constructor(public code: "bad_url" | "blocked_url" | "fetch_failed" | "too_big" | "unsupported", message: string) {
    super(message);
  }
}

export const MAX_LINK_BYTES = 4 * 1024 * 1024;

export type Fetched =
  | { kind: "file"; mimeType: string; base64: string; finalUrl: string }
  | { kind: "text"; pages: Page[]; title: string; finalUrl: string };

export function isPrivateAddress(ip: string): boolean {
  if (isIP(ip) === 4) {
    const [a, b] = ip.split(".").map(Number);
    return (
      a === 0 || a === 10 || a === 127 || (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 198 && (b === 18 || b === 19)) || a >= 224
    );
  }
  const v6 = ip.toLowerCase();
  if (v6 === "::" || v6 === "::1") return true;
  if (v6.startsWith("::ffff:")) return isPrivateAddress(v6.slice(7));
  return /^(fc|fd|fe8|fe9|fea|feb|ff)/.test(v6);
}

export async function checkUrl(raw: string): Promise<URL> {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    throw new LinkError("bad_url", "That doesn't look like a web address. Paste a link that starts with https://");
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") throw new LinkError("bad_url", "Only http and https links can be read.");
  if (url.username || url.password) throw new LinkError("bad_url", "Links with a username or password can't be read.");
  if (url.port && url.port !== "80" && url.port !== "443") throw new LinkError("blocked_url", "This link uses an unusual port and can't be read.");
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (host === "localhost" || host.endsWith(".local") || host.endsWith(".internal")) {
    throw new LinkError("blocked_url", "This link points to a private address and can't be read.");
  }
  const addresses = isIP(host) ? [{ address: host }] : await lookup(host, { all: true }).catch(() => []);
  if (addresses.length === 0) throw new LinkError("fetch_failed", "That website could not be found. Check the link.");
  if (addresses.some((a) => isPrivateAddress(a.address))) {
    throw new LinkError("blocked_url", "This link points to a private address and can't be read.");
  }
  return url;
}

export async function fetchDocument(raw: string): Promise<Fetched> {
  let url = await checkUrl(raw);
  let res: Response | null = null;
  for (let hop = 0; hop <= 3; hop++) {
    try {
      res = await fetch(url, {
        redirect: "manual",
        signal: AbortSignal.timeout(15_000),
        headers: { "user-agent": "DeadEnd/1.0 (document reader)", accept: "application/pdf,text/html,image/*;q=0.9,*/*;q=0.5" },
      });
    } catch {
      throw new LinkError("fetch_failed", "The website did not answer. Try again, or download the file and upload it.");
    }
    if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
      url = await checkUrl(new URL(res.headers.get("location")!, url).toString());
      continue;
    }
    break;
  }
  if (!res || res.status >= 300) {
    throw new LinkError("fetch_failed", `The website answered with an error (${res?.status ?? "no answer"}). The page may need a login, or the link may be wrong.`);
  }

  const declared = Number(res.headers.get("content-length") ?? 0);
  if (declared > MAX_LINK_BYTES) throw new LinkError("too_big", "This file is larger than 4 MB. Download it and upload fewer pages.");
  const bytes = await readCapped(res);
  const type = (res.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
  const isPdf = type === "application/pdf" || bytes.subarray(0, 5).toString("latin1") === "%PDF-";

  if (isPdf) return { kind: "file", mimeType: "application/pdf", base64: bytes.toString("base64"), finalUrl: url.toString() };
  if (["image/jpeg", "image/png", "image/webp"].includes(type)) {
    return { kind: "file", mimeType: type, base64: bytes.toString("base64"), finalUrl: url.toString() };
  }
  if (type === "text/html" || type === "application/xhtml+xml" || type === "text/plain" || type === "") {
    const html = bytes.toString("utf8");
    const { title, text } = type === "text/plain" ? { title: "", text: html } : htmlToText(html);
    if (text.replace(/\s/g, "").length < 200) {
      throw new LinkError("unsupported", "This page has almost no readable text (it may need JavaScript or a login). Open the PDF link itself, or upload the file.");
    }
    return { kind: "text", pages: splitPages(text), title, finalUrl: url.toString() };
  }
  throw new LinkError("unsupported", "This link is not a PDF, an image or a web page. Download the file and upload it.");
}

async function readCapped(res: Response): Promise<Buffer> {
  const reader = res.body?.getReader();
  if (!reader) return Buffer.alloc(0);
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_LINK_BYTES) {
      await reader.cancel();
      throw new LinkError("too_big", "This file is larger than 4 MB. Download it and upload fewer pages.");
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks);
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

/** Readable text from a web page: scripts, styles, menus and footers removed, blocks on their own lines. */
export function htmlToText(html: string): { title: string; text: string } {
  const title = decode((/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? "").trim());
  const main = /<main[\s\S]*?<\/main>/i.exec(html)?.[0] ?? /<article[\s\S]*?<\/article>/i.exec(html)?.[0] ?? html;
  const text = main
    .replace(/<(script|style|noscript|svg|nav|footer|header|form|iframe|template)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<li[^>]*>/gi, "\n- ")
    .replace(/<\/(p|div|section|article|li|tr|h[1-6]|ul|ol|table|blockquote)>/gi, "\n")
    .replace(/<(td|th)[^>]*>/gi, " | ")
    .replace(/<[^>]+>/g, " ");
  return {
    title,
    text: decode(text)
      .split("\n")
      .map((l) => l.replace(/[ \t ]+/g, " ").trim())
      .filter((l) => l !== "-" && l !== "|")
      .filter((l, i, all) => l || (all[i - 1] ?? "") !== "")
      .join("\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim(),
  };
}

function decode(s: string): string {
  return s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e: string) => {
    if (e[0] === "#") {
      const n = e[1]?.toLowerCase() === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(n) && n > 0 && n < 0x110000 ? String.fromCodePoint(n) : m;
    }
    return ENTITIES[e.toLowerCase()] ?? m;
  });
}

/** Long pages are cut at paragraph breaks into "pages" of about 3,500 characters, so quotes can name a page. */
export function splitPages(text: string, size = 3500): Page[] {
  const pages: Page[] = [];
  let current = "";
  const pieces = text.split(/\n\n/).flatMap((para) => (para.length > size ? cut(para, size) : [para]));
  for (const para of pieces) {
    if (current && current.length + para.length > size) {
      pages.push({ page: pages.length + 1, text: current.trim() });
      current = "";
    }
    current += (current ? "\n\n" : "") + para;
  }
  if (current.trim()) pages.push({ page: pages.length + 1, text: current.trim() });
  return pages.slice(0, 40);
}

/** Cuts one very long block at line breaks, then at sentence ends, so no page grows far past the size. */
function cut(block: string, size: number): string[] {
  const units = block.split(/(?<=\n)|(?<=[.!?])\s+/);
  const out: string[] = [];
  let cur = "";
  for (const u of units) {
    if (cur && cur.length + u.length > size) {
      out.push(cur.trim());
      cur = "";
    }
    cur += (cur && !cur.endsWith("\n") ? " " : "") + u;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}
