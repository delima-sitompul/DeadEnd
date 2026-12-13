"use client";

import { useEffect, useRef, useState } from "react";
import {
  RequestError,
  explain as explainApi,
  load,
  onRetry,
  readFile,
  readLink,
  save,
  shrinkImage,
  wipe,
} from "@/lib/client";
import { splitPages } from "@/lib/pages";
import { dictFor, errorText, type Dict } from "@/lib/i18n";
import {
  LANGUAGES,
  type ChatAnswer,
  type Explained,
  type Lang,
  type Page,
} from "@/lib/schema";
import Results from "./Results";

type Stage = "home" | "reading" | "results" | "error";
const MAX_FILES = 10;
const MAX_BYTES = 4 * 1024 * 1024;
const ACCEPT = ["application/pdf", "image/jpeg", "image/png", "image/webp"];
export const SAMPLES = {
  en: "/samples/scholarship-guidelines-sample.pdf",
  id: "/samples/indonesian-guidebook-sample.pdf",
} as const;

export default function App() {
  const [lang, setLang] = useState<Lang>("en");
  const t = dictFor(lang);
  const [stage, setStage] = useState<Stage>("home");
  const [files, setFiles] = useState<File[]>([]);
  const [keep, setKeep] = useState(false);
  const [step, setStep] = useState(0);
  const [pages, setPages] = useState<Page[]>([]);
  const [explained, setExplained] = useState<Explained | null>(null);
  const [simulated, setSimulated] = useState(false);
  const [done, setDone] = useState<string[]>([]);
  const [chat, setChat] = useState<{ q: string; a: ChatAnswer }[]>([]);
  const [error, setError] = useState<string>("");
  const [switching, setSwitching] = useState(false);
  const [notice, setNotice] = useState("");
  const [inputError, setInputError] = useState("");
  const [retryIn, setRetryIn] = useState(0);
  const [source, setSource] = useState("");

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // The header stays at the top on tablets and larger; other sticky parts sit just below it.
  const headerRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const wide = window.matchMedia("(min-width: 768px)");
    const update = () =>
      document.documentElement.style.setProperty(
        "--header-h",
        wide.matches ? `${el.offsetHeight}px` : "0px",
      );
    const ro = new ResizeObserver(update);
    ro.observe(el);
    wide.addEventListener("change", update);
    update();
    return () => {
      ro.disconnect();
      wide.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    onRetry(setRetryIn);
    return () => onRetry(null);
  }, []);
  const restored = useRef(false);
  /** Each new document or reset bumps this, so a late answer for an older one is ignored. */
  const job = useRef(0);

  // Restore only if the reader chose to keep the document on this device.
  useEffect(() => {
    if (restored.current) return;
    restored.current = true;
    const saved = load();
    if (!saved) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore from this device
    setLang(saved.lang);
    setPages(saved.pages);
    setExplained(saved.explained);
    setDone(saved.done);
    setChat(saved.chat);
    setSimulated(saved.simulated);
    setKeep(true);
    setStage("results");
  }, []);

  useEffect(() => {
    if (!keep || !explained) return;
    save({ pages, explained, lang: explained.lang, done, chat, simulated });
  }, [keep, pages, explained, done, chat, simulated]);

  const addFiles = (list: FileList | File[]) => {
    const incoming = [...list];
    setInputError("");
    const bad = incoming.find((f) => !ACCEPT.includes(f.type));
    if (bad) return setInputError(t.badType);
    const tooBig = incoming.find(
      (f) => f.type === "application/pdf" && f.size > MAX_BYTES,
    );
    if (tooBig) return setInputError(t.tooBig);
    const next = [...files, ...incoming];
    if (next.length > MAX_FILES) return setInputError(t.tooMany);
    setFiles(next);
  };

  /** Reads the document (files or a link), then explains it. */
  const run = async (
    read: () => Promise<{ pages: Page[]; sim: boolean; source?: string }>,
    language: Lang,
  ) => {
    const tt = dictFor(language);
    const id = ++job.current;
    setSwitching(false);
    setStage("reading");
    setStep(0);
    setError("");
    setNotice("");
    setChat([]);
    setDone([]);
    try {
      const { pages: all, sim, source: from } = await read();
      if (id !== job.current) return;
      setPages(all);
      setSource(from ?? "");
      setStep(1);
      const ex = await explainApi(all, language);
      if (id !== job.current) return;
      setStep(2);
      await new Promise((r) => setTimeout(r, 450));
      if (id !== job.current) return;
      setExplained(ex);
      setSimulated(sim || !!ex.simulated);
      setStage("results");
      window.scrollTo({ top: 0 });
    } catch (e) {
      if (id !== job.current) return;
      setError(e instanceof RequestError ? messageFor(e, tt) : tt.errorTitle);
      setStage("error");
    }
  };

  const readFiles = (list: File[]) => async () => {
    const all: Page[] = [];
    let sim = false;
    for (const f of list) {
      const blob = await shrinkImage(f);
      if (blob.size > MAX_BYTES) throw new RequestError("file_size", t.tooBig);
      const res = await readFile(blob, f.name, all.length + 1);
      sim ||= !!res.simulated;
      if (!res.readable)
        throw new RequestError(
          "unreadable",
          `${t.unreadable} (${res.quality_note})`,
        );
      all.push(...res.pages);
    }
    return { pages: all, sim };
  };

  const readFromLink = (url: string) => async () => {
    const res = await readLink(url);
    if (!res.readable)
      throw new RequestError(
        "unreadable",
        `${t.unreadable} (${res.quality_note})`,
      );
    return { pages: res.pages, sim: !!res.simulated, source: res.source };
  };

  const trySample = async (which: keyof typeof SAMPLES = "en") => {
    const res = await fetch(SAMPLES[which]);
    const blob = await res.blob();
    const file = new File([blob], SAMPLES[which].split("/").pop()!, {
      type: "application/pdf",
    });
    setFiles([file]);
    run(readFiles([file]), lang);
  };

  const switchLang = async (next: Lang) => {
    setLang(next);
    if (stage !== "results" || !pages.length || explained?.lang === next)
      return;
    const id = job.current;
    setSwitching(true);
    try {
      const ex = await explainApi(pages, next);
      if (id !== job.current) return;
      setExplained(ex);
      setDone([]);
    } catch (e) {
      if (id !== job.current) return;
      setNotice(
        e instanceof RequestError
          ? messageFor(e, dictFor(next))
          : dictFor(next).errorTitle,
      );
    } finally {
      if (id === job.current) setSwitching(false);
    }
  };

  const newDoc = () => {
    job.current++;
    setSwitching(false);
    window.speechSynthesis?.cancel();
    setStage("home");
    setFiles([]);
  };

  const deleteAll = () => {
    job.current++;
    setSwitching(false);
    window.speechSynthesis?.cancel();
    wipe();
    setFiles([]);
    setPages([]);
    setExplained(null);
    setChat([]);
    setDone([]);
    setKeep(false);
    setSimulated(false);
    setStage("home");
    setNotice(t.deleted);
  };

  return (
    <div
      className="min-h-screen"
      dir={lang === "ar" ? "rtl" : "ltr"}
      lang={lang}
    >
      <header
        ref={headerRef}
        className="on-dark z-40 bg-plum text-white shadow-[0_1px_0_rgb(255_255_255_/_0.08)] md:sticky md:top-0 print:hidden"
      >
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-3 sm:px-8 sm:py-4">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <div className="flex items-baseline gap-3">
              <span className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
                DeadEnd
              </span>
              {stage === "home" && (
                <span className="hidden text-sm text-soft xl:inline">
                  {t.tagline}
                </span>
              )}
            </div>
            <ol className="hidden gap-2 sm:flex" aria-label="Progress">
              {t.steps.map((label, i) => {
                const at =
                  stage === "results" ? 2 : stage === "reading" ? 1 : 0;
                return (
                  <li
                    key={label}
                    aria-current={i === at ? "step" : undefined}
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap sm:px-3 sm:text-sm ${
                      i === at
                        ? "bg-marker text-ink"
                        : i < at
                          ? "bg-white/15 text-white"
                          : "border border-white/30 text-soft"
                    }`}
                  >
                    {i + 1}. {label}
                  </li>
                );
              })}
            </ol>
          </div>
          <div className="flex items-center gap-3">
            <LangSwitch
              lang={lang}
              onChange={switchLang}
              label={t.explainIn}
              disabled={switching}
            />
            {stage === "results" && (
              <div className="hidden gap-3 md:flex">
                <HeaderButtons t={t} onNew={newDoc} onDelete={deleteAll} />
              </div>
            )}
          </div>
          {stage === "results" && (
            <div className="flex w-full gap-2 md:hidden">
              <HeaderButtons
                t={t}
                onNew={newDoc}
                onDelete={deleteAll}
                compact
              />
            </div>
          )}
        </div>
        {simulated && stage === "results" && (
          <div
            role="status"
            className="bg-marker px-5 py-2 text-center text-sm font-semibold text-ink"
          >
            {t.simulated}
          </div>
        )}
      </header>

      {notice && (
        <div role="status" className="mx-auto mt-4 max-w-7xl px-5 sm:px-8">
          <p className="rounded-lg border border-line bg-white px-4 py-3 text-sm">
            {notice}
          </p>
        </div>
      )}

      {stage === "home" && (
        <Home
          t={t}
          lang={lang}
          files={files}
          setFiles={setFiles}
          addFiles={addFiles}
          inputError={inputError}
          keep={keep}
          setKeep={setKeep}
          onRead={() => run(readFiles(files), lang)}
          onLink={(url) => run(readFromLink(url), lang)}
          onText={(text) =>
            run(async () => ({ pages: splitPages(text), sim: false }), lang)
          }
          onSample={() => trySample("en")}
          onForeignSample={() => trySample("id")}
        />
      )}

      {stage === "reading" && <Reading t={t} step={step} retryIn={retryIn} />}

      {stage === "error" && (
        <main className="mx-auto max-w-2xl px-5 py-16">
          <div className="rounded-2xl border border-line bg-white p-8">
            <h1 className="font-display text-3xl font-extrabold">
              {t.errorTitle}
            </h1>
            <p role="alert" className="mt-3 text-lg leading-relaxed">
              {error}
            </p>
            <button
              type="button"
              onClick={() => setStage("home")}
              className="mt-6 min-h-12 rounded-xl bg-violet px-6 font-semibold text-white hover:bg-violet-dark"
            >
              {t.tryAgain}
            </button>
          </div>
        </main>
      )}

      {stage === "results" && explained && (
        <Results
          t={t}
          lang={lang}
          pages={pages}
          explained={explained}
          source={source}
          retryIn={retryIn}
          switching={switching}
          done={done}
          setDone={setDone}
          chat={chat}
          setChat={setChat}
        />
      )}
    </div>
  );
}

function messageFor(e: RequestError, t: Dict): string {
  return e.code === "unreadable" ? e.message : errorText(e.code, e.message, t);
}

function HeaderButtons({
  t,
  onNew,
  onDelete,
  compact = false,
}: {
  t: Dict;
  onNew: () => void;
  onDelete: () => void;
  compact?: boolean;
}) {
  const size = compact ? "min-h-10 flex-1 px-3" : "min-h-11 px-4";
  return (
    <>
      <button
        type="button"
        onClick={onNew}
        className={`${size} rounded-lg border border-white/40 text-sm font-semibold hover:bg-white/10`}
      >
        {t.newDoc}
      </button>
      <button
        type="button"
        onClick={onDelete}
        className={`${size} rounded-lg bg-white text-sm font-semibold text-risk hover:bg-cons`}
      >
        {t.deleteAll}
      </button>
    </>
  );
}

function LangSwitch({
  lang,
  onChange,
  label,
  disabled,
}: {
  lang: Lang;
  onChange: (l: Lang) => void;
  label: string;
  disabled: boolean;
}) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="hidden text-soft sm:inline">{label}</span>
      <select
        aria-label={label}
        value={lang}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value as Lang)}
        className="min-h-10 max-w-44 rounded-lg border-0 bg-marker px-3 font-semibold text-ink disabled:opacity-60 sm:max-w-none"
      >
        {(Object.keys(LANGUAGES) as Lang[]).map((l) => (
          <option key={l} value={l}>
            {LANGUAGES[l].label}
          </option>
        ))}
      </select>
    </label>
  );
}

function Home({
  t,
  lang,
  files,
  setFiles,
  addFiles,
  inputError,
  keep,
  setKeep,
  onRead,
  onLink,
  onText,
  onSample,
  onForeignSample,
}: {
  t: Dict;
  lang: Lang;
  files: File[];
  setFiles: (f: File[]) => void;
  addFiles: (f: FileList | File[]) => void;
  inputError: string;
  keep: boolean;
  setKeep: (v: boolean) => void;
  onRead: () => void;
  onLink: (url: string) => void;
  onText: (text: string) => void;
  onSample: () => void;
  onForeignSample: () => void;
}) {
  const [mode, setMode] = useState<"file" | "link" | "text">("file");
  const [pasted, setPasted] = useState("");
  const textOk = pasted.trim().length >= 80;
  const [url, setUrl] = useState("");
  const urlOk = /^https?:\/\/\S+\.\S+/i.test(url.trim());
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  return (
    <main className="on-dark overflow-x-clip bg-plum pb-20 text-white">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 pt-10 sm:px-8 lg:grid-cols-[1.1fr_1fr] lg:items-start lg:pt-16">
        <div className="flex flex-col">
          <h1 className="max-w-[14ch] font-display text-4xl leading-[1.02] font-extrabold tracking-tight sm:text-6xl lg:text-7xl">
            {t.heroTitle}
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-soft sm:mt-6 sm:text-lg">
            {t.heroBody}
          </p>
          <button
            type="button"
            onClick={onSample}
            className="mt-6 inline-flex min-h-12 items-center gap-2 self-start rounded-xl bg-marker px-5 font-semibold text-ink hover:brightness-95 lg:hidden"
          >
            {t.trySample} <span aria-hidden className="rtl:rotate-180">→</span>
          </button>
          <DocFan t={t} lang={lang} />
        </div>

        <section
          aria-labelledby="upload-title"
          className="rounded-2xl bg-white p-6 text-ink shadow-2xl sm:p-8"
        >
          <h2
            id="upload-title"
            className="font-display text-2xl font-extrabold"
          >
            {t.uploadTitle}
          </h2>
          <div
            role="tablist"
            aria-label={t.uploadTitle}
            className="mt-4 grid grid-cols-3 gap-1 rounded-xl bg-paper p-1"
          >
            {(["file", "link", "text"] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={mode === m}
                onClick={() => setMode(m)}
                className={`min-h-11 rounded-lg px-1 text-sm leading-tight font-semibold ${mode === m ? "bg-white text-ink shadow" : "text-mute hover:text-ink"}`}
              >
                {m === "file"
                  ? t.tabUpload
                  : m === "link"
                    ? t.tabLink
                    : t.tabText}
              </button>
            ))}
          </div>

          {/* Both panels share one grid cell, so switching tabs never changes the card's height. */}
          <div className="grid">
            <form
              className={`mt-5 [grid-area:1/1] ${mode === "link" ? "" : "invisible"}`}
              inert={mode !== "link"}
              onSubmit={(e) => {
                e.preventDefault();
                if (urlOk) onLink(url.trim());
              }}
            >
              <label htmlFor="link" className="font-semibold">
                {t.linkLabel}
              </label>
              <input
                id="link"
                type="url"
                inputMode="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder={t.linkPlaceholder}
                className="mt-2 min-h-12 w-full rounded-xl border-2 border-line px-4 focus:border-violet focus:outline-none"
              />
              <p className="mt-2 text-sm text-mute">{t.linkHint}</p>
              <button
                type="submit"
                disabled={!urlOk}
                className="mt-5 min-h-14 w-full rounded-xl bg-violet text-lg font-semibold text-white hover:bg-violet-dark disabled:cursor-not-allowed disabled:bg-line disabled:text-mute"
              >
                {t.linkButton}
              </button>
            </form>
            <form
              className={`mt-5 flex flex-col [grid-area:1/1] ${mode === "text" ? "" : "invisible"}`}
              inert={mode !== "text"}
              onSubmit={(e) => {
                e.preventDefault();
                if (textOk) onText(pasted.trim());
              }}
            >
              <label htmlFor="pasted" className="font-semibold">
                {t.textLabel}
              </label>
              <textarea
                id="pasted"
                value={pasted}
                onChange={(e) => setPasted(e.target.value.slice(0, 120_000))}
                placeholder={t.textPlaceholder}
                className="mt-2 min-h-32 w-full flex-1 resize-none rounded-xl border-2 border-line px-4 py-3 text-sm focus:border-violet focus:outline-none"
              />
              <p className="mt-2 text-sm text-mute">{t.textHint}</p>
              <button
                type="submit"
                disabled={!textOk}
                className="mt-5 min-h-14 w-full rounded-xl bg-violet text-lg font-semibold text-white hover:bg-violet-dark disabled:cursor-not-allowed disabled:bg-line disabled:text-mute"
              >
                {t.textButton}
              </button>
            </form>
            <div
              className={`[grid-area:1/1] ${mode === "file" ? "" : "invisible"}`}
              inert={mode !== "file"}
            >
              <p className="mt-4 text-mute">{t.uploadHint}</p>

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setOver(true);
                }}
                onDragLeave={() => setOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setOver(false);
                  addFiles(e.dataTransfer.files);
                }}
                className={`mt-5 flex flex-col items-center gap-2 rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors ${
                  over ? "border-violet bg-duty" : "border-line bg-paper"
                }`}
              >
                <input
                  ref={input}
                  id="file"
                  type="file"
                  multiple
                  accept={ACCEPT.join(",")}
                  className="peer sr-only"
                  onChange={(e) => {
                    if (e.target.files) addFiles(e.target.files);
                    e.target.value = "";
                  }}
                />
                <label
                  htmlFor="file"
                  className="inline-flex min-h-12 cursor-pointer items-center rounded-xl border-2 border-violet bg-white px-6 font-semibold text-violet peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-violet hover:bg-duty"
                >
                  {files.length ? t.addMore : t.choose}
                </label>
                <span className="text-sm text-mute">{t.dropHere}</span>
              </div>

              {inputError && (
                <p role="alert" className="mt-3 font-semibold text-risk">
                  {inputError}
                </p>
              )}

              {files.length > 0 && (
                <ol className="mt-4 space-y-2">
                  {files.map((f, i) => (
                    <li
                      key={`${f.name}-${i}`}
                      className="flex items-center justify-between gap-3 rounded-lg bg-paper px-3 py-2"
                    >
                      <span className="min-w-0 truncate text-sm">
                        <span className="mr-2 font-semibold text-mute">
                          {i + 1}.
                        </span>
                        {f.name}
                        <span className="ml-2 text-mute">
                          {Math.max(1, Math.round(f.size / 1024))} KB
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setFiles(files.filter((_, j) => j !== i))
                        }
                        className="min-h-9 shrink-0 rounded-md px-2 text-sm font-semibold text-risk hover:bg-cons"
                      >
                        {t.remove}
                      </button>
                    </li>
                  ))}
                </ol>
              )}

              <label className="mt-5 flex items-start gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={keep}
                  onChange={(e) => setKeep(e.target.checked)}
                  className="mt-0.5 size-5 accent-violet"
                />
                <span>{t.keep}</span>
              </label>

              <button
                type="button"
                disabled={!files.length}
                onClick={onRead}
                className="mt-5 min-h-14 w-full rounded-xl bg-violet text-lg font-semibold text-white hover:bg-violet-dark disabled:cursor-not-allowed disabled:bg-line disabled:text-mute"
              >
                {t.readButton}
              </button>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
            <button
              type="button"
              onClick={onSample}
              className="min-h-11 rounded-lg px-1 font-semibold text-violet underline decoration-2 underline-offset-4 hover:text-violet-dark"
            >
              {t.trySample}
            </button>
            <span className="text-sm text-mute">{t.sampleNote}</span>
          </div>
          <button
            type="button"
            onClick={onForeignSample}
            className="mt-1 min-h-10 rounded-lg px-1 text-left text-sm font-semibold text-mute underline underline-offset-4 hover:text-ink"
          >
            {t.tryForeignSample}
          </button>

          <p className="mt-4 rounded-lg bg-deadline px-4 py-3 text-sm leading-relaxed">
            {t.privacy}
          </p>
        </section>
      </div>
    </main>
  );
}

/** Five coloured pages, one per thing DeadEnd pulls out; the front one shows a risky line circled in red. */
function DocFan({ t, lang }: { t: Dict; lang: Lang }) {
  const cards = [
    { label: t.deadlines, bg: "bg-tangerine", x: 0, y: 44, r: -14 },
    { label: t.amounts, bg: "bg-mint", x: 70, y: 22, r: -7 },
    { label: t.consequences, bg: "bg-pink", x: 300, y: 44, r: 14 },
    { label: t.obligations, bg: "bg-sky", x: 230, y: 22, r: 7 },
  ];
  const lines = (
    <>
      <span className="block h-2 rounded bg-ink/20" />
      <span className="block h-2 rounded bg-ink/20" />
      <span className="block h-2 w-3/5 rounded bg-ink/20" />
    </>
  );
  return (
    <div
      aria-hidden
      className="relative mt-8 h-[215px] w-[332px] sm:mt-12 sm:h-[290px] sm:w-[460px]"
    >
      <div className="absolute top-0 left-0 h-[290px] w-[460px] origin-top-left scale-[0.72] sm:scale-100">
        {cards.map((c) => (
          <div
            key={c.label}
            style={{ left: c.x, top: c.y, transform: `rotate(${c.r}deg)` }}
            className={`absolute flex h-[210px] w-[155px] flex-col gap-2.5 rounded-xl ${c.bg} p-4 text-ink shadow-[0_14px_30px_rgb(10_2_22_/_0.45)]`}
          >
            <span
              className={`text-sm font-bold ${c.r > 0 ? "text-right" : ""}`}
            >
              {c.label}
            </span>
            {lines}
          </div>
        ))}
        <div
          style={{ left: 150, top: 6 }}
          className="absolute flex h-[230px] w-[170px] flex-col gap-2.5 rounded-xl bg-marker p-4 text-ink shadow-[0_18px_36px_rgb(10_2_22_/_0.5)]"
        >
          <span className="text-sm font-bold">{t.risks}</span>
          <span className="block h-2 rounded bg-ink/20" />
          <span className="mt-2 font-doc text-[13px] leading-snug">
            {lang === "id"
              ? "Penerima yang menolak wajib membayar ganti rugi sebesar"
              : "Recipients who refuse must pay compensation of"}
          </span>
          <span className="-mx-1 -rotate-3 self-start rounded-full border-[3px] border-risk px-2 py-1 font-doc text-base font-semibold">
            {lang === "id" ? "Rp50.000.000" : "IDR 50,000,000"}
          </span>
          <span className="mt-auto rounded-md bg-white px-2 py-1 text-center text-xs font-bold text-risk">
            {t.exampleCaption}
          </span>
        </div>
      </div>
    </div>
  );
}

function Reading({
  t,
  step,
  retryIn,
}: {
  t: Dict;
  step: number;
  retryIn: number;
}) {
  const steps = [t.stepRead, t.stepExplain, t.stepCheck];
  return (
    <main className="mx-auto max-w-2xl px-5 py-16">
      <h1 className="font-display text-4xl font-extrabold">{t.readingTitle}</h1>
      <p className="mt-2 text-mute">{t.readingHint}</p>
      {retryIn > 0 && (
        <p
          role="status"
          className="mt-4 rounded-lg bg-marker px-4 py-3 font-semibold"
        >
          {t.retrying(retryIn)}
        </p>
      )}
      <ol className="mt-8 space-y-3" aria-live="polite">
        {steps.map((s, i) => (
          <li
            key={s}
            className={`flex items-center justify-between gap-4 rounded-xl border px-5 py-4 text-lg ${
              i < step
                ? "border-transparent bg-money"
                : i === step
                  ? "border-ink bg-white"
                  : "border-line bg-paper text-mute"
            }`}
          >
            <span className="font-semibold">{s}</span>
            <span aria-hidden className="text-sm">
              {i < step ? "✓" : i === step ? <Dots /> : ""}
            </span>
          </li>
        ))}
      </ol>
    </main>
  );
}

function Dots() {
  return (
    <span className="inline-flex gap-1">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="size-2 animate-pulse rounded-full bg-violet"
          style={{ animationDelay: `${i * 150}ms` }}
        />
      ))}
    </span>
  );
}
