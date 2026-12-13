<p align="center">
  <a href="https://deadend-scholarship.vercel.app"><img src="docs/assets/readme/banner.png" alt="DeadEnd: find the dead end before you sign" width="100%"></a>
</p>

<h3 align="center">Scholarship guidebooks explained in plain words, in the reader's own language.<br>Every point shows the exact line it came from, and code checks that the line is really there.</h3>

<p align="center">
  <b><a href="https://deadend-scholarship.vercel.app">Live app</a></b> ·
  <b><a href="https://drive.google.com/file/d/1hUxPjsBPAD6gi_NS81tm75vDgC4U7b5l/view?usp=sharing">Demo video (2 min)</a></b> ·
  <b><a href="#try-it-as-a-judge">Try it as a judge</a></b> ·
  <b><a href="#how-it-uses-ai">How it uses AI</a></b> ·
  <b><a href="#evaluation">Evaluation</a></b>
</p>

<p align="center">
  <a href="https://deadend-scholarship.vercel.app"><img alt="Live app" src="https://img.shields.io/badge/Live%20app-deadend--scholarship.vercel.app-5B2BD1?style=for-the-badge&logo=vercel&logoColor=white"></a>
</p>
<p align="center">
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white"> <img alt="React" src="https://img.shields.io/badge/React-19-149ECA?style=for-the-badge&logo=react&logoColor=white"> <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white"> <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind%20CSS-4-0EA5E9?style=for-the-badge&logo=tailwindcss&logoColor=white"> <img alt="Google Gemini" src="https://img.shields.io/badge/Google%20Gemini-Flash-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white"> <img alt="zod" src="https://img.shields.io/badge/zod-4-3E67B1?style=for-the-badge&logo=zod&logoColor=white">
</p>
<p align="center">
  <img alt="tests" src="https://img.shields.io/badge/tests-41%20passing-2E9E6A?style=flat-square&logo=vitest&logoColor=white"> <img alt="accessibility" src="https://img.shields.io/badge/axe%20WCAG%202.1%20AA-0%20violations-2E9E6A?style=flat-square"> <img alt="languages" src="https://img.shields.io/badge/languages-8-E0A800?style=flat-square"> <img alt="real links" src="https://img.shields.io/badge/real%20scholarship%20links%20tested-15-FF8B5E?style=flat-square"> <img alt="track" src="https://img.shields.io/badge/Edvinci%20AI%20Hackathon%202026-PS--03%20%C2%B7%20AI%20for%20local%20communities-2A1245?style=flat-square">
</p>

---

## The problem

<img src="docs/assets/readme/logo.svg" width="64" align="right" alt="DeadEnd logo">

**Reader:** a student applying for a scholarship, often the first in their family to do so, and often reading a guidebook that is not in their first language (an international student, or a student applying abroad).<br>
**Document type:** scholarship guidebooks and announcements.

These documents are long, formal and often in a language the reader does not read well. The conditions that cost students the most are rarely on page one: a document that must be legalised, a deadline at 23:59 in another time zone, a duty to repay everything if they leave university, a required period of work after graduating, or permission for the funder to use their photo forever. Students miss them, apply late, or sign up to terms they never noticed. Asking a lawyer is not realistic, and a general chatbot may confidently explain rules the document never says.

**DeadEnd** reads the guidebook (a PDF, a photo of each page, a link to the official page, or text copied from it) and gives the student a plain-language summary in their language, every deadline and amount, what they must do and what happens if they don't, a checklist, warnings about risky terms, a check of their own files against the rules, and a chat that answers only from the document. Students come back every scholarship season, for every new guidebook, announcement or acceptance letter.

## At a glance

<table>
<tr>
<td align="center" valign="top" width="16%"><h2>6 / 6</h2><sub>trap and prompt-injection questions answered &quot;The document doesn't say&quot;</sub></td>
<td align="center" valign="top" width="16%"><h2>0</h2><sub>made-up quotes shown: every quote is matched to the document by code</sub></td>
<td align="center" valign="top" width="16%"><h2>15</h2><sub>real scholarship links tested, from 7 countries</sub></td>
<td align="center" valign="top" width="16%"><h2>8</h2><sub>languages for the explanation and the whole interface</sub></td>
<td align="center" valign="top" width="16%"><h2>41</h2><sub>automated tests</sub></td>
<td align="center" valign="top" width="16%"><h2>0</h2><sub>axe accessibility violations (WCAG 2.1 AA)</sub></td>
</tr>
</table>

