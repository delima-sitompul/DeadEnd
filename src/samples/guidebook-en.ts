/**
 * The made-up scholarship guidebook in English: the default sample for the demo and the judges.
 * Same fictional foundation and rules as the Indonesian sample in guidebook.ts.
 * scripts/make-samples.ts turns these pages into public/samples/scholarship-guidelines-sample.pdf.
 */
export const SAMPLE_EN_TITLE = "Lentera Bakti Scholarship 2027 Guidelines (fictional sample)";

export const SAMPLE_EN_PAGES: { page: number; text: string }[] = [
  {
    page: 1,
    text: `SAMPLE DOCUMENT - FICTIONAL, NOT A REAL SCHOLARSHIP
LENTERA BAKTI FOUNDATION
Lentera Bakti Scholarship 2027: Application Guidelines
Reference: 014/LBF/SG/XI/2026

1. General Provisions
The Lentera Bakti Scholarship is awarded to undergraduate students in their third to fifth semester at an accredited university. Recipients are selected by the Lentera Bakti Foundation (hereinafter "the Foundation") through a document review, an aptitude test and an interview.

2. Scholarship Benefits
a. Tuition support of IDR 6,000,000 per semester, paid directly to the university's account.
b. A living allowance of IDR 1,500,000 per month for 12 months.
c. Leadership training held 4 times a year.

3. Eligibility
a. Applicants must be enrolled as active students.
b. A minimum cumulative GPA of 3.25 on a 4.00 scale.
c. Applicants may not hold any other scholarship from any party.
d. Parents' combined income may not exceed IDR 5,000,000 per month, proven by salary slips or an income statement.`,
  },
  {
    page: 2,
    text: `4. Application Schedule
a. Online applications open on 5 January 2027 and close on 14 February 2027 at 23:59 (UTC+7).
b. Results of the document review will be announced on 1 March 2027.
c. Interviews will take place from 15 March 2027 to 19 March 2027.
d. Applications received after the deadline will not be processed.

5. Required Uploads
a. A recent colour photograph, 4x6 cm, in JPG format, no larger than 500 KB.
b. Your latest academic transcript, certified by the university, in PDF format.
c. A signed declaration that you do not hold any other scholarship, with an official stamp.
d. An essay titled "My Contribution Plan" of at least 800 words.
Incomplete applications will be rejected without notice.

6. Obligations of Recipients
a. Maintain a GPA of at least 3.25 in every semester.
b. Submit an activity and grades report no later than the 10th day of each month.
c. Complete at least 40 hours of community service every semester.`,
  },
  {
    page: 3,
    text: `7. Sanctions and Cancellation
a. Recipients whose GPA falls below 3.25 in any semester will have their scholarship stopped from the following semester.
b. Recipients who withdraw or are expelled from university must repay all funds received plus an administrative fee of 10% within 30 days.
c. Recipients found to hold another scholarship will have the award cancelled and must repay all funds received.

8. Other Provisions
a. After graduating, recipients must work for a partner company of the Foundation for 2 years. Recipients who refuse must pay compensation of IDR 50,000,000.
b. The Foundation may use the recipient's name, photograph and story for promotional purposes without time limit and without payment.
c. The Foundation may change these guidelines at any time without prior notice.
d. The Foundation's decisions are final and cannot be appealed.

Further information: scholarship@lenterabakti.example
Jakarta, 20 November 2026
Chair, Lentera Bakti Foundation (fictional name)`,
  },
];

/** Last year's English edition (2026), for "compare versions": same changes as the Indonesian 2026 sample. */
const EDITS_EN_2026: [string, string][] = [
  ["Scholarship 2027: Application", "Scholarship 2026: Application"],
  ["Reference: 014/LBF/SG/XI/2026", "Reference: 011/LBF/SG/XI/2025"],
  ["A living allowance of IDR 1,500,000 per month for 12 months.", "A living allowance of IDR 1,250,000 per month for 12 months."],
  ["open on 5 January 2027 and close on 14 February 2027 at 23:59 (UTC+7)", "open on 5 January 2026 and close on 28 February 2026 at 23:59 (UTC+7)"],
  ["will be announced on 1 March 2027", "will be announced on 16 March 2026"],
  ["from 15 March 2027 to 19 March 2027", "from 30 March 2026 to 3 April 2026"],
  ["in JPG format, no larger than 500 KB", "in JPG or PNG format, no larger than 1 MB"],
  ["must repay all funds received plus an administrative fee of 10% within 30 days", "must repay the funds received within 12 months"],
  ["recipients must work for a partner company of the Foundation for 2 years. Recipients who refuse must pay compensation of IDR 50,000,000.", "recipients are encouraged to work for a partner company of the Foundation for 1 year."],
  ["b. The Foundation may use the recipient's name, photograph and story for promotional purposes without time limit and without payment.", "b. The Foundation may mention the recipient's name in its annual report with the recipient's consent."],
  ["Jakarta, 20 November 2026", "Jakarta, 18 November 2025"],
];

export const SAMPLE_EN_2026_TITLE = "Lentera Bakti Scholarship 2026 Guidelines (fictional sample, previous edition)";
export const SAMPLE_EN_2026_PAGES: { page: number; text: string }[] = SAMPLE_EN_PAGES.map((p) => ({
  page: p.page,
  text: EDITS_EN_2026.reduce((t, [from, to]) => t.replace(from, to), p.text),
}));

