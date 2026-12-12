"use client";

import type { ChatAnswer, Compared, Explained, Lang, Page } from "./schema";

export type ApiError = { error: string; message: string };
export class RequestError extends Error {
  constructor(public code: string, message: string) {
    super(message);
  }
}

let retryListener: ((seconds: number) => void) | null = null;
/** Lets the page show "trying again in N seconds" while a busy request waits. */
export function onRetry(fn: ((seconds: number) => void) | null) {
  retryListener = fn;
}

async function post<T>(url: string, body: BodyInit, json = true, attempt = 0): Promise<T & { simulated?: boolean }> {
  let res: Response;
  try {
    res = await fetch(url, {
      method: "POST",
      body,
      headers: json ? { "content-type": "application/json" } : undefined,
    });
  } catch {
    throw new RequestError("network", "No connection. Check your internet and try again.");
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const e = data as (ApiError & { retry_after?: number | null }) | null;
    // The free AI tier allows a few requests per minute: wait once and try again before giving up.
    if (res.status === 429 && attempt === 0) {
      const wait = Math.min(Math.max(Number(e?.retry_after) || 20, 5), 40);
      for (let s = wait; s > 0; s--) {
        retryListener?.(s);
        await new Promise((r) => setTimeout(r, 1000));
      }
      retryListener?.(0);
      return post<T>(url, body, json, attempt + 1);
    }
    if (res.status === 413) throw new RequestError("file_size", e?.message ?? "File too large.");
    throw new RequestError(e?.error ?? "server", e?.message ?? `The server answered ${res.status}.`);
  }
  return data;
}

export type ReadResponse = { readable: boolean; quality_note: string; pages: Page[]; simulated?: boolean };

export async function readFile(file: Blob, name: string, firstPage: number): Promise<ReadResponse> {
  const form = new FormData();
  form.append("file", file, name);
  form.append("firstPage", String(firstPage));
  return post<ReadResponse>("/api/read", form, false);
}

export const readLink = (url: string) =>
  post<ReadResponse & { source?: string }>("/api/link", JSON.stringify({ url }));

export const explain = (pages: Page[], lang: Lang) =>
  post<Explained>("/api/explain", JSON.stringify({ pages, lang }));

export const compare = (oldPages: Page[], newPages: Page[], lang: Lang) =>
  post<Compared>("/api/compare", JSON.stringify({ oldPages, newPages, lang }));

export const ask = (pages: Page[], question: string, lang: Lang) =>
  post<ChatAnswer>("/api/chat", JSON.stringify({ pages, question, lang }));

/** Photos are resized in the browser so each request stays under the 4.5 MB limit of the host. */
export async function shrinkImage(file: File, maxSide = 2200, quality = 0.85): Promise<Blob> {
  if (!file.type.startsWith("image/")) return file;
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return file;
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  if (scale === 1 && file.size < 2_500_000) return file;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b ?? file), "image/jpeg", quality));
}

/* ---------- calendar ---------- */

const ymd = (iso: string) => iso.replaceAll("-", "");
function nextDay(iso: string) {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

export function googleCalendarUrl(title: string, iso: string, details: string) {
  const p = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${ymd(iso)}/${ymd(nextDay(iso))}`,
    details,
  });
  return `https://calendar.google.com/calendar/render?${p}`;
}

export function downloadIcs(title: string, iso: string, details: string) {
  const esc = (s: string) => s.replace(/[\\;,]/g, (c) => "\\" + c).replace(/\n/g, "\\n");
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//DeadEnd//EN",
    "BEGIN:VEVENT",
    `UID:${crypto.randomUUID()}@deadend`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${ymd(iso)}`,
    `DTEND;VALUE=DATE:${ymd(nextDay(iso))}`,
    `SUMMARY:${esc(title)}`,
    `DESCRIPTION:${esc(details)}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${esc(title)}`,
    "TRIGGER:-P3D",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: "deadline.ics" });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function formatDate(iso: string, lang: Lang) {
  return new Date(iso + "T00:00:00Z").toLocaleDateString(lang === "id" ? "id-ID" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function formatAmount(amount: number, currency: string | null, lang: Lang) {
  try {
    return new Intl.NumberFormat(lang === "id" ? "id-ID" : "en-US", {
      style: currency ? "currency" : "decimal",
      currency: currency ?? undefined,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${currency ?? ""} ${amount.toLocaleString()}`.trim();
  }
}

/* ---------- optional storage on this device ---------- */

const KEY = "deadend:v1";
export type Saved = {
  pages: Page[];
  explained: Explained;
  lang: Lang;
  done: string[];
  chat: { q: string; a: ChatAnswer }[];
  simulated: boolean;
};

export function save(data: Saved) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* storage full or blocked: keeping is optional */
  }
}
export function load(): Saved | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Saved) : null;
  } catch {
    return null;
  }
}
export function wipe() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* nothing to remove */
  }
}
