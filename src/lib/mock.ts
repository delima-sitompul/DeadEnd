import type { ChatResult, CompareResult, ExplainResult, Lang, Page, ReadResult } from "./schema";
import { SAMPLE_2026_PAGES, SAMPLE_PAGES } from "@/samples/guidebook";
import { EN_QUOTE_FOR, SAMPLE_EN_2026_PAGES, SAMPLE_EN_PAGES, isEnglishSample } from "@/samples/guidebook-en";

/**
 * Fixed answers used only when MOCK_AI=true, so the interface can be built and tested
 * without an API key. The app shows a "Simulated results" banner whenever these are used.
 * The quotes are written to match the sample guidebook, so code checks still run on them.
 */

const hex = (t: string) => Buffer.from(t, "utf16le").swap16().toString("hex").toUpperCase();

/** The sample PDFs name their edition in their metadata, so the simulated reading returns the right text. */
export function mockRead(base64 = ""): ReadResult {
  const raw = Buffer.from(base64, "base64").toString("latin1");
  const pages = raw.includes(hex("sample 2026 edition en"))
    ? SAMPLE_EN_2026_PAGES
    : raw.includes(hex("sample 2027 edition en"))
      ? SAMPLE_EN_PAGES
      : raw.includes(hex("sample 2026 edition"))
        ? SAMPLE_2026_PAGES
        : raw.includes(hex("sample 2027 edition"))
          ? SAMPLE_PAGES
          : SAMPLE_EN_PAGES;
  return { readable: true, quality_note: "Simulated reading of the sample guidebook", pages };
}

/** The simulated answers quote the Indonesian sample; for the English sample, the same quotes in English. */
function localize<T>(value: T, pages: Page[], lang: Lang = "en"): T {
  if (!isEnglishSample(pages)) {
    // Indonesian sample explained in English: add the translation under each quote, as the real AI does
    if (lang !== "en") return value;
    return JSON.parse(JSON.stringify(value), (_k, v) => {
      if (v && typeof v === "object" && !Array.isArray(v)) {
        for (const [q, tk] of [["quote", "quote_translation"], ["old_quote", "old_quote_translation"], ["new_quote", "new_quote_translation"]]) {
          if (typeof v[q] === "string" && v[q] in EN_QUOTE_FOR) v[tk] = EN_QUOTE_FOR[v[q]];
        }
      }
      return v;
    });
  }
  return JSON.parse(JSON.stringify(value), (_k, v) => (typeof v === "string" && v in EN_QUOTE_FOR ? EN_QUOTE_FOR[v] : v));
}

const F = (
  kind: ExplainResult["key_facts"][number]["kind"],
  label: string,
  value: string,
  quote: string,
  page: number,
  extra: Partial<{ date: string; amount: number; currency: string }> = {},
) => ({
  kind,
  label,
  value,
  quote,
  page,
  date: extra.date ?? null,
  amount: extra.amount ?? null,
  currency: extra.currency ?? null,
});

const QUOTES = {
  open: "dibuka pada tanggal 5 Januari 2027 dan ditutup pada tanggal 14 Februari 2027 pukul 23.59 WIB",
  admin: "Pengumuman hasil seleksi administrasi pada tanggal 1 Maret 2027",
  interview: "Wawancara dilaksanakan pada tanggal 15 Maret 2027 sampai 19 Maret 2027",
  tuition: "Bantuan biaya pendidikan sebesar Rp6.000.000 per semester",
  living: "Tunjangan biaya hidup sebesar Rp1.500.000 per bulan selama 12 bulan",
  income: "Penghasilan orang tua paling tinggi Rp5.000.000 per bulan",
  gpa: "Mempertahankan IPK paling rendah 3,25 pada setiap semester",
  report: "Mengirimkan laporan kegiatan dan nilai paling lambat tanggal 10 setiap bulan",
  service: "Mengikuti kegiatan pengabdian masyarakat paling sedikit 40 jam setiap semester",
  stop: "IPK-nya di bawah 3,25 pada satu semester akan dihentikan beasiswanya pada semester berikutnya",
  repay:
    "wajib mengembalikan seluruh dana yang telah diterima ditambah biaya administrasi sebesar 10% dalam waktu 30 hari",
  incomplete: "Berkas yang tidak lengkap dianggap gugur tanpa pemberitahuan.",
  work: "penerima wajib bekerja di perusahaan mitra Yayasan selama 2 tahun",
  penalty: "Penerima yang menolak wajib membayar ganti rugi sebesar Rp50.000.000.",
  promo: "Yayasan berhak menggunakan nama, foto, dan cerita penerima untuk keperluan promosi tanpa batas waktu dan tanpa imbalan.",
  change: "Yayasan dapat mengubah ketentuan dalam panduan ini sewaktu-waktu tanpa pemberitahuan terlebih dahulu.",
  photo: "Pas foto berwarna ukuran 4x6 dalam format JPG, paling besar 500 KB.",
  transcript: "Transkrip nilai terakhir yang telah dilegalisasi, dalam format PDF.",
  letter: "Surat pernyataan tidak menerima beasiswa lain yang ditandatangani di atas meterai Rp10.000.",
  essay: 'Esai berjudul "Rencana Kontribusi Saya" paling sedikit 800 kata.',
  other: "Tidak sedang menerima beasiswa lain dari pihak mana pun.",
};

