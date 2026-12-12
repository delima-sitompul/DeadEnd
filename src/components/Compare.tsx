"use client";

import { useState } from "react";
import { Translation } from "./Translation";
import {
  RequestError,
  compare,
  readFile,
  readLink,
  shrinkImage,
} from "@/lib/client";
import { errorText, type Dict } from "@/lib/i18n";
import type { Change, Checked, Compared, Lang, Page } from "@/lib/schema";

import { isEnglishSample } from "@/samples/guidebook-en";

const SAMPLE_2026 = {
  en: "/samples/scholarship-guidelines-sample-2026.pdf",
  id: "/samples/panduan-beasiswa-contoh-2026.pdf",
} as const;

type Props = {
  t: Dict;
  lang: Lang;
  pages: Page[];
  retryIn: number;
  onShow: (c: Checked) => void;
};

/** Bonus: compare the current document with another version of it. */
export default function Compare({ t, lang, pages, retryIn, onShow }: Props) {
  const [otherIsOlder, setOtherIsOlder] = useState(true);
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [result, setResult] = useState<Compared | null>(null);

  const run = async (read: () => Promise<Page[]>) => {
    setBusy(true);
    setErr("");
    setResult(null);
    try {
      const other = await read();
      const [oldPages, newPages] = otherIsOlder
        ? [other, pages]
        : [pages, other];
      setResult(await compare(oldPages, newPages, lang));
    } catch (e) {
      setErr(
        e instanceof RequestError
          ? errorText(e.code, e.message, t)
          : t.errorTitle,
      );
    } finally {
      setBusy(false);
    }
  };

  const fromFile = (f: File) =>
    run(async () => {
      const blob = await shrinkImage(f);
      const res = await readFile(blob, f.name, 1);
      if (!res.readable)
        throw new RequestError(
          "unreadable",
          `${t.unreadable} (${res.quality_note})`,
        );
      return res.pages;
    });

  const fromLink = (link: string) =>
    run(async () => {
      const res = await readLink(link);
      if (!res.readable)
        throw new RequestError(
          "unreadable",
          `${t.unreadable} (${res.quality_note})`,
        );
      return res.pages;
    });

  const fromSample = () =>
    run(async () => {
      setOtherIsOlder(true);
      const url = SAMPLE_2026[isEnglishSample(pages) ? "en" : "id"];
      const blob = await fetch(url).then((r) => r.blob());
      return (await readFile(blob, url.split("/").pop()!, 1)).pages;
    });

  const isSample =
    isEnglishSample(pages) ||
    pages.some((p) => p.text.includes("YAYASAN LENTERA BAKTI"));
  const urlOk = /^https?:\/\/\S+\.\S+/i.test(url.trim());
  // quotes from the version shown on the left can be highlighted there
  const shownSide: "old" | "new" = otherIsOlder ? "new" : "old";

  return (
    <section aria-labelledby="compare" className="print:hidden">
      <div className="mt-12 mb-4 scroll-mt-20" id="compare">
        <h2 className="font-display text-3xl font-extrabold tracking-tight">
          {t.compareTitle}
        </h2>
      </div>
      <div className="rounded-2xl bg-white p-5">
        <p className="max-w-2xl leading-relaxed text-mute">{t.compareIntro}</p>

        <fieldset
          className="mt-4 flex flex-wrap items-center gap-3"
          disabled={busy}
        >
          <legend className="sr-only">{t.otherIs}</legend>
          <span className="text-sm font-semibold">{t.otherIs}</span>
          {[true, false].map((older) => (
            <label
              key={String(older)}
              className={`flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border-2 px-3 text-sm font-semibold ${
                otherIsOlder === older ? "border-ink bg-marker" : "border-line"
              }`}
            >
              <input
                type="radio"
                name="older"
                checked={otherIsOlder === older}
                onChange={() => setOtherIsOlder(older)}
                className="accent-ink"
              />
              {older ? t.older : t.newer}
            </label>
          ))}
        </fieldset>

        <div className="mt-4 flex flex-wrap items-start gap-3">
          <input
            id="compare-file"
            type="file"
            accept="application/pdf,image/jpeg,image/png,image/webp"
            className="peer sr-only"
            disabled={busy}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) fromFile(f);
              e.target.value = "";
            }}
          />
          <label
            htmlFor="compare-file"
            className="inline-flex min-h-11 cursor-pointer items-center rounded-lg border-2 border-violet px-4 text-sm font-semibold text-violet peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-violet hover:bg-duty"
          >
            {t.compareFile}
          </label>
          <form
            className="flex min-w-0 flex-[1_1_18rem] gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (urlOk && !busy) fromLink(url.trim());
            }}
          >
            <label htmlFor="compare-link" className="sr-only">
              {t.compareLinkLabel}
            </label>
            <input
              id="compare-link"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder={t.compareLinkLabel}
              className="min-h-11 min-w-0 flex-1 rounded-lg border-2 border-line px-3 text-sm focus:border-violet focus:outline-none"
            />
            <button
              type="submit"
              disabled={!urlOk || busy}
              className="min-h-11 rounded-lg bg-violet px-4 text-sm font-semibold text-white hover:bg-violet-dark disabled:bg-line disabled:text-mute"
            >
              {t.compareButton}
            </button>
          </form>
        </div>
        {isSample && (
          <button
            type="button"
            onClick={fromSample}
            disabled={busy}
            className="mt-3 min-h-10 font-semibold text-violet underline decoration-2 underline-offset-4 hover:text-violet-dark disabled:text-mute"
          >
            {t.compareSample}
          </button>
        )}

        {busy && (
          <p
            role="status"
            className="mt-4 rounded-lg bg-paper px-4 py-3 font-semibold"
          >
            {retryIn > 0 ? t.retrying(retryIn) : t.comparing}
          </p>
        )}
        {err && (
          <p role="alert" className="mt-4 font-semibold text-risk">
            {err}
          </p>
        )}
      </div>

      {result && (
        <div className="mt-4 space-y-4" aria-live="polite">
          <p
            dir="auto"
            className="rounded-2xl bg-duty p-5 text-lg leading-relaxed"
          >
            {result.summary}
          </p>
          {result.changes.length === 0 && (
            <p className="rounded-xl bg-white p-5 text-mute">{t.noChanges}</p>
          )}
          <ul className="space-y-4">
            {result.changes.map((c, i) => (
              <ChangeCard
                key={i}
                c={c}
                t={t}
                shownSide={shownSide}
                onShow={onShow}
              />
            ))}
          </ul>
          {result.dropped > 0 && (
            <p className="text-sm text-mute">
              {t.droppedChanges(result.dropped)}
            </p>
          )}
        </div>
      )}
    </section>
  );
}

