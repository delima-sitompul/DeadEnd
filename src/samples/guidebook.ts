/**
 * A made-up scholarship guidebook used for the demo, the tests and the mock AI.
 * The foundation, programme, people and numbers are fictional.
 * scripts/make-samples.mjs turns these pages into public/samples/indonesian-guidebook-sample.pdf.
 */
export const SAMPLE_TITLE = "Panduan Beasiswa Lentera Bakti 2027 (contoh fiktif)";

export const SAMPLE_PAGES: { page: number; text: string }[] = [
  {
    page: 1,
    text: `DOKUMEN CONTOH FIKTIF - BUKAN BEASISWA SUNGGUHAN
YAYASAN LENTERA BAKTI
Panduan Pendaftaran Beasiswa Lentera Bakti Tahun 2027
Nomor: 014/YLB/PB/XI/2026

1. Ketentuan Umum
Beasiswa Lentera Bakti diberikan kepada mahasiswa program Sarjana (S1) semester 3 sampai semester 5 pada perguruan tinggi di Indonesia. Penerima beasiswa ditetapkan oleh Yayasan Lentera Bakti (selanjutnya disebut Yayasan) melalui proses seleksi administrasi, tes potensi, dan wawancara.

2. Manfaat Beasiswa
a. Bantuan biaya pendidikan sebesar Rp6.000.000 per semester yang dibayarkan langsung ke rekening perguruan tinggi.
b. Tunjangan biaya hidup sebesar Rp1.500.000 per bulan selama 12 bulan.
c. Pelatihan kepemimpinan sebanyak 4 kali dalam satu tahun.

3. Persyaratan Pendaftar
a. Warga Negara Indonesia dan berstatus mahasiswa aktif.
b. Indeks Prestasi Kumulatif (IPK) paling rendah 3,25 pada skala 4,00.
c. Tidak sedang menerima beasiswa lain dari pihak mana pun.
d. Penghasilan orang tua paling tinggi Rp5.000.000 per bulan, dibuktikan dengan slip gaji atau surat keterangan penghasilan.`,
  },
  {
    page: 2,
    text: `4. Jadwal Pendaftaran
a. Pendaftaran daring dibuka pada tanggal 5 Januari 2027 dan ditutup pada tanggal 14 Februari 2027 pukul 23.59 WIB.
b. Pengumuman hasil seleksi administrasi pada tanggal 1 Maret 2027.
c. Wawancara dilaksanakan pada tanggal 15 Maret 2027 sampai 19 Maret 2027.
d. Pendaftaran yang diterima setelah batas waktu tidak akan diproses.

5. Berkas yang Wajib Diunggah
a. Pas foto berwarna ukuran 4x6 dalam format JPG, paling besar 500 KB.
b. Transkrip nilai terakhir yang telah dilegalisasi, dalam format PDF.
c. Surat pernyataan tidak menerima beasiswa lain yang ditandatangani di atas meterai Rp10.000.
d. Esai berjudul "Rencana Kontribusi Saya" paling sedikit 800 kata.
Berkas yang tidak lengkap dianggap gugur tanpa pemberitahuan.

6. Kewajiban Penerima Beasiswa
a. Mempertahankan IPK paling rendah 3,25 pada setiap semester.
b. Mengirimkan laporan kegiatan dan nilai paling lambat tanggal 10 setiap bulan.
c. Mengikuti kegiatan pengabdian masyarakat paling sedikit 40 jam setiap semester.`,
  },
  {
    page: 3,
    text: `7. Sanksi dan Pembatalan
a. Penerima yang IPK-nya di bawah 3,25 pada satu semester akan dihentikan beasiswanya pada semester berikutnya.
b. Penerima yang mengundurkan diri atau dikeluarkan dari perguruan tinggi wajib mengembalikan seluruh dana yang telah diterima ditambah biaya administrasi sebesar 10% dalam waktu 30 hari.
c. Penerima yang terbukti menerima beasiswa lain akan dibatalkan dan wajib mengembalikan seluruh dana yang telah diterima.

8. Ketentuan Lain
a. Setelah lulus, penerima wajib bekerja di perusahaan mitra Yayasan selama 2 tahun. Penerima yang menolak wajib membayar ganti rugi sebesar Rp50.000.000.
b. Yayasan berhak menggunakan nama, foto, dan cerita penerima untuk keperluan promosi tanpa batas waktu dan tanpa imbalan.
c. Yayasan dapat mengubah ketentuan dalam panduan ini sewaktu-waktu tanpa pemberitahuan terlebih dahulu.
d. Keputusan Yayasan bersifat final dan tidak dapat diganggu gugat.

Informasi lebih lanjut: beasiswa@lenterabakti.example
Jakarta, 20 November 2026
Ketua Yayasan Lentera Bakti (nama fiktif)`,
  },
];

/**
 * Last year's made-up edition (2026), for the "compare two versions" demo. It differs from the 2027 edition in
 * the deadline, the living allowance, the photo size, the repayment fee, the work commitment and the photo clause.
 */
const EDITS_2026: [string, string][] = [
  ["Tahun 2027", "Tahun 2026"],
  ["Nomor: 014/YLB/PB/XI/2026", "Nomor: 011/YLB/PB/XI/2025"],
  ["sebesar Rp1.500.000 per bulan selama 12 bulan", "sebesar Rp1.250.000 per bulan selama 12 bulan"],
  ["dibuka pada tanggal 5 Januari 2027 dan ditutup pada tanggal 14 Februari 2027 pukul 23.59 WIB", "dibuka pada tanggal 5 Januari 2026 dan ditutup pada tanggal 28 Februari 2026 pukul 23.59 WIB"],
  ["pada tanggal 1 Maret 2027", "pada tanggal 16 Maret 2026"],
  ["pada tanggal 15 Maret 2027 sampai 19 Maret 2027", "pada tanggal 30 Maret 2026 sampai 3 April 2026"],
  ["dalam format JPG, paling besar 500 KB", "dalam format JPG atau PNG, paling besar 1 MB"],
  ["wajib mengembalikan seluruh dana yang telah diterima ditambah biaya administrasi sebesar 10% dalam waktu 30 hari", "wajib mengembalikan dana yang telah diterima dalam waktu 12 bulan"],
  ["penerima wajib bekerja di perusahaan mitra Yayasan selama 2 tahun. Penerima yang menolak wajib membayar ganti rugi sebesar Rp50.000.000.", "penerima diharapkan bekerja di perusahaan mitra Yayasan selama 1 tahun."],
  ["b. Yayasan berhak menggunakan nama, foto, dan cerita penerima untuk keperluan promosi tanpa batas waktu dan tanpa imbalan.\n", "b. Yayasan dapat menggunakan nama penerima dalam laporan tahunan dengan persetujuan penerima.\n"],
  ["Jakarta, 20 November 2026", "Jakarta, 18 November 2025"],
];

export const SAMPLE_2026_TITLE = "Panduan Beasiswa Lentera Bakti 2026 (contoh fiktif, edisi lama)";
export const SAMPLE_2026_PAGES: { page: number; text: string }[] = SAMPLE_PAGES.map((p) => ({
  page: p.page,
  text: EDITS_2026.reduce((t, [from, to]) => t.replace(from, to), p.text),
}));