const MOCK: Partial<Record<Lang, ExplainResult>> & { en: ExplainResult } = {
  en: {
    doc_title: "Lentera Bakti Scholarship 2027 guidebook",
    doc_kind: "Scholarship application guidebook",
    summary: [
      "This guidebook explains how to apply for the Lentera Bakti scholarship for year 2 and 3 university students.",
      "If you win, you get Rp6,000,000 per semester for tuition and Rp1,500,000 a month to live on, for 12 months.",
      "You can apply online from 5 January to 14 February 2027 at 23:59 WIB. Late or incomplete applications are rejected.",
      "Winners must keep a GPA of at least 3.25, report every month and do 40 hours of community service each semester.",
      "Read section 7 and 8 carefully: you may have to pay money back, and you must work for a partner company for 2 years after you graduate.",
    ],
    simple_summary: [
      "This is a scholarship for university students.",
      "It pays your fees and gives monthly money.",
      "Apply before 14 February 2027.",
      "Keep your grades at 3.25 or more.",
      "If you quit, you pay everything back.",
      "After you graduate, you must work for them.",
    ],
    key_facts: [
      F("deadline", "Applications close", "14 February 2027, 23:59 WIB. Applications open on 5 January 2027.", QUOTES.open, 2, { date: "2027-02-14" }),
      F("deadline", "First results", "Results of the document check come out on 1 March 2027.", QUOTES.admin, 2, { date: "2027-03-01" }),
      F("deadline", "Interviews", "Interviews run from 15 to 19 March 2027.", QUOTES.interview, 2, { date: "2027-03-15" }),
      F("amount", "Tuition support", "Rp6,000,000 per semester, paid straight to your university.", QUOTES.tuition, 1, { amount: 6000000, currency: "IDR" }),
      F("amount", "Living allowance", "Rp1,500,000 per month for 12 months.", QUOTES.living, 1, { amount: 1500000, currency: "IDR" }),
      F("amount", "Parents' income limit", "Your parents may earn at most Rp5,000,000 a month.", QUOTES.income, 1, { amount: 5000000, currency: "IDR" }),
      F("obligation", "Keep your grades", "Your GPA must stay at 3.25 or higher every semester.", QUOTES.gpa, 2),
      F("obligation", "Monthly report", "Send an activity and grades report by the 10th of every month.", QUOTES.report, 2),
      F("obligation", "Community service", "Do at least 40 hours of community service each semester.", QUOTES.service, 2),
      F("consequence", "Low grades", "If your GPA drops below 3.25, the scholarship stops the next semester.", QUOTES.stop, 3),
      F("consequence", "Quitting university", "You must repay everything plus a 10% fee within 30 days.", QUOTES.repay, 3),
      F("consequence", "Missing documents", "An incomplete application is rejected without any notice.", QUOTES.incomplete, 2),
    ],
    checklist: [
      { task: "Check that your GPA is at least 3.25 and you are in semester 3 to 5", due: null, quote: "Indeks Prestasi Kumulatif (IPK) paling rendah 3,25 pada skala 4,00.", page: 1 },
      { task: "Make sure you do not hold any other scholarship", due: null, quote: QUOTES.other, page: 1 },
      { task: "Prepare a 4x6 colour photo as JPG, 500 KB or smaller", due: null, quote: QUOTES.photo, page: 2 },
      { task: "Get your latest transcript legalised and save it as PDF", due: null, quote: QUOTES.transcript, page: 2 },
      { task: "Sign the no-other-scholarship letter on a Rp10,000 duty stamp", due: null, quote: QUOTES.letter, page: 2 },
      { task: "Write the essay \"Rencana Kontribusi Saya\", at least 800 words", due: null, quote: QUOTES.essay, page: 2 },
      { task: "Submit everything online before the deadline", due: "2027-02-14", quote: QUOTES.open, page: 2 },
    ],
    risks: [
      { title: "Repay everything plus 10%", why: "If you leave university for any reason, even illness, you owe all money received plus a fee within only 30 days. Many scholarships do not charge a fee.", level: "high", quote: QUOTES.repay, page: 3 },
      { title: "2 years of required work or Rp50,000,000", why: "You are locked into working for a partner company you have not chosen. Saying no costs much more than the scholarship pays in a year.", level: "high", quote: QUOTES.penalty, page: 3 },
      { title: "Your photo used forever, unpaid", why: "The foundation can use your name, photo and story for advertising with no end date and no payment.", level: "medium", quote: QUOTES.promo, page: 3 },
      { title: "Rules can change without notice", why: "The foundation can change any condition at any time, so what you agree to now may not stay the same.", level: "medium", quote: QUOTES.change, page: 3 },
    ],
    file_rules: [
      { document: "Colour photo, 4x6", formats: ["jpg"], max_kb: 500, other: "Colour, 4x6 size", quote: QUOTES.photo, page: 2 },
      { document: "Latest transcript", formats: ["pdf"], max_kb: null, other: "Must be legalised", quote: QUOTES.transcript, page: 2 },
      { document: "No-other-scholarship letter", formats: [], max_kb: null, other: "Signed on a Rp10,000 duty stamp", quote: QUOTES.letter, page: 2 },
      { document: "Essay", formats: [], max_kb: null, other: "At least 800 words, titled \"Rencana Kontribusi Saya\"", quote: QUOTES.essay, page: 2 },
    ],
    ask_a_professional:
      "Before you sign, ask the foundation in writing about the repayment and the 2-year work rule. If you are unsure, ask your campus scholarship office or a legal aid clinic.",
  },
  id: {
    doc_title: "Panduan Beasiswa Lentera Bakti 2027",
    doc_kind: "Panduan pendaftaran beasiswa",
    summary: [
      "Panduan ini menjelaskan cara mendaftar Beasiswa Lentera Bakti untuk mahasiswa S1 semester 3 sampai 5.",
      "Kalau lolos, kamu dapat Rp6.000.000 per semester untuk biaya kuliah dan Rp1.500.000 per bulan selama 12 bulan.",
      "Pendaftaran daring dibuka 5 Januari sampai 14 Februari 2027 pukul 23.59 WIB. Berkas terlambat atau tidak lengkap ditolak.",
      "Penerima wajib menjaga IPK minimal 3,25, melapor setiap bulan, dan ikut pengabdian masyarakat 40 jam per semester.",
      "Baca bagian 7 dan 8 dengan teliti: kamu bisa wajib mengembalikan uang dan wajib bekerja 2 tahun di perusahaan mitra setelah lulus.",
    ],
    simple_summary: [
      "Ini beasiswa untuk mahasiswa.",
      "Beasiswa membayar kuliah dan uang bulanan.",
      "Daftar sebelum 14 Februari 2027.",
      "Jaga IPK minimal 3,25.",
      "Kalau berhenti kuliah, uang harus dikembalikan.",
      "Setelah lulus, kamu wajib bekerja untuk mereka.",
    ],
    key_facts: [
      F("deadline", "Pendaftaran ditutup", "14 Februari 2027 pukul 23.59 WIB. Dibuka sejak 5 Januari 2027.", QUOTES.open, 2, { date: "2027-02-14" }),
      F("deadline", "Pengumuman administrasi", "Hasil seleksi berkas diumumkan 1 Maret 2027.", QUOTES.admin, 2, { date: "2027-03-01" }),
      F("deadline", "Wawancara", "Wawancara 15 sampai 19 Maret 2027.", QUOTES.interview, 2, { date: "2027-03-15" }),
      F("amount", "Biaya kuliah", "Rp6.000.000 per semester, dibayar langsung ke kampus.", QUOTES.tuition, 1, { amount: 6000000, currency: "IDR" }),
      F("amount", "Uang hidup", "Rp1.500.000 per bulan selama 12 bulan.", QUOTES.living, 1, { amount: 1500000, currency: "IDR" }),
      F("amount", "Batas penghasilan orang tua", "Paling tinggi Rp5.000.000 per bulan.", QUOTES.income, 1, { amount: 5000000, currency: "IDR" }),
      F("obligation", "Jaga IPK", "IPK minimal 3,25 di setiap semester.", QUOTES.gpa, 2),
      F("obligation", "Laporan bulanan", "Kirim laporan kegiatan dan nilai paling lambat tanggal 10 setiap bulan.", QUOTES.report, 2),
      F("obligation", "Pengabdian masyarakat", "Minimal 40 jam setiap semester.", QUOTES.service, 2),
      F("consequence", "IPK turun", "Jika IPK di bawah 3,25, beasiswa dihentikan semester berikutnya.", QUOTES.stop, 3),
      F("consequence", "Berhenti kuliah", "Wajib mengembalikan semua dana ditambah biaya 10% dalam 30 hari.", QUOTES.repay, 3),
      F("consequence", "Berkas tidak lengkap", "Pendaftaran langsung gugur tanpa pemberitahuan.", QUOTES.incomplete, 2),
    ],
    checklist: [
      { task: "Pastikan IPK minimal 3,25 dan kamu di semester 3 sampai 5", due: null, quote: "Indeks Prestasi Kumulatif (IPK) paling rendah 3,25 pada skala 4,00.", page: 1 },
      { task: "Pastikan kamu tidak sedang menerima beasiswa lain", due: null, quote: QUOTES.other, page: 1 },
      { task: "Siapkan pas foto berwarna 4x6, JPG, maksimal 500 KB", due: null, quote: QUOTES.photo, page: 2 },
      { task: "Legalisasi transkrip terakhir dan simpan sebagai PDF", due: null, quote: QUOTES.transcript, page: 2 },
      { task: "Tanda tangani surat pernyataan di atas meterai Rp10.000", due: null, quote: QUOTES.letter, page: 2 },
      { task: "Tulis esai \"Rencana Kontribusi Saya\" minimal 800 kata", due: null, quote: QUOTES.essay, page: 2 },
      { task: "Kirim semua berkas secara daring sebelum batas waktu", due: "2027-02-14", quote: QUOTES.open, page: 2 },
    ],
    risks: [
      { title: "Kembalikan semua dana plus 10%", why: "Kalau kamu keluar kuliah karena alasan apa pun, termasuk sakit, semua uang plus biaya harus dibayar hanya dalam 30 hari. Banyak beasiswa tidak memungut biaya seperti ini.", level: "high", quote: QUOTES.repay, page: 3 },
      { title: "Wajib kerja 2 tahun atau bayar Rp50.000.000", why: "Kamu terikat bekerja di perusahaan yang tidak kamu pilih. Menolak jauh lebih mahal dari nilai beasiswa setahun.", level: "high", quote: QUOTES.penalty, page: 3 },
      { title: "Foto dan namamu dipakai selamanya tanpa bayaran", why: "Yayasan boleh memakai nama, foto, dan ceritamu untuk promosi tanpa batas waktu dan tanpa imbalan.", level: "medium", quote: QUOTES.promo, page: 3 },
      { title: "Aturan bisa berubah tanpa pemberitahuan", why: "Yayasan bisa mengubah syarat kapan saja, jadi yang kamu setujui sekarang bisa berbeda nanti.", level: "medium", quote: QUOTES.change, page: 3 },
    ],
    file_rules: [
      { document: "Pas foto berwarna 4x6", formats: ["jpg"], max_kb: 500, other: "Berwarna, ukuran 4x6", quote: QUOTES.photo, page: 2 },
      { document: "Transkrip terakhir", formats: ["pdf"], max_kb: null, other: "Harus dilegalisasi", quote: QUOTES.transcript, page: 2 },
    ],
    ask_a_professional:
      "Sebelum tanda tangan, tanyakan secara tertulis ke Yayasan soal pengembalian dana dan wajib kerja 2 tahun. Kalau ragu, tanyakan ke bagian kemahasiswaan kampus atau lembaga bantuan hukum.",
  },
};