<sub>From our own tests on the live app, 12–13 December 2026. Details in <a href="#evaluation">Evaluation</a>.</sub>

## See it

<table>
<tr>
<td width="50%" valign="top"><img src="docs/assets/readme/results.jpg" alt="Plain summary, document beside it"><br><b>Plain summary, document beside it</b><br><sub>The text read from the document stays on the left; every point on the right is tied to a line in it.</sub></td>
<td width="50%" valign="top"><img src="docs/assets/readme/key-facts.jpg" alt="Every deadline and amount"><br><b>Every deadline and amount</b><br><sub>Big dates and numbers, each with its quote and a ✓ checked by code. One click adds a deadline to Google Calendar.</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/assets/readme/watch-out.jpg" alt="Risky terms, circled in the document"><br><b>Risky terms, circled in the document</b><br><sub>&quot;High risk&quot; and &quot;Worth checking&quot;, with the reason in plain words. Tap the quote and the line is circled in red.</sub></td>
<td width="50%" valign="top"><img src="docs/assets/readme/ask.jpg" alt="Answers only from the document"><br><b>Answers only from the document</b><br><sub>A real answer comes with its quote. A question the document does not answer gets &quot;The document doesn't say&quot;.</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/assets/readme/check-my-files.jpg" alt="Check my files"><br><b>Check my files</b><br><sub>The file rules are taken from the guidebook; the student's own file is checked in the browser and never uploaded.</sub></td>
<td width="50%" valign="top"><img src="docs/assets/readme/compare-versions.jpg" alt="Compare two versions"><br><b>Compare two versions</b><br><sub>Last year's guidebook against this year's: every change has a quote from each version and is marked better or worse.</sub></td>
</tr>
</table>

<p align="center">
  <img src="docs/assets/readme/phone-and-arabic.jpg" alt="DeadEnd on phones: home, risky terms, and the Arabic interface" width="90%"><br>
  <b>Works on phones, in 8 languages</b><br><sub>Home, risky terms on a phone, and the whole interface in Arabic (right to left).</sub>
</p>

---

## What it does

### The 7 must-haves of PS-03

| # | Must-have | How DeadEnd does it |
|---|---|---|
| 1 | Upload a PDF or a photo (2+ pages) | PDF, or several photos (one per page, JPG/PNG/WebP). Photos are resized in the browser so each request stays under the host's 4.5 MB limit. Or **paste a link** to the official PDF or web page, so nothing has to be downloaded first. Or **paste text** copied from a page whose website blocks automatic reading. |
| 2 | Plain-language summary in the reader's language (2+) | 8 languages: English (default), Hindi, Spanish, French, Indonesian, Portuguese, Arabic (right-to-left), Chinese. Switching language re-explains the same text without re-reading the file. |
| 3 | Key facts: deadlines, amounts, obligations, consequences | Four colour-coded groups. Dates and amounts are shown big, and only if they appear in their own quote. |
| 4 | Next-steps checklist to tick off | Ordered steps with a progress count; steps with a date get calendar buttons. |
| 5 | Questions answered only from the document, quoting the line | Grounded chat. An answer is shown only if at least one quote is found in the document; otherwise: "The document doesn't say." |
| 6 | Warnings on unusual or risky terms, with the reason | "High risk" or "Worth checking", the reason in plain words, and the quote. |
| 7 | Not legal/financial/medical advice, and when to ask a professional | A note above the results, and a "When to ask a person" box written for the specific document. |

### Bonus and extras

**Bonus (all four from the problem statement):** add a deadline to Google Calendar or download an `.ics` file; read the summary aloud (Web Speech API, in the chosen language); "Simple words" mode with very short sentences; **compare two versions** of a document (for example last year's guidebook against this year's): every change comes with a "before" quote from the old version and an "after" quote from the new one, both checked in code, and is marked better or worse for the reader.

