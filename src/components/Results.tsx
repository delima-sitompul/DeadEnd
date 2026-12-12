"use client";

import { Translation } from "./Translation";
import { useEffect, useMemo, useState } from "react";
import {
  RequestError,
  ask,
  downloadIcs,
  formatAmount,
  formatDate,
  googleCalendarUrl,
} from "@/lib/client";
import { checkFileAgainstRule, formatKb, type FileCheck } from "@/lib/verify";
import { errorText, type Dict } from "@/lib/i18n";
import {
  LANGUAGES,
  type ChatAnswer,
  type Checked,
  type Explained,
  type Fact,
  type FileRule,
  type Lang,
  type Page,
  type Span,
} from "@/lib/schema";
import Compare from "./Compare";
import DocView from "./DocView";

type Tone =
  | "plain"
  | "deadline"
  | "amount"
  | "obligation"
  | "consequence"
  | "step"
  | "risk";
type Show = (c: Checked, tone?: Tone) => void;
const TONE_BG: Record<Tone, string> = {
  plain: "bg-plum",
  deadline: "bg-tangerine",
  amount: "bg-mint",
  obligation: "bg-sky",
  consequence: "bg-pink",
  step: "bg-marker",
  risk: "bg-pink",
};

type Props = {
  t: Dict;
  lang: Lang;
  pages: Page[];
  explained: Explained;
  source: string;
  retryIn: number;
  switching: boolean;
  done: string[];
  setDone: (d: string[]) => void;
  chat: { q: string; a: ChatAnswer }[];
  setChat: (c: { q: string; a: ChatAnswer }[]) => void;
};