export function mockExplain(lang: Lang, pages: Page[] = SAMPLE_PAGES): ExplainResult {
  return localize(structuredClone(MOCK[lang] ?? MOCK.en), pages, lang);
}

/** Very small keyword matcher so the simulated chat behaves sensibly in demos without a key. */
export function mockChat(question: string, lang: Lang, pages: Page[]): ChatResult {
  const q = question.toLowerCase();
  const rules: { words: string[]; en: string; id: string; quote: string; page: number }[] = [
    { words: ["deadline", "batas", "tutup", "kapan", "when", "close"], en: "Applications close on 14 February 2027 at 23:59 WIB.", id: "Pendaftaran ditutup 14 Februari 2027 pukul 23.59 WIB.", quote: QUOTES.open, page: 2 },
    { words: ["quit", "drop", "keluar", "mundur", "berhenti", "repay", "kembali"], en: "You must repay all money received plus a 10% fee within 30 days.", id: "Kamu wajib mengembalikan semua dana ditambah biaya 10% dalam 30 hari.", quote: QUOTES.repay, page: 3 },
    { words: ["work", "kerja", "job", "lulus", "graduate"], en: "After graduating you must work 2 years at a partner company, or pay Rp50,000,000.", id: "Setelah lulus kamu wajib bekerja 2 tahun di perusahaan mitra, atau membayar Rp50.000.000.", quote: QUOTES.work, page: 3 },
    { words: ["gpa", "ipk", "grade", "nilai"], en: "Your GPA must be at least 3.25.", id: "IPK paling rendah 3,25.", quote: QUOTES.gpa, page: 2 },
    { words: ["photo", "foto"], en: "A 4x6 colour photo, JPG, at most 500 KB.", id: "Pas foto berwarna 4x6, JPG, paling besar 500 KB.", quote: QUOTES.photo, page: 2 },
    { words: ["how much money", "berapa uang", "uang saku", "living allowance", "tunjangan biaya hidup"], en: "Rp6,000,000 per semester for tuition and Rp1,500,000 per month to live on.", id: "Rp6.000.000 per semester untuk kuliah dan Rp1.500.000 per bulan.", quote: QUOTES.living, page: 1 },
  ];
  const hit = rules.find((r) => r.words.some((w) => q.includes(w)));
  if (!hit || !pages.length) return { found: false, answer: "", quotes: [] };
  return localize({ found: true, answer: lang === "id" ? hit.id : hit.en, quotes: [{ quote: hit.quote, page: hit.page }] }, pages, lang);
}