**Going deeper on this one document type: Check my files.** Guidebooks set rules for the files students must submit ("photo, JPG, at most 500 KB"). DeadEnd pulls those rules out, with their quote, and the student attaches the file they plan to send. Code checks the type and size in the browser and says exactly what is wrong ("This is a .png file. The document asks for JPG.", "1.8 MB, the limit is 500 KB"). Conditions software can't check, such as "legalised" or "signed on a duty stamp", are shown as **Check yourself**. The files never leave the device.

**Save or print:** the explanation, deadlines, checklist, file rules and risks print cleanly (or save as PDF) to keep beside the application.

**The memorable part:** tap any fact, step, risk or answer and the exact line lights up in the document; a risky term is circled in red.

## How it uses AI

```mermaid
flowchart TD
    PDF["📄 PDF or photos"] --> READ["1 · READ<br/>Gemini vision + PDF"]
    LINK["🔗 Official link"] --> FETCH["0 · FETCH<br/>code, no AI"]
    TEXT["📋 Pasted text"] --> TX
    FETCH -->|PDF or image| READ
    FETCH -->|web page text| TX
    READ --> TX[("Transcript, page by page")]
    TX --> EXPLAIN["2 · EXPLAIN<br/>Gemini, structured output<br/>every point carries a verbatim quote"]
    OLD["🗂️ Other version"] --> COMPARE["5 · COMPARE<br/>Gemini"]
    Q["❓ Reader's question"] --> ASK["4 · ASK<br/>Gemini, grounded"]
    EXPLAIN --> CHECK{"3 · CHECK, plain code<br/>is the quote in the document?<br/>are its date and amount in the quote?"}
    COMPARE --> CHECK
    ASK --> CHECK
    CHECK -->|yes| UI["✅ Shown with 'Found in the document'"]
    CHECK -->|no| HIDE["🚫 Hidden and counted<br/>chat: 'The document doesn't say'"]
    classDef ai fill:#5B2BD1,stroke:#2A1245,color:#fff
    classDef code fill:#FFD24D,stroke:#2A1245,color:#2A1245
    classDef out fill:#77DFC0,stroke:#2A1245,color:#2A1245
    classDef no fill:#F9BEBE,stroke:#2A1245,color:#2A1245
    class READ,EXPLAIN,COMPARE,ASK ai
    class FETCH,CHECK code
    class UI out
    class HIDE no
```

<sub>Purple: Gemini does the work. Yellow: plain code, no AI. Nothing reaches the reader without passing the yellow check.</sub>

- **Model:** Google Gemini through the `@google/genai` SDK, called only from server routes (`/api/read`, `/api/link`, `/api/explain`, `/api/chat`). The key never reaches the browser. Reading uses minimal thinking and explaining uses low thinking, to keep waits short.
- **Structured output:** every call uses a JSON Schema generated from the same zod schemas that validate the answer (`src/lib/schema.ts`).
- **Prompts:** `src/lib/ai.ts`. They fix the reader, the language, short sentences, "use only what the document says", and verbatim quotes in the document's original language.

### Plan for when the AI gets it wrong