export default function Results({
  t,
  lang,
  pages,
  explained,
  source,
  retryIn,
  switching,
  done,
  setDone,
  chat,
  setChat,
}: Props) {
  const [active, setActive] = useState<Span | null>(null);
  const [tone, setTone] = useState<Tone>("plain");
  const ex = explained;

  const spans = useMemo(() => {
    const all: (Checked | undefined)[] = [
      ...ex.key_facts,
      ...ex.checklist,
      ...ex.risks,
      ...chat.flatMap((c) => c.a.quotes),
    ];
    return all.flatMap((c) => (c?.span ? [c.span] : []));
  }, [ex, chat]);

  // On phones the document sits below the results; remember where the reader was so they can jump back.
  const [returnTo, setReturnTo] = useState<number | null>(null);
  const show = (c: Checked, t: Tone = "plain") => {
    if (!c.span) return;
    if (window.matchMedia("(max-width: 1023px)").matches)
      setReturnTo(window.scrollY);
    setActive({ ...c.span });
    setTone(t);
  };

  const sections = [
    ["summary", t.summary],
    ["facts", t.keyFacts],
    ["steps", t.checklist],
    ["files", t.filesTitle],
    ["risks", t.risks],
    ["ask", t.ask],
    ["compare", t.compareTitle],
  ] as const;

  return (
    <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] gap-8 px-5 py-8 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      {returnTo !== null && (
        <button
          type="button"
          onClick={() => {
            window.scrollTo({ top: returnTo, behavior: "smooth" });
            setReturnTo(null);
          }}
          className="fixed right-4 bottom-4 z-30 min-h-12 rounded-full bg-plum px-5 text-sm font-semibold text-white shadow-lg lg:hidden print:hidden"
        >
          ↑ {t.backToPoint}
        </button>
      )}
      <aside className="order-2 lg:order-1 print:hidden">
        <div
          className={`rounded-2xl p-5 transition-colors duration-300 lg:sticky lg:top-[calc(var(--header-h,0px)+1.5rem)] lg:h-[calc(100vh-var(--header-h,0px)-3rem)] ${TONE_BG[tone]} ${
            tone === "plain" ? "on-dark" : ""
          }`}
        >
          <DocView
            pages={pages}
            spans={spans}
            active={active}
            ring={tone === "risk"}
            light={tone !== "plain"}
            label={t.documentText}
            note={t.documentNote}
            pageWord={t.page}
          />
        </div>
      </aside>

      <main
        className={`order-1 min-w-0 lg:order-2 ${switching ? "opacity-50" : ""}`}
        aria-busy={switching}
      >
        {switching && (
          <p
            role="status"
            className="mb-4 rounded-lg bg-marker px-4 py-3 font-semibold"
          >
            {retryIn > 0 ? t.retrying(retryIn) : t.langSwitching}
          </p>
        )}
        <p dir="auto" className="text-sm font-semibold text-mute">
          {ex.doc_kind}
        </p>
        <h1
          dir="auto"
          className="mt-1 font-display text-3xl leading-tight font-extrabold tracking-tight sm:text-5xl"
        >
          {ex.doc_title}
        </h1>
        {source && (
          <p className="mt-2 truncate text-sm text-mute" dir="ltr">
            {t.sourceLink}{" "}
            <a
              href={source}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-violet underline"
            >
              {source}
            </a>
          </p>
        )}

        <nav
          aria-label="Sections"
          data-print="hide"
          className="no-scrollbar sticky top-[var(--header-h,0px)] z-10 -mx-1 mt-5 flex gap-2 overflow-x-auto bg-paper/95 px-1 py-3 backdrop-blur sm:flex-wrap"
        >
          {sections.map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              className="shrink-0 rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold hover:border-violet"
            >
              {label}
            </a>
          ))}
        </nav>

        <p className="mt-3 rounded-xl border-l-4 border-violet bg-white px-4 py-3 text-sm leading-relaxed">
          {t.notAdvice}
        </p>

        <Summary t={t} lang={lang} ex={ex} />
        <Facts t={t} lang={lang} ex={ex} show={show} />
        <Steps
          t={t}
          lang={lang}
          ex={ex}
          show={show}
          done={done}
          setDone={setDone}
        />
        <Files t={t} ex={ex} show={show} />
        <Risks t={t} ex={ex} show={show} />
        <Ask
          t={t}
          lang={lang}
          pages={pages}
          chat={chat}
          setChat={setChat}
          show={show}
        />

        <Compare
          t={t}
          lang={lang}
          pages={pages}
          retryIn={retryIn}
          onShow={(c) => show(c, "plain")}
        />

        <section className="mt-10 rounded-2xl bg-duty p-6">
          <h2 className="font-display text-xl font-extrabold">{t.askPro}</h2>
          <p dir="auto" className="mt-2 leading-relaxed">
            {ex.ask_a_professional}
          </p>
        </section>

        <p className="mt-6 text-sm text-mute">
          {t.checkedBy} {ex.dropped > 0 && t.dropped(ex.dropped)}
        </p>
      </main>
    </div>
  );
}

function H2({
  id,
  children,
  extra,
}: {
  id: string;
  children: React.ReactNode;
  extra?: React.ReactNode;
}) {
  return (
    <div
      className="mt-9 mb-3 flex sm:mt-12 sm:mb-4 flex-wrap items-end justify-between gap-3"
      id={id}
    >
      <h2 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
        {children}
      </h2>
      {extra}
    </div>
  );
}

function QuoteButton({
  c,
  t,
  onShow,
}: {
  c: Checked;
  t: Dict;
  onShow: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onShow}
      title={t.showInDoc}
      className="group mt-3 block w-full rounded-md border-l-4 border-marker bg-paper/70 px-3 py-2 text-left hover:bg-marker/30"
    >
      <span
        dir="auto"
        className="block font-doc text-sm leading-6 text-ink sm:text-[15px]"
      >
        “{c.quote}”
      </span>
      <Translation c={c} t={t} />
      <span className="mt-1 flex flex-wrap items-center gap-x-2 text-xs font-semibold text-mute group-hover:text-ink">
        <span className="text-ok" title={t.foundHint}>
          ✓ {t.foundIn} {t.pageShort} {c.page}
        </span>
        <span aria-hidden>·</span>
        <span className="print:hidden">{t.showInDoc}</span>
      </span>
    </button>
  );
}

