import type { Announcement, ForumThread, ScheduleItem } from "./types";

export const schedule: ScheduleItem[] = [
  { id: "j1", title: "Teori: Dasar Hukum & Prinsip VBSS", kind: "teori", date: "2026-11-24", start: "08:00", end: "10:00", location: "Ruang Kelas Guskamla", instructor: "Kapten Laut (P) Budi Santoso", moduleId: "m1" },
  { id: "j2", title: "Teori: Organisasi & Perencanaan", kind: "teori", date: "2026-11-25", start: "08:00", end: "10:00", location: "Ruang Kelas Guskamla", instructor: "Kapten Laut (P) Budi Santoso", moduleId: "m2" },
  { id: "j3", title: "Praktik: Pengecekan Tim & RHIB", kind: "praktik", date: "2026-11-27", start: "07:30", end: "11:30", location: "Dermaga Koarmada I", instructor: "Lettu Laut (P) Satria Wibowo", moduleId: "m3" },
  { id: "j4", title: "Teori: Prosedur Boarding", kind: "teori", date: "2026-11-30", start: "08:00", end: "10:00", location: "Ruang Kelas Guskamla", instructor: "Kapten Laut (P) Budi Santoso", moduleId: "m4" },
  { id: "j5", title: "Praktik: Boarding Tangga Pilot", kind: "praktik", date: "2026-12-02", start: "07:30", end: "12:00", location: "KRI Latih – Dermaga Utara", instructor: "Lettu Laut (P) Satria Wibowo", moduleId: "m4" },
  { id: "j6", title: "Teori: Pemeriksaan Dokumen", kind: "teori", date: "2026-12-04", start: "08:00", end: "10:00", location: "Ruang Kelas Guskamla", instructor: "Kapten Laut (P) Budi Santoso", moduleId: "m5" },
  { id: "j7", title: "Praktik: Penanganan Barang Bukti", kind: "praktik", date: "2026-12-08", start: "07:30", end: "11:30", location: "Lapangan Latihan Guskamla", instructor: "Lettu Laut (P) Satria Wibowo", moduleId: "m6" },
  { id: "j8", title: "Teori: Debriefing & Pelaporan", kind: "teori", date: "2026-12-10", start: "08:00", end: "10:00", location: "Ruang Kelas Guskamla", instructor: "Kapten Laut (P) Budi Santoso", moduleId: "m7" },
  { id: "j9", title: "Latihan Terpadu VBSS (Constabulary Role)", kind: "praktik", date: "2026-12-14", start: "06:00", end: "14:00", location: "Perairan Latihan Koarmada I", instructor: "Tim Pelatih Guskamla" },
  { id: "j10", title: "Ujian Akhir Teori", kind: "ujian", date: "2026-12-16", start: "08:00", end: "09:00", location: "Lab Komputer Guskamla", instructor: "Panitia Ujian" },
  { id: "j11", title: "Ujian Praktik VBSS", kind: "ujian", date: "2026-12-17", start: "06:30", end: "13:00", location: "KRI Latih – Perairan Latihan", instructor: "Panitia Ujian" },
];

export const announcements: Announcement[] = [
  { id: "a1", title: "Latihan Terpadu VBSS 14 Desember 2026", body: "Seluruh peserta wajib hadir di Dermaga Koarmada I pukul 05.30 WIB dengan perlengkapan individu lengkap (helm, life vest, sarung tangan, kacamata pelindung). Apel persiapan dipimpin Dansatgas.", priority: "tinggi", date: "2026-11-25", author: "Guskamla Koarmada I" },
  { id: "a2", title: "Batas Akhir Kuis Modul 1–4", body: "Kuis Modul 1 sampai 4 harus diselesaikan paling lambat 5 Desember 2026 agar dapat mengikuti praktik boarding lanjutan.", priority: "sedang", date: "2026-11-23", author: "Kapten Laut (P) Budi Santoso" },
  { id: "a3", title: "Materi Modul 5 Telah Diperbarui", body: "Daftar periksa dokumen kapal pada Modul 5 telah diperbarui. Silakan pelajari kembali sebelum sesi teori 4 Desember.", priority: "rendah", date: "2026-11-20", author: "Kapten Laut (P) Budi Santoso" },
  { id: "a4", title: "Pemeriksaan Kesehatan Sebelum Praktik", body: "Peserta praktik boarding wajib melaksanakan pemeriksaan kesehatan di Dinas Kesehatan Koarmada I paling lambat 1 Desember 2026.", priority: "tinggi", date: "2026-11-18", author: "Guskamla Koarmada I" },
];

/** Forum dimulai kosong — utas dibuat oleh peserta & instruktur. */
export const forumThreads: ForumThread[] = [];

export const badgeDefs = [
  { id: "first-step", name: "Langkah Pertama", desc: "Menyelesaikan materi pertama", icon: "flag" },
  { id: "module-1", name: "Dasar Kuat", desc: "Lulus kuis Modul 1", icon: "book" },
  { id: "half-way", name: "Setengah Jalan", desc: "Menyelesaikan 4 modul", icon: "compass" },
  { id: "perfect", name: "Nilai Sempurna", desc: "Mendapat nilai 100 pada kuis", icon: "star" },
  { id: "simulator", name: "Pengambil Keputusan", desc: "Skor simulasi ≥ 80%", icon: "target" },
  { id: "all-sims", name: "Veteran Simulasi", desc: "Menyelesaikan semua skenario", icon: "ship" },
  { id: "forum", name: "Aktif Berdiskusi", desc: "Membuat utas atau balasan di forum", icon: "chat" },
  { id: "certified", name: "Tersertifikasi VBSS", desc: "Memperoleh sertifikat pelatihan", icon: "award" },
] as const;

export type BadgeId = (typeof badgeDefs)[number]["id"];