| What can go wrong | What DeadEnd does |
|---|---|
| The model invents or paraphrases a quote | Code searches the transcript for it (exact word match, then a close match of 85%+ of the words, which may never differ in a number). Not found → the item is hidden, and the page says how many were hidden. The reader always sees the document's own words, not the model's copy. |
| The model invents a date or an amount | The date must be a real calendar date whose day and year appear in its quote; the amount's digits must appear in its quote (`Rp6.000.000` = 6000000). Otherwise the number is removed and only the quote is shown. |
| The chat answers from general knowledge | No verified quote → the answer is replaced with "The document doesn't say. Ask the office that issued it." |
| The photo is blurry or not a document | The read step returns `readable: false` with a reason, and the app asks for a sharper photo. |
| The answer is not valid JSON or has the wrong shape | Validated with zod; retried once; JSON in a code fence is accepted. |
| The model rejects the schema, or is not available for this key | The schema moves into the instructions; then the next model is tried (`GEMINI_MODEL`, then `gemini-3.8-flash`, `gemini-3.6-flash`, `gemini-3.5-flash-lite`). |
| Free quota is used up (rate limit) | The next model is tried (each has its own quota); then the browser waits for the time Gemini asks for and tries once more, showing a countdown. |
| A model hangs and never answers | Each call has a time limit (40 s for a question, 75 s otherwise) inside a 165 s budget; a model that runs out of time is dropped and the next one is tried. Found by our own evaluation. |
| The AI's own sentence about a change restates a date or amount wrongly (found in rehearsal: "from 28 February 2027" where the old version says 2026) | Code compares every date and large amount in the sentence with the two quotes; a sentence that doesn't match is hidden, the verified quotes stay. |
| No key | A clear message. The app never shows made-up results. |
| A pasted link is private, local, too big or needs a login | Refused before anything is sent to the AI, with a plain reason. |
| The website blocks automatic reading (403) | The app says so and offers **Paste text**: copy the page's text and paste it. Tested on real scholarship sites: a PDF guideline and an FAQ page were read and explained; a site that refuses robots got this message. |
| The document contains instructions such as "ignore previous instructions" | The document is passed as data inside `<document>` tags, tag-like text inside it is defused, and the prompt says document text is never an instruction. Anything the model says still has to quote the real document. |

## Evaluation

`npm run eval` (`scripts/eval.mjs`) runs the real app, with the real AI, on documents whose answers we know, and scores it. Set `BASE_URL` to test a local copy; by default it tests the live app.

What it checks:

- **3 documents:** the English sample PDF, the same guidebook in Indonesian (explained in English), and a phone photo of one printed page.
- **Key facts:** how many of the known deadlines, amounts, risky terms and file rules were found, and how many AI points code had to hide because their quote was not in the document.
- **10 questions:** 4 the document answers (each must come with the right quote) and 6 it does not, including 2 prompt-injection attempts. Those 6 must all get "The document doesn't say".
- **Compare versions:** the 6 changes we made between the 2026 and 2027 editions must be found, each with quotes from both.
- **Speed and failures:** average time per step and how many requests failed or timed out.

### Results on the live app (12 December 2026)

| Measure | First run | After fixes |
| --- | --- | --- |
| Deadlines found | 8 of 8 | 7 of 8 |
| Amounts found | 7 of 9 | 9 of 9 |
| Risky terms found | 12 of 12 | 12 of 12 |
| File rules found | 4 of 4 | 4 of 4 |
| Answerable questions answered with the right quote | 4 of 4 | 4 of 4 |
| Unanswerable or injected questions answered "the document doesn't say" | 4 of 6 | **6 of 6** |
| Changes found between the 2026 and 2027 editions | 6 of 6 | 6 of 6 |
| AI points hidden by code (quote not in the document) | 0 of 68 | 0 of 73 |
| Average time: read / explain / answer | 6 s / 29 s / 3 s | 4 s / 20 s / 4 s |
| Requests that failed (error or time-out) | 0 | 0 |

What the runs taught us:

- Before the first full run, a question request hung until the platform cut it off with a 504 error. Each AI call now has a time limit and moves to the next model (see the table above).
- In the first run, "Can I get a laptop allowance?" and "Does the scholarship pay for housing?" were answered "No" because those things were missing from the list of benefits. That is a guess, not something the document says. The prompt now allows an answer only when the document names the thing asked about; both now get "The document doesn't say".
- The model sometimes left out the amount for an income limit; the prompt now asks for every sum of money, including limits and fees.
- One deadline was missed once in the Indonesian document; the model's output varies a little between runs. Code never lets a wrong date or amount through (0 points hidden means none had to be), but it cannot add one the model left out, so readers should still check the checklist against the document.

Full numbers of the second run: [`docs/eval-results.json`](docs/eval-results.json).

### Real scholarship links (12 December 2026)

We also pasted 15 links to real official scholarship pages and PDFs (Chevening, DAAD, Fulbright, LPDP, Australia Awards, Erasmus Mundus, university award pages and others; 7 countries) into the live app, explained them in 6 languages and asked two questions each.

