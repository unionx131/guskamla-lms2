# Guskamla Koarmada I Learning — LMS Pelatihan VBSS

LMS untuk pelatihan **VBSS (Visit, Board, Search, and Seizure)**. Materi, kuis, dan simulasi disusun dari *Juknis VBSS KRI – Koarmada I*.

## Menjalankan

```bash
npm install
npm run dev          # pengembangan (Vite)
npm run build        # build produksi ke dist/
npm run build:single # satu berkas dist/index.html (JS + CSS digabung)
```

Masuk: pilih peran **Peserta / Instruktur / Admin**, lalu isi NRP, nama lengkap, pangkat/korps, dan kata sandi. Saat pertama kali masuk, NRP otomatis terdaftar dan kata sandi itu dipakai untuk masuk berikutnya. Email dan satuan dilengkapi sendiri di halaman Profil. Admin dapat mengosongkan seluruh riwayat peserta di menu Kelola Peserta.

## Siapa yang boleh menjadi Admin / Instruktur

Daftarnya tersimpan di `src/config/akses.json`. Cara termudah mengubahnya: buka terminal VS Code, lalu jalankan

```
npm run akses
```

Setelah itu ikuti menunya: **1 Tambah**, **2 Hapus**, **3 Ganti kode akses**, **4 Selesai**. Setelah selesai, lakukan Commit lalu Push, dan Vercel akan memperbarui website.

- Kode akses hanya diminta saat orang itu pertama kali masuk. Setelahnya ia memakai kata sandinya sendiri.
- Kode akses tidak disimpan di file, hanya "sidik"-nya. Karena itu catat kodenya saat membuat.
- Admin tunggal: NRP 131156 (Sertu Nav Agung Dimas MZ). Data contoh instruktur 556677 / `GK1-INSTRUKTUR-2026` **wajib diganti**.

Catatan: selama belum memakai server, pembatasan ini berjalan di browser. Pembatasan ini cukup untuk menghalangi orang biasa. Perlindungan penuh baru tercapai setelah tersambung ke Supabase.

## Struktur

```
src/
  data/        Data tiruan bertipe: modules.ts (7 modul, 21 materi), quizzes.ts (7 kuis + ujian akhir),
               scenarios.ts (3 skenario), users.ts, content.ts (jadwal, pengumuman, forum, lencana), types.ts
  lib/
    repository.ts  Lapisan data (localStorage). Ganti dengan implementasi Supabase di sini.
    store.tsx      State aplikasi + aksi (login, progres, kuis, sertifikat, notifikasi, CRUD konten)
    progress.ts    Aturan bisnis: modul terkunci berurutan, kelulusan 80%, syarat sertifikat, poin & lencana
    router.ts      Router hash (#modul, #pelajaran-m1l2, …) — bisa diganti React Router
    pdf.ts         Pembuat PDF (sertifikat A4 lanskap, ringkasan materi, laporan)
  components/  Sidebar/Topbar/BottomNav (Layout.tsx), StatCard & ModuleCard (common.tsx), QuizQuestion,
               ScenarioStep, CertificateTemplate, Charts, Art (logo & gambar placeholder), ui/ (gaya shadcn)
  pages/       Halaman peserta + pages/admin (dasbor, kelola modul/kuis/simulasi/peserta, laporan, pengumuman & jadwal)
```

## Pindah ke Supabase

1. Buat tabel sesuai `src/data/types.ts` (modules, lessons, quizzes, questions, scenarios, schedule, announcements, forum_threads, progress, users).
2. Implementasikan interface `Repository` di `src/lib/repository.ts` dengan `supabase-js`, lalu ganti `export const repo`.
3. Ganti login tiruan di `store.tsx` dengan Supabase Auth (NRP/email + kata sandi), dan atur peran lewat kolom `role`.

## Penyesuaian dari prompt awal

Paket berikut tidak bisa diunduh saat pembuatan (jaringan tertutup), jadi dipakai pengganti setara. Jika ingin persis sesuai prompt, cukup `npm install` paket aslinya lalu tukar:

| Prompt | Dipakai | Catatan |
|---|---|---|
| lucide-react | `react-icons/lu` | Ikon Lucide yang sama, hanya beda nama impor |
| Recharts | `components/Charts.tsx` (SVG) | Grafik batang, kolom, area, donut |
| Framer Motion | Animasi CSS (Tailwind) | fade-up, pop, hover; menghormati *reduced motion* |
| html2canvas + jsPDF | `pdf-lib` | PDF vektor, lebih tajam |
| placehold.co / Unsplash | Ilustrasi SVG inline | Tetap tampil tanpa internet |

Lambang Guskamla tersimpan di `src/assets/logo.ts` (PNG transparan) dan dipakai di sidebar, halaman masuk, sertifikat, serta PDF sertifikat.