/* ---------- summary with simple mode and read-aloud ---------- */

function Summary({ t, lang, ex }: { t: Dict; lang: Lang; ex: Explained }) {
  const [simple, setSimple] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const lines = simple ? ex.simple_summary : ex.summary;
  const canSpeak = typeof window !== "undefined" && "speechSynthesis" in window;

  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  const speak = () => {
    const synth = window.speechSynthesis;
    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }
    const u = new SpeechSynthesisUtterance(lines.join(" "));
    u.lang = LANGUAGES[lang].speech;
    const voice = synth
      .getVoices()
      .find((v) => v.lang.toLowerCase().startsWith(lang));
    if (voice) u.voice = voice;
    u.rate = simple ? 0.85 : 0.95;
    u.onend = u.onerror = () => setSpeaking(false);
    synth.cancel();
    synth.speak(u);
    setSpeaking(true);
  };

  return (
    <section aria-labelledby="summary">
      <H2
        id="summary"
        extra={
          <div className="flex flex-wrap gap-2 print:hidden">
            <button
              type="button"
              aria-pressed={simple}
              onClick={() => setSimple(!simple)}
              className={`min-h-10 rounded-lg border-2 px-3 text-sm font-semibold ${simple ? "border-ink bg-marker" : "border-line bg-white"}`}
            >
              {t.simpleWords}
            </button>
            {canSpeak && (
              <button
                type="button"
                onClick={speak}
                className="min-h-10 rounded-lg bg-ink px-3 text-sm font-semibold text-white hover:bg-plum"
              >
                {speaking ? t.stop : t.readAloud}
              </button>
            )}
          </div>
        }
      >
        {t.summary}
      </H2>
      <div
        className={`rounded-2xl bg-white p-6 ${simple ? "text-2xl leading-relaxed" : "text-lg leading-relaxed"}`}
      >
        {lines.map((l, i) => (
          <p key={i} dir="auto" className={i ? "mt-3" : ""}>
            {l}
          </p>
        ))}
      </div>
    </section>
  );
}

/* ---------- key facts ---------- */

const GROUPS: {
  kind: Fact["kind"];
  bg: string;
  key: "deadlines" | "amounts" | "obligations" | "consequences";
}[] = [
  { kind: "deadline", bg: "bg-tangerine", key: "deadlines" },
  { kind: "amount", bg: "bg-mint", key: "amounts" },
  { kind: "obligation", bg: "bg-sky", key: "obligations" },
  { kind: "consequence", bg: "bg-pink", key: "consequences" },
];

