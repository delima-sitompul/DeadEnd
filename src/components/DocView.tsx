"use client";

import { useEffect, useRef } from "react";
import type { Page, Span } from "@/lib/schema";

type Props = {
  pages: Page[];
  spans: Span[];
  active: Span | null;
  ring: boolean;
  light: boolean;
  label: string;
  note: string;
  pageWord: string;
};

/** The transcribed document, with every quoted line softly marked and the chosen one highlighted. */
export default function DocView({
  pages,
  spans,
  active,
  ring,
  light,
  label,
  note,
  pageWord,
}: Props) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current?.querySelector("[data-active]");
    if (!el || !box.current) return;
    const top =
      el.getBoundingClientRect().top -
      box.current.getBoundingClientRect().top +
      box.current.scrollTop -
      120;
    box.current.scrollTo({ top, behavior: "smooth" });
    if (window.matchMedia("(max-width: 1023px)").matches)
      el.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [active]);

  return (
    <section aria-label={label} className="flex h-full flex-col">
      <div className="flex items-baseline justify-between gap-3 px-1 pb-3">
        <h2
          className={`font-display text-lg font-semibold ${light ? "text-ink" : "text-white"}`}
        >
          {label}
        </h2>
        <p className={`text-sm ${light ? "text-ink/80" : "text-soft"}`}>
          {note}
        </p>
      </div>
      <div
        ref={box}
        tabIndex={0}
        className="min-h-0 flex-1 space-y-5 overflow-y-auto rounded-lg pr-1 pb-6 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-marker"
      >
        {pages.map((p) => (
          <article
            key={p.page}
            className="rounded-sm bg-white px-7 py-8 font-doc text-[15px] leading-7 text-ink shadow-[0_18px_40px_-18px_rgb(10_2_22_/_0.6)]"
          >
            <PageText
              page={p}
              spans={spans.filter((s) => s.page === p.page)}
              active={active?.page === p.page ? active : null}
              ring={ring}
            />
            <p className="mt-6 text-right font-sans text-xs text-mute">
              {pageWord} {p.page}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}

function PageText({
  page,
  spans,
  active,
  ring,
}: {
  page: Page;
  spans: Span[];
  active: Span | null;
  ring: boolean;
}) {
  const parts = (() => {
    const cuts = new Set<number>([0, page.text.length]);
    for (const s of spans) {
      cuts.add(s.start);
      cuts.add(s.end);
    }
    if (active) {
      cuts.add(active.start);
      cuts.add(active.end);
    }
    // keep the chosen quote in one piece so its highlight or ring is drawn once
    const sorted = [...cuts]
      .filter(
        (n) =>
          n >= 0 &&
          n <= page.text.length &&
          !(active && n > active.start && n < active.end),
      )
      .sort((a, b) => a - b);
    const out: { text: string; soft: boolean; hot: boolean; first: boolean }[] =
      [];
    let marked = false;
    for (let i = 0; i < sorted.length - 1; i++) {
      const [a, b] = [sorted[i], sorted[i + 1]];
      const hot = !!active && a >= active.start && b <= active.end;
      out.push({
        text: page.text.slice(a, b),
        soft: spans.some((s) => a >= s.start && b <= s.end),
        hot,
        first: hot && !marked,
      });
      if (hot) marked = true;
    }
    return out;
  })();

  return (
    <div dir="auto" className="whitespace-pre-wrap break-words">
      {parts.map((p, i) =>
        p.hot ? (
          <mark
            key={`${i}-${active?.start}`}
            data-active={p.first ? "" : undefined}
            className={
              ring ? "ring-risk text-ink" : "marker marker-live text-ink"
            }
          >
            {p.text}
          </mark>
        ) : p.soft ? (
          <span key={i} className="marker-soft">
            {p.text}
          </span>
        ) : (
          <span key={i}>{p.text}</span>
        ),
      )}
    </div>
  );
}
