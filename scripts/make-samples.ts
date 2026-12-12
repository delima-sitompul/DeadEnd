/**
 * Builds the demo files from src/samples/guidebook.ts:
 *   public/samples/indonesian-guidebook-sample.pdf       (3 pages, made-up, 2027 edition)
 *   public/samples/indonesian-guidebook-sample-2026.pdf  (last year's edition, for "compare versions")
 * Run: node scripts/make-samples.ts
 */
import { writeFileSync } from "node:fs";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { SAMPLE_2026_PAGES, SAMPLE_2026_TITLE, SAMPLE_PAGES, SAMPLE_TITLE } from "../src/samples/guidebook.ts";
import { SAMPLE_EN_2026_PAGES, SAMPLE_EN_2026_TITLE, SAMPLE_EN_PAGES, SAMPLE_EN_TITLE } from "../src/samples/guidebook-en.ts";

async function build(title: string, pages: { page: number; text: string }[], out: string, subject: string) {
const doc = await PDFDocument.create();
doc.setTitle(title);
doc.setAuthor("Paham demo (fictional)");
const regular = await doc.embedFont(StandardFonts.TimesRoman);
const bold = await doc.embedFont(StandardFonts.TimesRomanBold);

const [W, H, M, SIZE, LEAD] = [595, 842, 64, 11.5, 16.5];

function wrap(text: string, font: typeof regular, size: number, width: number): string[] {
  const out: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (font.widthOfTextAtSize(next, size) > width && line) {
      out.push(line);
      line = word;
    } else line = next;
  }
  out.push(line);
  return out;
}

for (const p of pages) {
  const page = doc.addPage([W, H]);
  let y = H - M;
  const lines = p.text.split("\n");
  lines.forEach((raw, i) => {
    const isHeading = /^\d+\.\s/.test(raw) || (p.page === 1 && i <= 3);
    const font = isHeading ? bold : regular;
    const size = p.page === 1 && i === 1 ? 16 : p.page === 1 && i === 2 ? 13 : SIZE;
    const centered = p.page === 1 && i <= 3;
    const indent = /^[a-d]\.\s/.test(raw) ? 18 : 0;
    if (!raw.trim()) {
      y -= LEAD * 0.6;
      return;
    }
    for (const l of wrap(raw, font, size, W - 2 * M - indent)) {
      const x = centered ? (W - font.widthOfTextAtSize(l, size)) / 2 : M + indent;
      page.drawText(l, { x, y, size, font, color: rgb(0.08, 0.06, 0.12) });
      y -= size === SIZE ? LEAD : size * 1.5;
    }
  });
  page.drawText(`${title.includes("Guidelines") ? "Page" : "Halaman"} ${p.page} ${title.includes("Guidelines") ? "of" : "dari"} ${pages.length}`, {
    x: W - M - 90,
    y: 36,
    size: 9,
    font: regular,
    color: rgb(0.4, 0.4, 0.45),
  });
}

doc.setSubject(subject);
writeFileSync(out, await doc.save({ useObjectStreams: false }));
console.log("wrote " + out);
}

await build(SAMPLE_EN_TITLE, SAMPLE_EN_PAGES, "public/samples/scholarship-guidelines-sample.pdf", "DeadEnd sample 2027 edition en");
await build(SAMPLE_EN_2026_TITLE, SAMPLE_EN_2026_PAGES, "public/samples/scholarship-guidelines-sample-2026.pdf", "DeadEnd sample 2026 edition en");
await build(SAMPLE_TITLE, SAMPLE_PAGES, "public/samples/indonesian-guidebook-sample.pdf", "DeadEnd sample 2027 edition");
await build(SAMPLE_2026_TITLE, SAMPLE_2026_PAGES, "public/samples/indonesian-guidebook-sample-2026.pdf", "DeadEnd sample 2026 edition");