function Facts({
  t,
  lang,
  ex,
  show,
}: {
  t: Dict;
  lang: Lang;
  ex: Explained;
  show: Show;
}) {
  return (
    <section aria-labelledby="facts">
      <H2 id="facts">{t.keyFacts}</H2>
      <div className="grid gap-4 xl:grid-cols-2">
        {GROUPS.map((g) => {
          const items = ex.key_facts.filter((f) => f.kind === g.kind);
          return (
            <div key={g.kind} className={`rounded-2xl ${g.bg} p-3 sm:p-5`}>
              <h3 className="font-display text-xl font-extrabold">
                {t[g.key]}
              </h3>
              {items.length === 0 && (
                <p className="mt-2 font-semibold">{t.noneFound}</p>
              )}
              <ul className="mt-3 space-y-3">
                {items.map((f, i) => (
                  <li key={i} className="rounded-xl bg-white p-3 sm:p-4">
                    <p dir="auto" className="text-sm font-semibold text-mute">
                      {f.label}
                    </p>
                    {f.date && (
                      <p className="mt-1 font-display text-2xl font-extrabold">
                        {formatDate(f.date, lang)}
                      </p>
                    )}
                    {f.amount !== null && (
                      <p className="mt-1 font-display text-2xl font-extrabold">
                        {formatAmount(f.amount, f.currency, lang)}
                      </p>
                    )}
                    <p dir="auto" className="mt-1 leading-relaxed">
                      {f.value}
                    </p>
                    {f.date && (
                      <CalendarLinks
                        t={t}
                        title={`${f.label}: ${ex.doc_title}`}
                        iso={f.date}
                        details={f.value}
                      />
                    )}
                    <QuoteButton c={f} t={t} onShow={() => show(f, f.kind)} />
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function CalendarLinks({
  t,
  title,
  iso,
  details,
}: {
  t: Dict;
  title: string;
  iso: string;
  details: string;
}) {
  return (
    <div className="mt-3 flex flex-wrap items-center gap-2 print:hidden">
      <a
        href={googleCalendarUrl(title, iso, details)}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-10 items-center rounded-lg bg-violet px-3 text-sm font-semibold text-white hover:bg-violet-dark"
      >
        {t.addToCalendar}
      </a>
      <button
        type="button"
        onClick={() => downloadIcs(title, iso, details)}
        className="min-h-10 rounded-lg border border-line bg-white px-3 text-sm font-semibold hover:border-violet"
      >
        {t.downloadIcs}
      </button>
    </div>
  );
}

/* ---------- checklist ---------- */

function Steps({
  t,
  lang,
  ex,
  show,
  done,
  setDone,
}: {
  t: Dict;
  lang: Lang;
  ex: Explained;
  show: Show;
  done: string[];
  setDone: (d: string[]) => void;
}) {
  const keyOf = (i: number) => `${i}:${ex.checklist[i].quote.slice(0, 40)}`;
  const count = ex.checklist.filter((_, i) => done.includes(keyOf(i))).length;
  return (
    <section aria-labelledby="steps">
      <H2
        id="steps"
        extra={
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-white px-3 py-1 text-sm font-semibold">
              {count} {t.of} {ex.checklist.length} {t.done}
            </span>
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-10 rounded-lg border-2 border-ink bg-white px-3 text-sm font-semibold hover:bg-marker print:hidden"
            >
              {t.printChecklist}
            </button>
          </div>
        }
      >
        {t.checklist}
      </H2>
      <ol className="space-y-3">
        {ex.checklist.map((s, i) => {
          const k = keyOf(i);
          const on = done.includes(k);
          return (
            <li
              key={k}
              className={`rounded-xl border-2 bg-white p-4 ${on ? "border-ok/40" : "border-transparent"}`}
            >
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() =>
                    setDone(on ? done.filter((d) => d !== k) : [...done, k])
                  }
                  className="mt-1 size-6 shrink-0 accent-ok"
                />
                <span
                  dir="auto"
                  className={`text-lg leading-snug ${on ? "text-mute line-through" : ""}`}
                >
                  {s.task}
                </span>
              </label>
              {s.due && (
                <div className="mt-2 pl-9">
                  <span className="rounded-md bg-deadline px-2 py-1 text-sm font-semibold">
                    {formatDate(s.due, lang)}
                  </span>
                  <CalendarLinks
                    t={t}
                    title={s.task}
                    iso={s.due}
                    details={ex.doc_title}
                  />
                </div>
              )}
              <div className="pl-9">
                <QuoteButton c={s} t={t} onShow={() => show(s, "step")} />
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/* ---------- the reader's own files, checked in the browser ---------- */

function Files({ t, ex, show }: { t: Dict; ex: Explained; show: Show }) {
  const rules = ex.file_rules ?? [];
  return (
    <section aria-labelledby="files">
      <H2 id="files">{t.filesTitle}</H2>
      <p className="mb-4 max-w-2xl leading-relaxed text-mute">{t.filesIntro}</p>
      {rules.length === 0 && (
        <p className="rounded-xl bg-white p-5 text-mute">{t.noFileRules}</p>
      )}
      <ul className="grid gap-4 xl:grid-cols-2">
        {rules.map((r, i) => (
          <FileRuleCard
            key={`${ex.lang}-${r.page}-${r.span?.start ?? i}`}
            rule={r}
            t={t}
            onShow={() => show(r, "step")}
          />
        ))}
      </ul>
    </section>
  );
}

function FileRuleCard({
  rule,
  t,
  onShow,
}: {
  rule: FileRule;
  t: Dict;
  onShow: () => void;
}) {
  const [result, setResult] = useState<{
    name: string;
    size: number;
    check: FileCheck;
  } | null>(null);
  const checkable = rule.formats.length > 0 || rule.max_kb !== null;
  const id = `rule-${rule.page}-${rule.span?.start ?? rule.document.length}`;
  return (
    <li className="flex flex-col rounded-2xl border-2 border-line bg-white p-5">
      <h3 dir="auto" className="font-display text-xl font-extrabold">
        {rule.document}
      </h3>
      <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
        {rule.formats.length > 0 && (
          <>
            <dt className="text-mute">{t.allowedTypes}</dt>
            <dd className="font-semibold">
              {rule.formats.map((f) => f.toUpperCase()).join(", ")}
            </dd>
          </>
        )}
        {rule.max_kb !== null && (
          <>
            <dt className="text-mute">{t.largestSize}</dt>
            <dd className="font-semibold">{formatKb(rule.max_kb)}</dd>
          </>
        )}
      </dl>
      {rule.other && (
        <p className="mt-3 rounded-lg bg-deadline px-3 py-2 text-sm">
          <span className="font-bold text-warn">{t.checkYourself}:</span>{" "}
          <span dir="auto">{rule.other}</span>
        </p>
      )}

      {checkable && (
        <div className="mt-4">
          <input
            id={id}
            type="file"
            className="peer sr-only"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f)
                setResult({
                  name: f.name,
                  size: f.size,
                  check: checkFileAgainstRule(f, rule),
                });
              e.target.value = "";
            }}
          />
          <label
            htmlFor={id}
            className="inline-flex min-h-11 cursor-pointer items-center rounded-lg border-2 border-violet px-4 text-sm font-semibold text-violet peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-violet hover:bg-duty"
          >
            {result ? t.checkAnother : t.chooseToCheck}
          </label>
          {result && (
            <div
              role="status"
              className={`mt-3 rounded-lg border-2 p-3 ${result.check.ok ? "border-ok/40 bg-money" : "border-risk bg-cons"}`}
            >
              <p className="text-sm">
                <span
                  className={`mr-2 rounded px-2 py-0.5 text-xs font-bold text-white ${result.check.ok ? "bg-ok" : "bg-risk"}`}
                >
                  {result.check.ok ? t.passes : t.problem}
                </span>
                <span className="font-semibold">{result.name}</span> (
                {formatKb(result.size / 1024)})
              </p>
              {result.check.problems.map((p) => (
                <p key={p} className="mt-1 text-sm">
                  {p}
                </p>
              ))}
            </div>
          )}
        </div>
      )}
      <div className="mt-auto">
        <QuoteButton c={rule} t={t} onShow={onShow} />
      </div>
    </li>
  );
}

/* ---------- risky terms ---------- */

function Risks({ t, ex, show }: { t: Dict; ex: Explained; show: Show }) {
  const sorted = [...ex.risks].sort((a, b) =>
    a.level === b.level ? 0 : a.level === "high" ? -1 : 1,
  );
  return (
    <section aria-labelledby="risks">
      <H2 id="risks">{t.risks}</H2>
      {sorted.length === 0 && (
        <p className="rounded-xl bg-white p-5 text-mute">{t.noneFound}</p>
      )}
      <ul className="space-y-4">
        {sorted.map((r, i) => (
          <li
            key={i}
            className={`rounded-2xl border-2 bg-white p-4 sm:p-5 ${r.level === "high" ? "border-risk" : "border-warn/40"}`}
          >
            <span
              className={`inline-block rounded-md px-2 py-1 text-xs font-bold ${
                r.level === "high"
                  ? "bg-risk text-white"
                  : "bg-deadline text-warn"
              }`}
            >
              {r.level === "high" ? t.highRisk : t.mediumRisk}
            </span>
            <h3
              dir="auto"
              className="mt-2 font-display text-xl font-extrabold sm:text-2xl"
            >
              {r.title}
            </h3>
            <p dir="auto" className="mt-1 text-lg leading-relaxed">
              {r.why}
            </p>
            <QuoteButton c={r} t={t} onShow={() => show(r, "risk")} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- grounded chat ---------- */

function Ask({
  t,
  lang,
  pages,
  chat,
  setChat,
  show,
}: {
  t: Dict;
  lang: Lang;
  pages: Page[];
  chat: { q: string; a: ChatAnswer }[];
  setChat: (c: { q: string; a: ChatAnswer }[]) => void;
  show: Show;
}) {
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const send = async (question: string) => {
    const text = question.trim();
    if (text.length < 2 || busy) return;
    setBusy(true);
    setErr("");
    try {
      const a = await ask(pages, text, lang);
      setChat([...chat, { q: text, a }]);
      setQ("");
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

  return (
    <section aria-labelledby="ask" className="print:hidden">
      <H2 id="ask">{t.ask}</H2>
      <div className="rounded-2xl bg-white p-5">
        <ol className="space-y-5" aria-live="polite">
          {chat.map((c, i) => (
            <li key={i}>
              <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-violet px-4 py-2 text-white">
                {c.q}
              </p>
              <div
                className={`mt-2 max-w-[92%] rounded-2xl rounded-bl-sm p-4 ${c.a.found ? "bg-paper" : "bg-deadline"}`}
              >
                {!c.a.found && (
                  <p className="mb-1 text-xs font-bold text-warn">
                    {t.docDoesntSay}
                  </p>
                )}
                <p dir="auto" className="leading-relaxed">
                  {c.a.answer}
                </p>
                {c.a.quotes.map((qt, j) => (
                  <QuoteButton
                    key={j}
                    c={qt}
                    t={t}
                    onShow={() => show(qt, "plain")}
                  />
                ))}
              </div>
            </li>
          ))}
          {busy && <li className="text-mute">{t.thinking}</li>}
        </ol>

        {t.suggestions.some((s) => !chat.some((c) => c.q === s)) && (
          <div className="flex flex-wrap gap-2">
            {t.suggestions
              .filter((s) => !chat.some((c) => c.q === s))
              .map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => send(s)}
                  disabled={busy}
                  className="min-h-10 rounded-full border border-line px-4 text-sm font-semibold hover:border-violet"
                >
                  {s}
                </button>
              ))}
          </div>
        )}

        <form
          className="mt-5 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            send(q);
          }}
        >
          <label htmlFor="question" className="peer sr-only">
            {t.askPlaceholder}
          </label>
          <input
            id="question"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            maxLength={500}
            placeholder={t.askPlaceholder}
            className="min-h-12 min-w-0 flex-1 rounded-xl border-2 border-line px-4 focus:border-violet focus:outline-none"
          />
          <button
            type="submit"
            disabled={busy || q.trim().length < 2}
            className="min-h-12 rounded-xl bg-violet px-5 font-semibold text-white hover:bg-violet-dark disabled:bg-line disabled:text-mute"
          >
            {t.send}
          </button>
        </form>
        {err && (
          <p role="alert" className="mt-2 font-semibold text-risk">
            {err}
          </p>
        )}
      </div>
    </section>
  );
}