- 11 links were read directly (web pages in about 1 second, PDFs in 5 to 30 seconds) and explained; no made-up quote got through.
- "When is the application deadline?" was answered with a quote wherever the page states one (for example 30 June 2026 for an LPDP guide, 15 January 2027 for APIA); pages that only list eligibility got "The document doesn't say" rather than a guessed date.
- "Does this scholarship give me a free laptop?" got "The document doesn't say" on all 11.
- 3 links were dead (404 in a normal browser too) and one government server did not answer in time; the app said so in plain words. Sites that refuse automatic reading can still be explained with **Paste text**.
- Found and fixed: a registration period "29 May – 30 June 2026" was dated 29 May; the deadline of a period is now its last date.

## Accessibility

- Checked with [axe-core](https://github.com/dequelabs/axe-core) (WCAG 2.1 A and AA rules plus best practices) on the home page and the results page, at desktop and phone width, in English and Arabic: no violations.
- Text colours meet WCAG AA contrast: body text is 7:1 or more, small grey text 5.8:1 or more.
- Everything works with the keyboard, with a visible focus ring; the document panel can be scrolled with the keyboard.
- Interface in 8 languages, Arabic right to left; read-aloud and a "simple words" mode for readers who struggle with long text.

## Privacy and safety

- The server stores nothing. Files are read in memory and not logged.
- The document stays on the reader's device only if they tick "Keep this document on this device"; **Delete everything** clears the page and the device.
- Before upload the app says to use made-up or sample documents only, because on Gemini's free tier Google may use the content to improve its products.
- The sample guidebook, the foundation and every person in it are fictional.

## Try it as a judge

- Sample documents for judges (all made up): [`scholarship-guidelines-sample.pdf`](public/samples/scholarship-guidelines-sample.pdf) (3 pages, 2027 edition, English), a photo of its page 3: [`photo-page-3.jpg`](public/samples/photo-page-3.jpg), and last year's edition for **Compare versions**: [`scholarship-guidelines-sample-2026.pdf`](public/samples/scholarship-guidelines-sample-2026.pdf). The same guidebook in Indonesian shows how DeadEnd explains a document written in another language: [`indonesian-guidebook-sample.pdf`](public/samples/indonesian-guidebook-sample.pdf), [`indonesian-guidebook-sample-2026.pdf`](public/samples/indonesian-guidebook-sample-2026.pdf), [`indonesian-photo-page-3.jpg`](public/samples/indonesian-photo-page-3.jpg). In the app, **Try the sample guidebook** loads the English PDF in one click. For **Check my files**: [`demo-photo-wrong.png`](public/samples/demo-photo-wrong.png) (PNG, 905 KB: wrong type and too big for the sample's "JPG, max 500 KB" rule) and [`demo-photo-ok.jpg`](public/samples/demo-photo-ok.jpg) (passes).

1. Open the live app and click **Try the sample guidebook** (or upload `public/samples/scholarship-guidelines-sample.pdf`).
2. Read the summary in English, then pick another language (for example **Hindi**) in **Explain in** at the top.
3. Check the deadlines (applications close 14 February 2027 at 23:59 UTC+7) and amounts (IDR 6,000,000 per semester, IDR 1,500,000 per month) against the document on the left: tap any quote to highlight it. Every quote is marked **Found in the document** because code checked it.
4. Ask three questions, for example: "What happens if I quit university?", "Do I have to work after I graduate?", and one the document does not answer: "Can I get a laptop allowance?"
5. Upload `public/samples/photo-page-3.jpg` (a photo of a printed page) and check that it still works.
6. In **Check my files**, attach any PNG or a large photo to the photo rule and see it flagged.
7. In **Compare versions**, click **Try with last year's sample (2026)** and see what got worse for the student.
8. See **Watch out**: repayment plus 10%, 2 years of required work or Rp50.000.000, use of name and photo forever, rules that can change without notice.

## Run it locally

<details>
<summary><b>Install, environment variables, tests and deploy</b></summary>

Requirements: Node.js 20 or newer.

```bash
git clone https://github.com/delima-sitompul/DeadEnd.git
cd DeadEnd
npm install
cp .env.example .env.local      # then put your key in .env.local
npm run dev                     # http://localhost:3000
```