export function mockCompare(lang: Lang, newPages: Page[] = SAMPLE_PAGES): CompareResult {
  void lang;
  return localize(compareResult(), newPages, lang);
}

function compareResult(): CompareResult {
  return {
    summary:
      "The 2027 edition is stricter than 2026. The deadline is two weeks earlier, quitting now costs a 10% fee within 30 days, and the work commitment doubled with a Rp50,000,000 penalty. The living allowance went up.",
    changes: [
      {
        kind: "changed",
        topic: "Repayment if you quit",
        what_changed: "Before: repay within 12 months. Now: repay everything plus a 10% fee within 30 days.",
        why_it_matters: "Leaving university becomes much more expensive and urgent.",
        better_or_worse: "worse",
        old_quote: "wajib mengembalikan dana yang telah diterima dalam waktu 12 bulan",
        old_page: 3,
        new_quote: QUOTES.repay,
        new_page: 3,
      },
      {
        kind: "changed",
        topic: "Work after graduating",
        what_changed: "Before: expected to work 1 year. Now: required to work 2 years or pay Rp50,000,000.",
        why_it_matters: "A soft expectation became a binding duty with a large penalty.",
        better_or_worse: "worse",
        old_quote: "penerima diharapkan bekerja di perusahaan mitra Yayasan selama 1 tahun.",
        old_page: 3,
        new_quote: QUOTES.penalty,
        new_page: 3,
      },
      {
        kind: "changed",
        topic: "Application deadline",
        what_changed: "Before: 28 February. Now: 14 February, two weeks earlier.",
        why_it_matters: "You have less time to prepare your files.",
        better_or_worse: "worse",
        old_quote: "ditutup pada tanggal 28 Februari 2026 pukul 23.59 WIB",
        old_page: 2,
        new_quote: "ditutup pada tanggal 14 Februari 2027 pukul 23.59 WIB",
        new_page: 2,
      },
      {
        kind: "changed",
        topic: "Living allowance",
        what_changed: "Before: Rp1,250,000 a month. Now: Rp1,500,000 a month.",
        why_it_matters: "You receive Rp3,000,000 more over 12 months.",
        better_or_worse: "better",
        old_quote: "Tunjangan biaya hidup sebesar Rp1.250.000 per bulan selama 12 bulan.",
        old_page: 1,
        new_quote: "Tunjangan biaya hidup sebesar Rp1.500.000 per bulan selama 12 bulan.",
        new_page: 1,
      },
    ],
  };
}
