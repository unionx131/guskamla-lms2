import type { Question, Quiz } from "./types";

let n = 0;
const mc = (text: string, options: string[], answer: number, explanation: string): Question => ({ id: `qq${++n}`, type: "mc", text, options, answer, explanation });
const tf = (text: string, isTrue: boolean, explanation: string): Question => ({ id: `qq${++n}`, type: "tf", text, options: ["Benar", "Salah"], answer: isTrue ? 0 : 1, explanation });

const quiz = (id: string, moduleId: string | null, title: string, questions: Question[], duration = 10): Quiz => ({
  id, moduleId, title, duration, passingGrade: 80, maxAttempts: 3, questions,
});

export const quizzes: Quiz[] = [
  quiz("q1", "m1", "Kuis Modul 1 – Pengantar & Dasar Hukum", [
    mc("Kepanjangan dari VBSS adalah…", ["Visit, Board, Search, and Seizure", "Vessel, Boarding, Security, and Safety", "Visit, Block, Search, and Secure", "Vessel Boarding Search System"], 0, "VBSS adalah Visit, Board, Search, and Seizure — empat tahap inti kegiatan."),
    mc("Kewenangan penegakan hukum TNI AL di laut bersumber dari…", ["UU No. 34 Tahun 2004 tentang TNI", "UU No. 17 Tahun 2008 tentang Pelayaran", "Perpres tentang Bakamla", "UU Perikanan"], 0, "Juknis menyebut UU No. 34 Tahun 2004 tentang TNI sebagai dasar kewenangan."),
    tf("Tujuan Juknis VBSS adalah tercapainya kesamaan pola pikir, pola sikap, dan pola tindak.", true, "Itulah tujuan penyusunan Juknis sebagai pedoman bersama."),
    mc("Manakah yang BUKAN termasuk asas VBSS?", ["Kecepatan Maksimal", "Kesatuan Komando dan Pengendalian", "Fleksibilitas", "Kerahasiaan"], 0, "Asas VBSS: Tujuan, Kesatuan Komando & Pengendalian, Keamanan, Fleksibilitas, Tidak Kenal Menyerah, Kerahasiaan."),
    tf("Prinsip VBSS menuntut tindakan yang terukur sesuai eskalasi ancaman.", true, "Tindakan harus terukur dan layak agar tidak melampaui batas kewajaran."),
  ]),
  quiz("q2", "m2", "Kuis Modul 2 – Perencanaan & Organisasi", [
    mc("Berapa jumlah personel Tim VBSS KRI?", ["5 orang", "7 orang", "10 orang", "12 orang"], 1, "Tim VBSS KRI terdiri atas 7 personel."),
    mc("Tingkat ancaman 'Opposed' dilaksanakan oleh…", ["Tim VBSS KRI", "Tim VBSS Kopaska", "Bakamla", "Syahbandar"], 1, "Opposed ditangani Tim VBSS Kopaska dalam keadaan khusus."),
    mc("Siapa yang membuat Surat Perintah (SP) dalam Constabulary Role?", ["Komandan KRI", "Pointman", "Radioman", "Nakhoda VOI"], 0, "Komandan KRI membuat SP; Tim VBSS menerima SP."),
    tf("Dukungan operasi VBSS meliputi intelijen, komunikasi, personel, dan logistik.", true, "Empat bidang dukungan sesuai Bab III."),
    mc("Peran 'Rearman' dalam tim adalah…", ["Pengaman belakang", "Juru mudi sekoci", "Personel komunikasi", "Pendobrak"], 0, "Rearman = pengaman belakang (PAM belakang)."),
  ]),
  quiz("q3", "m3", "Kuis Modul 3 – Pendekatan & Komunikasi", [
    mc("Tahap persiapan dimulai ketika KRI memasuki tahap…", ["Deteksi dan pengamatan", "Boarding", "Konsolidasi", "Penyitaan"], 0, "Persiapan dimulai pada tahap detection and surveillance."),
    mc("Siapa yang membagi tugas sektor pengawasan di sekoci?", ["Leader / Dantim", "Motoris", "Nakhoda VOI", "Komandan Kotas"], 0, "Leader membagi sektor pengawasan dan memimpin debarkasi."),
    tf("Penempatan personel di sekoci bertujuan agar terlindung dan memudahkan Pointman naik pertama.", true, "Sesuai prosedur Tim VBSS KRI dalam sekoci."),
    mc("Manakah yang termasuk formasi pendekatan ke VOI?", ["Eselon kanan/kiri, Ende, Banjar", "Lingkaran penuh", "Formasi V terbalik", "Zig-zag acak"], 0, "Juknis menyebut eselon kanan/kiri, formasi ende, dan formasi banjar."),
    tf("Observasi VOI dilaksanakan setelah seluruh tim naik ke kapal.", false, "Observasi dilaksanakan setelah debarkasi, sebelum mendekat dan naik."),
  ]),
  quiz("q4", "m4", "Kuis Modul 4 – Boarding & Keselamatan", [
    mc("Siapa yang naik pertama kali ke VOI?", ["Pointman", "Leader", "Radioman", "Rearman"], 0, "Pointman naik pertama dan melaksanakan sight screening/lindung tinjau."),
    mc("Jika ABK VOI mengulurkan tangan untuk membantu, tindakan yang tepat adalah…", ["Menolak dengan baik dan tegas, minta mundur 1–3 meter", "Menerima bantuan agar cepat", "Mengabaikan saja", "Meminta ABK ikut naik ke sekoci"], 0, "Tolak dengan baik dan tegas dan perintahkan menjaga jarak 1–3 meter."),
    tf("Setelah seluruh tim naik, sekoci mengelilingi VOI untuk memastikan sektor lambung aman.", true, "Sekoci memastikan sektor haluan hingga buritan lambung kanan/kiri aman."),
    mc("Manakah yang termasuk individual gear?", ["Life vest", "Surat perintah", "Kamera", "Logistik"], 0, "Life vest termasuk individual gear; lainnya kelengkapan penunjang."),
    tf("Reactionary gap adalah salah satu kemampuan pokok Tim VBSS.", true, "Reactionary gap termasuk dalam kemampuan pokok."),
  ]),
  quiz("q5", "m5", "Kuis Modul 5 – Pemeriksaan & Penggeledahan", [
    mc("Saat menemui Nakhoda, Dantim pertama-tama…", ["Menunjukkan surat perintah dan menjelaskan maksud pemeriksaan", "Langsung menggeledah ruang mesin", "Menyita semua dokumen", "Meminta kapal berlayar kembali"], 0, "Surat perintah adalah dasar legal pemeriksaan."),
    mc("Jumlah dan identitas ABK dicocokkan dengan…", ["Crew list / daftar awak", "Manifest muatan", "Log book mesin", "Peta laut"], 0, "Crew list memuat daftar awak resmi."),
    tf("Area yang belum diperiksa boleh dilewati jika tampak kosong.", false, "Prinsip penyisiran: tidak ada area yang dilewati tanpa diperiksa."),
    tf("ABK yang semula patuh dapat berubah menjadi tidak patuh, sehingga tim harus tetap waspada.", true, "Eskalasi dapat berubah; laporkan segera."),
    mc("Ketidaksesuaian dokumen sebaiknya…", ["Dicatat rinci dan dilaporkan ke Dantim", "Didiamkan", "Diperbaiki oleh tim", "Dibuang"], 0, "Setiap temuan dicatat dan dilaporkan untuk keputusan lanjut."),
  ]),
  quiz("q6", "m6", "Kuis Modul 6 – Penyitaan & Barang Bukti", [
    mc("Langkah pertama terhadap barang yang dicurigai adalah…", ["Dokumentasi foto dan video sebelum menyentuh", "Langsung memasukkan ke plastik", "Membuang ke laut", "Menyerahkan ke ABK"], 0, "Dokumentasi sebelum menyentuh menjaga keaslian kondisi barang bukti."),
    tf("Sarung tangan wajib digunakan saat menyentuh barang temuan.", true, "Langkah ke-3 prosedur penanganan barang dicurigai."),
    mc("POC dalam prosedur penanganan barang dicurigai adalah…", ["Person on Charge", "Point of Contact", "Port of Call", "Proof of Custody"], 0, "Identifikasi mendalam terkait Person on Charge di lokasi temuan."),
    mc("Perimeter dibuat terutama bila barang dicurigai berupa…", ["Bahan peledak", "Dokumen", "Makanan", "Pakaian"], 0, "Juknis menyebut perimeter untuk barang dicurigai (handak)."),
    tf("Chain of custody mencatat setiap perpindahan barang bukti.", true, "Rantai barang bukti menjaga keabsahan."),
  ]),
  quiz("q7", "m7", "Kuis Modul 7 – Debriefing & Pelaporan", [
    mc("Tahap pengakhiran meliputi…", ["Pelaporan, pengunduran, konsolidasi", "Deteksi, identifikasi, analisa", "Boarding dan search", "Briefing dan drill"], 0, "Sesuai Bab VI."),
    mc("Kendali operasional berada di…", ["Komandan KRI sebagai On Scene Commander", "Pointman", "Nakhoda VOI", "Radioman"], 0, "Kendali operasional di Komandan KRI (On Scene Commander)."),
    mc("Komando taktis berada di…", ["Dantim VBSS", "Komandan KRI", "Kotas", "Motoris"], 0, "Komando taktis di Dantim VBSS."),
    tf("Saran penyempurnaan Juknis disampaikan secara tertulis kepada Asops Kasal.", true, "Sesuai Bab VIII Penutup."),
    tf("Setelah kembali ke KRI, pengecekan hanya dilakukan pada personel, bukan materiil.", false, "Pengecekan dilakukan baik personel maupun materiil."),
  ]),
  quiz("qf", null, "Ujian Akhir Pelatihan VBSS", [
    mc("Urutan tahap inti VBSS yang benar adalah…", ["Visit → Board → Search → Seizure", "Board → Visit → Seizure → Search", "Search → Visit → Board → Seizure", "Visit → Search → Board → Seizure"], 0, "Sesuai kepanjangan VBSS."),
    mc("Tim VBSS Kopaska berjumlah…", ["7 orang", "9 orang", "12 orang", "15 orang"], 2, "Tim Boarding 7 + Tim Support 5 = 12 orang."),
    mc("Constabulary Role mencakup tingkat ancaman…", ["Compliant dan Non-Compliant", "Opposed saja", "Semua tingkat", "Non-Compliant dan Opposed"], 0, "Constabulary Role = operasi keamanan laut normal."),
    tf("Pointman memeriksa kondisi tangga pilot sebelum naik.", true, "Bagian prosedur boarding."),
    mc("Langkah setelah dokumentasi barang dicurigai adalah…", ["Melapor ke Dantim untuk aksi lanjut", "Memindahkan sendiri ke KRI", "Membuka bungkusnya", "Mengembalikan ke pemilik"], 0, "Langkah 2: laporkan ke Dantim."),
    mc("Juknis VBSS KRI berkedudukan di bawah…", ["Jukgar Ops Kamla", "UU Pelayaran", "SOP Pelabuhan", "Buku Sijil"], 0, "Doktrin Ops Gakkum Kamla → Jukgar Ops Kamla → Juknis VBSS KRI."),
    tf("Asas 'Kerahasiaan' termasuk asas VBSS.", true, "Kerahasiaan adalah salah satu dari enam asas."),
    mc("Jarak yang dijaga dari ABK yang mendekat saat boarding adalah…", ["1–3 meter", "10 meter", "Tidak perlu jarak", "50 cm"], 0, "Perintahkan mundur dan menjaga jarak 1–3 meter."),
    mc("Siapa yang melaporkan ke Kotas pada tahap pengakhiran?", ["Komandan KRI", "Pointman", "Gunner", "Nakhoda VOI"], 0, "Komandan KRI membuat laporan ke Kotas."),
    tf("Penindakan VBSS harus memperhatikan hak asasi manusia.", true, "Prinsip pertama VBSS."),
  ], 20),
];

export const FINAL_QUIZ_ID = "qf";