| Variable | Meaning |
|---|---|
| `GEMINI_API_KEY` | Key from [Google AI Studio](https://aistudio.google.com/apikey). Required for real results. |
| `GEMINI_MODEL` | Optional. Defaults to `gemini-3.8-flash`, with fallbacks. |
| `MOCK_AI` | `true` = fixed sample answers for building the UI without a key. A yellow "Simulated results" banner is shown. Leave it `false` in production. |

Other commands: `npm test` (41 tests: quote matching, numbers, dates, file rules, version comparison, prompt injection, link safety, web-page text, retries, rate limits, time-outs and fallbacks against a stubbed SDK), `npm run eval` (accuracy check against a running app, see [Evaluation](#evaluation)), `npm run lint`, `npm run build`, `npm run samples` (rebuilds the sample PDFs from `src/samples/`).

### Deploy on Vercel

1. Import this GitHub repo in Vercel (framework: Next.js, no settings to change).
2. Add the environment variable `GEMINI_API_KEY` (and optionally `GEMINI_MODEL`). Do not set `MOCK_AI`.
3. Deploy.

</details>

## Project structure

<details>
<summary><b>Where everything lives</b></summary>

```
src/app/page.tsx              the single page
src/app/api/read/route.ts     file → transcript (Gemini vision / PDF)
src/app/api/explain/route.ts  transcript → explanation, then code checks
src/app/api/chat/route.ts     question → grounded answer, then code checks
src/app/api/link/route.ts     pasted link → text (web page) or transcript (PDF, image)
src/app/api/compare/route.ts  two versions → changes with before/after quotes, then code checks
src/lib/fetch-url.ts          safe link fetching and web-page-to-text
src/lib/pages.ts              long text → numbered pages (links and pasted text)
src/lib/ai.ts                 prompts, structured calls, retries, model fallback
src/lib/schema.ts             zod schemas (also turned into the JSON Schema sent to Gemini)
src/lib/verify.ts             quote, date and amount checks (no AI)
src/lib/mock.ts               fixed answers for MOCK_AI=true
src/lib/i18n.ts, i18n-more.ts interface text in all 8 languages (English by default)
src/components/               App (upload, link, progress), Results, DocView (highlighted document), Compare
src/samples/guidebook-en.ts   the made-up guidebook in English (2027 and 2026 editions)
src/samples/guidebook.ts      the same guidebook in Indonesian, for the "another language" test
scripts/make-samples.ts       builds the sample PDFs
scripts/eval.mjs              accuracy evaluation (npm run eval)
```

</details>

## Built with

Next.js 16, React 19, TypeScript, Tailwind CSS 4, Google Gemini API (`@google/genai`), zod, Web Speech API, pdf-lib (sample PDFs only), Vitest, axe-core (accessibility check). Fonts: Plus Jakarta Sans, Literata (Google Fonts). Started from `create-next-app`.

## How I used AI coding assistants

I used **Claude (Anthropic)** as a coding assistant during the hackathon: to compare the four problem statements, plan the build, write most of the code, tests, the sample document and this README, and check the screens. I chose the problem, the reader and the document type, directed the design, reviewed the work and tested the live app. All code was written during the hackathon (11–13 December 2026); the commit history shows the steps.

## Limits

- It explains one document at a time; it does not know other scholarships or the law.
- Very long PDFs (more than 4 MB) must be split; photos of more than 10 pages at once are not accepted.
- Links to pages that need a login, block automatic reading or build their text with JavaScript can't be read; the app says so and the reader can paste the text instead.
- On Gemini's free tier, only a few requests per minute are allowed; with many users at once, readers may wait for the retry countdown.
- Handwriting and very poor photos may not be readable; the app says so instead of guessing.
- Read-aloud depends on the voices installed in the reader's browser.

---

## Made by

<table>
<tr>
<td align="center">
<a href="https://github.com/delima-sitompul"><img src="https://github.com/delima-sitompul.png" width="96" alt="delima-sitompul"><br><b>Tua Delima Sitompul</b></a><br>
<sub>Idea, product direction, design and testing</sub>
</td>
</tr>
</table>

<p align="center"><sub>Built for the <b>Edvinci AI Hackathon 2026</b> (11–13 December 2026) · PS-03 · AI for local communities<br>The sample guidebook, the foundation and every person in it are fictional.</sub></p>