function ChangeCard({
  c,
  t,
  shownSide,
  onShow,
}: {
  c: Change;
  t: Dict;
  shownSide: "old" | "new";
  onShow: (c: Checked) => void;
}) {
  const tone =
    c.better_or_worse === "worse"
      ? "border-risk"
      : c.better_or_worse === "better"
        ? "border-ok"
        : "border-line";
  const badge =
    c.better_or_worse === "worse"
      ? "bg-risk text-white"
      : c.better_or_worse === "better"
        ? "bg-ok text-white"
        : "bg-paper text-ink";
  const label =
    c.better_or_worse === "worse"
      ? t.worse
      : c.better_or_worse === "better"
        ? t.better
        : t.neutral;
  return (
    <li className={`rounded-2xl border-2 bg-white p-5 ${tone}`}>
      <div className="flex flex-wrap gap-2">
        <span className={`rounded-md px-2 py-1 text-xs font-bold ${badge}`}>
          {label}
        </span>
        {c.kind !== "changed" && (
          <span className="rounded-md bg-paper px-2 py-1 text-xs font-bold">
            {c.kind === "added" ? t.added : t.removed}
          </span>
        )}
      </div>
      <h3 dir="auto" className="mt-2 font-display text-2xl font-extrabold">
        {c.topic}
      </h3>
      <p dir="auto" className="mt-1 text-lg leading-relaxed">
        {c.what_changed}
      </p>
      <p dir="auto" className="mt-1 text-mute">
        {c.why_it_matters}
      </p>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <QuoteSide
          label={t.before}
          q={c.old}
          bg="bg-cons"
          canShow={shownSide === "old"}
          t={t}
          onShow={onShow}
        />
        <QuoteSide
          label={t.after}
          q={c.new}
          bg="bg-money"
          canShow={shownSide === "new"}
          t={t}
          onShow={onShow}
        />
      </div>
    </li>
  );
}

function QuoteSide({
  label,
  q,
  bg,
  canShow,
  t,
  onShow,
}: {
  label: string;
  q: Checked | null;
  bg: string;
  canShow: boolean;
  t: Dict;
  onShow: (c: Checked) => void;
}) {
  const body = (
    <>
      <span className="block text-xs font-bold tracking-wide text-mute">
        {label}
        {q && ` · ${t.pageShort} ${q.page}`}
      </span>
      <span dir="auto" className="mt-1 block font-doc text-[15px] leading-6">
        {q ? `“${q.quote}”` : "—"}
      </span>
      {q && <Translation c={q} t={t} />}
      {q && canShow && (
        <span className="mt-1 block text-xs font-semibold text-mute">
          {t.showInDoc}
        </span>
      )}
    </>
  );
  return q && canShow ? (
    <button
      type="button"
      onClick={() => onShow(q)}
      className={`rounded-lg ${bg} p-3 text-left hover:ring-2 hover:ring-violet`}
    >
      {body}
    </button>
  ) : (
    <div className={`rounded-lg ${bg} p-3`}>{body}</div>
  );
}
