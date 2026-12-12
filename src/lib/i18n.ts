import { MORE } from "./i18n-more";
import type { Lang } from "./schema";

const en = {
  tagline: "Find the dead end in a scholarship guidebook",
  exampleCaption: "Risky term",
  heroTitle: "Find the dead end before you sign.",
  heroBody:
    "Upload a scholarship guidebook or paste its link. DeadEnd explains it in plain words and in your language, pulls out every deadline and amount, gives you a checklist, checks your files against its rules, and warns you about risky terms. Every point shows the exact line it came from.",
  uploadTitle: "Your document",
  tabUpload: "Upload a file",
  tabLink: "Paste a link",
  linkLabel: "Link to the official PDF or web page",
  linkPlaceholder: "https://example.org/scholarship-guidebook.pdf",
  linkButton: "Read this link",
  linkHint: "A public PDF, image or web page. Pages behind a login can't be read.",
  readingHint: "This usually takes 30 to 60 seconds. Keep this page open.",
  retrying: (n: number) => `The free AI is busy. Trying again in ${n} seconds…`,
  filesTitle: "Check my files",
  filesIntro:
    "Attach a file you plan to submit and DeadEnd checks its type and size against the rules in the document. Your files never leave this device.",
  chooseToCheck: "Choose a file to check",
  checkAnother: "Check another file",
  passes: "Passes",
  problem: "Problem",
  checkYourself: "Check yourself",
  allowedTypes: "Allowed types",
  largestSize: "Largest size",
  noFileRules: "The document does not state file types or sizes.",
  sourceLink: "Read from",
  compareTitle: "Compare versions",
  compareIntro:
    "Got last year's guidebook, or an updated one? Add the other version and DeadEnd lists what changed and whether it is better or worse for you.",
  otherIs: "The other version is",
  older: "Older",
  newer: "Newer",
  compareFile: "Choose the other version",
  compareLinkLabel: "or paste its link",
  compareButton: "Compare",
  compareSample: "Try with last year's sample (2026)",
  comparing: "Reading the other version and comparing…",
  before: "Before",
  after: "After",
  worse: "Worse for you",
  better: "Better for you",
  neutral: "Changed",
  added: "New rule",
  removed: "Removed",
  noChanges: "No change in meaning was found between the two versions.",
  droppedChanges: (n: number) => `${n} change${n === 1 ? " was" : "s were"} hidden because the quotes could not be found in both versions.`,
  uploadHint: "A PDF, or a photo of each page (JPG or PNG). At least 2 pages works best.",
  choose: "Choose files",
  addMore: "Add more pages",
  dropHere: "or drop them here",
  remove: "Remove",
  readButton: "Explain my document",
  trySample: "Try the sample guidebook",
  sampleNote: "A made-up, 3-page scholarship guidebook",
  tryForeignSample: "Or try a guidebook written in Indonesian, explained in your language",
  explainIn: "Explain in",
  privacy:
    "Use made-up or sample documents only. Files are sent to Google's Gemini AI to be read, and on the free tier Google may use them to improve its products. DeadEnd's server keeps nothing.",
  keep: "Keep this document on this device after I close the page",
  readingTitle: "Reading your document",
  steps: ["Upload", "Read", "Understand"],
  stepRead: "Reading the text",
  stepExplain: "Explaining it in plain words",
  stepCheck: "Checking every point against the document",
  page: "page",
  pageShort: "p.",
  summary: "Summary",
  simpleWords: "Simple words",
  readAloud: "Read aloud",
  stop: "Stop",
  keyFacts: "Key facts",
  checklist: "Next steps",
  risks: "Watch out",
  ask: "Ask",
  deadlines: "Deadlines",
  amounts: "Money",
  obligations: "What you must do",
  consequences: "If you don't",
  noneFound: "Nothing of this kind in the document.",
  addToCalendar: "Add to Google Calendar",
  downloadIcs: ".ics file",
  done: "done",
  of: "of",
  highRisk: "High risk",
  mediumRisk: "Worth checking",
  showInDoc: "Show in document",
  foundIn: "Found in the document,",
  foundHint: "Code checked that these exact words are in the document",
  translationLabel: "Translation",
  translationHint: "Translated by AI so you can read it. The original words above are the ones checked against the document.",
  printChecklist: "Save or print",
  backToPoint: "Back to the point",
  fromDoc: "From the document",
  documentText: "Text read from your document",
  documentNote: "Tap any quote on the right to find it here.",
  askPlaceholder: "Ask about this document",
  send: "Ask",
  suggestions: ["When is the deadline?", "What happens if I quit university?", "Can I get a laptop allowance?"],
  notAdvice:
    "DeadEnd explains documents. It is not legal, financial or medical advice. Check anything important with the office that issued the document.",
  askPro: "When to ask a person",
  dropped: (n: number) =>
    `${n} point${n === 1 ? " was" : "s were"} hidden because the quote could not be found in the document.`,
  deleteAll: "Delete everything",
  deleted: "Everything was deleted from this page and this device.",
  newDoc: "New document",
  simulated: "Simulated results: the AI is in demo mode (MOCK_AI=true), answers are fixed sample data.",
  errorTitle: "That didn't work",
  tryAgain: "Try again",
  unreadable: "We can't read this clearly enough to explain it safely. Take a sharper photo in good light, with the whole page in view.",
  tooBig: "This file is larger than 4 MB. Upload fewer pages, or a smaller photo.",
  badType: "Use a PDF, JPG, PNG or WebP file.",
  tooMany: "Upload up to 10 files at a time.",
  thinking: "Looking in the document…",
  docDoesntSay: "Not in the document",
  langSwitching: "Explaining again in the new language…",
  checkedBy: "Every point below was matched to the document's own words by code, not just by the AI.",
  errors: {
    no_key: "The AI is not set up on this server yet (missing or rejected API key).",
    rate_limit: "The free AI quota is used up for the moment. Wait a minute and try again.",
    upstream: "The AI service did not answer. Try again in a minute.",
    bad_output: "The AI gave an answer we could not check, so nothing is shown. Try again.",
    blocked: "The AI refused to read this file. Try another document.",
    network: "No connection. Check your internet and try again.",
    invalid: "Something was missing from the request. Try again.",
  } as Record<string, string>,
};

type Dict = typeof en;

/** English is the default interface; picking a language switches the interface and the explanation. */
export const UI: Dict = en;

export function dictFor(lang: Lang): Dict {
  return lang === "en" ? en : MORE[lang];
}

/** Interface text for an error code from the server, falling back to the server's message. */
export function errorText(code: string, message: string, t: Dict): string {
  if (code === "file_size") return t.tooBig;
  if (code === "file_type") return t.badType;
  return t.errors[code] ?? message;
}
export type { Dict };