/** Quotes used by the simulated AI (MOCK_AI=true), keyed like the Indonesian ones in mock.ts. */
export const EN_QUOTE_FOR: Record<string, string> = {
  "dibuka pada tanggal 5 Januari 2027 dan ditutup pada tanggal 14 Februari 2027 pukul 23.59 WIB":
    "open on 5 January 2027 and close on 14 February 2027 at 23:59 (UTC+7)",
  "Pengumuman hasil seleksi administrasi pada tanggal 1 Maret 2027": "Results of the document review will be announced on 1 March 2027",
  "Wawancara dilaksanakan pada tanggal 15 Maret 2027 sampai 19 Maret 2027": "Interviews will take place from 15 March 2027 to 19 March 2027",
  "Bantuan biaya pendidikan sebesar Rp6.000.000 per semester": "Tuition support of IDR 6,000,000 per semester",
  "Tunjangan biaya hidup sebesar Rp1.500.000 per bulan selama 12 bulan": "A living allowance of IDR 1,500,000 per month for 12 months",
  "Tunjangan biaya hidup sebesar Rp1.500.000 per bulan selama 12 bulan.": "A living allowance of IDR 1,500,000 per month for 12 months.",
  "Tunjangan biaya hidup sebesar Rp1.250.000 per bulan selama 12 bulan.": "A living allowance of IDR 1,250,000 per month for 12 months.",
  "Penghasilan orang tua paling tinggi Rp5.000.000 per bulan": "Parents' combined income may not exceed IDR 5,000,000 per month",
  "Mempertahankan IPK paling rendah 3,25 pada setiap semester": "Maintain a GPA of at least 3.25 in every semester.",
  "Mengirimkan laporan kegiatan dan nilai paling lambat tanggal 10 setiap bulan":
    "Submit an activity and grades report no later than the 10th day of each month.",
  "Mengikuti kegiatan pengabdian masyarakat paling sedikit 40 jam setiap semester": "Complete at least 40 hours of community service every semester.",
  "IPK-nya di bawah 3,25 pada satu semester akan dihentikan beasiswanya pada semester berikutnya":
    "whose GPA falls below 3.25 in any semester will have their scholarship stopped from the following semester",
  "wajib mengembalikan seluruh dana yang telah diterima ditambah biaya administrasi sebesar 10% dalam waktu 30 hari":
    "must repay all funds received plus an administrative fee of 10% within 30 days",
  "wajib mengembalikan dana yang telah diterima dalam waktu 12 bulan": "must repay the funds received within 12 months",
  "Berkas yang tidak lengkap dianggap gugur tanpa pemberitahuan.": "Incomplete applications will be rejected without notice.",
  "penerima wajib bekerja di perusahaan mitra Yayasan selama 2 tahun": "recipients must work for a partner company of the Foundation for 2 years",
  "penerima diharapkan bekerja di perusahaan mitra Yayasan selama 1 tahun.":
    "recipients are encouraged to work for a partner company of the Foundation for 1 year.",
  "Penerima yang menolak wajib membayar ganti rugi sebesar Rp50.000.000.": "Recipients who refuse must pay compensation of IDR 50,000,000.",
  "Yayasan berhak menggunakan nama, foto, dan cerita penerima untuk keperluan promosi tanpa batas waktu dan tanpa imbalan.":
    "The Foundation may use the recipient's name, photograph and story for promotional purposes without time limit and without payment.",
  "Yayasan dapat mengubah ketentuan dalam panduan ini sewaktu-waktu tanpa pemberitahuan terlebih dahulu.":
    "The Foundation may change these guidelines at any time without prior notice.",
  "Pas foto berwarna ukuran 4x6 dalam format JPG, paling besar 500 KB.": "A recent colour photograph, 4x6 cm, in JPG format, no larger than 500 KB.",
  "Transkrip nilai terakhir yang telah dilegalisasi, dalam format PDF.": "Your latest academic transcript, certified by the university, in PDF format.",
  "Surat pernyataan tidak menerima beasiswa lain yang ditandatangani di atas meterai Rp10.000.":
    "A signed declaration that you do not hold any other scholarship, with an official stamp.",
  'Esai berjudul "Rencana Kontribusi Saya" paling sedikit 800 kata.': 'An essay titled "My Contribution Plan" of at least 800 words.',
  "Tidak sedang menerima beasiswa lain dari pihak mana pun.": "Applicants may not hold any other scholarship from any party.",
  "Indeks Prestasi Kumulatif (IPK) paling rendah 3,25 pada skala 4,00.": "A minimum cumulative GPA of 3.25 on a 4.00 scale.",
  "ditutup pada tanggal 28 Februari 2026 pukul 23.59 WIB": "close on 28 February 2026 at 23:59 (UTC+7)",
  "ditutup pada tanggal 14 Februari 2027 pukul 23.59 WIB": "close on 14 February 2027 at 23:59 (UTC+7)",
};

export const isEnglishSample = (pages: { text: string }[]) => pages.some((p) => p.text.includes("LENTERA BAKTI FOUNDATION"));
