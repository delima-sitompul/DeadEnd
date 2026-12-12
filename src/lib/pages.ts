import type { Page } from "./schema";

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
