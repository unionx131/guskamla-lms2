import type { Scenario, ScenarioOption } from "./types";

let k = 0;
const ok = (text: string, feedback: string, points = 10): ScenarioOption => ({ id: `o${++k}`, text, points, correct: true, feedback });
const no = (text: string, feedback: string, points = 0): ScenarioOption => ({ id: `o${++k}`, text, points, correct: false, feedback });

/** Skenario latihan bersifat umum (tingkat keputusan, bukan teknik taktis) dan dapat disunting instruktur. */
export const scenarios: Scenario[] = [
  {
    id: "s1",
    title: "Skenario 1: Pemeriksaan Kapal Niaga Mencurigakan",
    level: "Dasar",
    threat: "Compliant",
    timeLimit: 600,
    situation: "Pukul 05.40 WIB, KRI sedang patroli rutin di perairan Selat Malaka. Radar mendeteksi kapal niaga yang mematikan AIS dan berlayar keluar dari alur pelayaran umum dengan kecepatan rendah.",
    objective: "Memastikan kapal mematuhi hukum nasional dan internasional melalui pemeriksaan sesuai Juknis VBSS, tanpa insiden.",
    ship: { name: "MV Samudra Jaya", type: "Kapal Kargo Umum", flag: "Panama", gt: "3.200 GT", crew: 14, cargo: "Kontainer (menurut keterangan)", lastPort: "Port Klang" },
    steps: [
      { id: "s1a", phase: "Perencanaan", title: "Kontak Radar Mencurigakan",
        situation: "Kapal tidak menjawab panggilan pertama di kanal 16. Sebagai perwira jaga, apa langkah awal yang tepat?",
        options: [
          ok("Lanjutkan tracking dan identifikasi, lakukan penilaian awal, lalu laporkan kepada Komandan KRI", "Tepat. Deteksi → tracking → identifikasi → penilaian awal → laporan adalah urutan persiapan."),
          no("Segera turunkan sekoci dan dekati kapal", "Kurang tepat. Debarkasi tanpa identifikasi dan penilaian membahayakan tim."),
          no("Abaikan karena AIS sering bermasalah", "Kurang tepat. Kapal yang mematikan AIS dan keluar alur patut diidentifikasi."),
        ] },
      { id: "s1b", phase: "Persiapan", title: "Komunikasi & Penghentian",
        situation: "Kapal akhirnya menjawab. Komandan memutuskan menghentikan kapal untuk diperiksa. Bagaimana komunikasi dilakukan?",
        options: [
          ok("Sampaikan identitas KRI, minta data kapal (asal-tujuan, muatan, jumlah awak) dan instruksikan berhenti secara jelas dan tercatat", "Tepat. Komunikasi jelas, tegas, dan tercatat."),
          no("Langsung memberi tembakan peringatan", "Kurang tepat. Kapal kooperatif; tindakan harus terukur sesuai eskalasi."),
          no("Menunggu kapal mendekati KRI dengan sendirinya", "Kurang tepat. KRI harus mengambil inisiatif penghentian."),
          no("Memberi instruksi lewat isyarat lampu saja tanpa pencatatan", "Kurang tepat. Komunikasi perlu jelas dan terdokumentasi.", 3),
        ] },
      { id: "s1c", phase: "Persiapan", title: "Penyiapan Tim VBSS",
        situation: "Tim VBSS KRI siap debarkasi. Apa yang harus dilakukan Leader sebelum turun ke RHIB?",
        options: [
          ok("Cek personel, perlengkapan, RHIB, radio; berikan pengarahan lanjutan dan bagi sektor pengawasan", "Tepat. Ini rangkaian penyiapan Tim VBSS KRI."),
          no("Langsung turun agar tidak kehilangan waktu", "Kurang tepat. Pengecekan adalah syarat keselamatan."),
          no("Cukup cek radio saja", "Kurang tepat. Seluruh perlengkapan dan personel wajib dicek.", 3),
        ] },
      { id: "s1d", phase: "Board", title: "Saat Boarding",
        situation: "Tangga pilot sudah diturunkan. Seorang ABK di atas mengulurkan tangan untuk membantu Pointman naik.",
        options: [
          no("Terima bantuan agar boarding lebih cepat", "Kurang tepat. Bantuan ABK berisiko; tolak dengan tegas."),
          ok("Pointman memeriksa tangga, menolak bantuan dengan baik dan tegas, minta ABK mundur 1–3 meter", "Tepat. Sesuai prosedur boarding."),
          no("Minta ABK turun ke sekoci", "Kurang tepat. Hal itu mengacaukan kendali tim."),
        ] },
      { id: "s1e", phase: "Search", title: "Pemeriksaan Dokumen",
        situation: "Di anjungan, jumlah ABK yang hadir 13 orang, sedangkan crew list mencatat 14 orang.",
        options: [
          ok("Catat ketidaksesuaian, laporkan ke Dantim, dan minta Nakhoda menjelaskan keberadaan satu awak", "Tepat. Ketidaksesuaian dicatat dan dilaporkan untuk keputusan lanjut."),
          no("Anggap wajar dan lanjutkan", "Kurang tepat. Selisih awak harus dipastikan."),
          no("Langsung menahan Nakhoda", "Kurang tepat. Tindakan harus terukur dan berbasis fakta.", 2),
        ] },
      { id: "s1f", phase: "Pengakhiran", title: "Selesai Pemeriksaan",
        situation: "Awak ke-14 ditemukan beristirahat di kabin; dokumen lengkap. Pemeriksaan selesai.",
        options: [
          ok("Laporkan ke Komandan KRI, mundur ke KRI, cek personel & materiil, konsolidasi", "Tepat. Ini rangkaian tahap pengakhiran."),
          no("Langsung kembali tanpa laporan", "Kurang tepat. Pelaporan adalah bagian wajib."),
          no("Tinggal di kapal sampai pelabuhan berikutnya", "Kurang tepat. Tidak sesuai misi."),
        ] },
    ],
  },
  {
    id: "s2",
    title: "Skenario 2: Kapal Ikan Tidak Patuh",
    level: "Menengah",
    threat: "Non-Compliant",
    timeLimit: 540,
    situation: "KRI menemukan kapal ikan asing beroperasi di ZEE Indonesia dengan alat tangkap terpasang. Kapal mengabaikan panggilan radio dan mencoba menjauh.",
    objective: "Menghentikan kapal secara terukur, melaksanakan pemeriksaan, dan mengamankan barang bukti pelanggaran.",
    ship: { name: "KM Hai Feng 07 (fiktif)", type: "Kapal Penangkap Ikan", flag: "Asing", gt: "180 GT", crew: 11, cargo: "Ikan beku", lastPort: "Tidak diketahui" },
    steps: [
      { id: "s2a", phase: "Persiapan", title: "Kapal Menjauh",
        situation: "Kapal tidak merespons dan menambah kecepatan. Langkah yang paling tepat?",
        options: [
          ok("Laksanakan pengejaran sesuai ROE, ulangi peringatan dengan sarana komunikasi, laporkan ke Kotas", "Tepat. Tindakan bertahap sesuai aturan pelibatan dan dilaporkan."),
          no("Hentikan pengejaran karena kapal tidak kooperatif", "Kurang tepat. Pelanggaran di ZEE perlu ditindak."),
          no("Langsung melakukan penindakan paling keras", "Kurang tepat. Tindakan harus terukur sesuai eskalasi."),
        ] },
      { id: "s2b", phase: "Perencanaan", title: "Kategori Ancaman",
        situation: "Kapal akhirnya berhenti namun awak tampak gelisah dan tidak mau menurunkan tangga. Ini termasuk kategori…",
        options: [
          ok("Non-Compliant — dapat ditangani Tim VBSS KRI dengan kewaspadaan lebih", "Tepat. Tidak patuh namun belum melawan."),
          no("Opposed — wajib batalkan", "Kurang tepat. Belum ada perlawanan aktif."),
          no("Compliant — tidak perlu waspada", "Kurang tepat. Sikap tidak kooperatif menunjukkan non-compliant."),
        ] },
      { id: "s2c", phase: "Board", title: "Sektor Aman",
        situation: "Seluruh tim sudah naik ke kapal ikan. Apa yang dilakukan sekoci?",
        options: [
          ok("Mengelilingi kapal untuk memastikan sektor haluan–buritan lambung kanan/kiri aman", "Tepat. Sesuai prosedur boarding."),
          no("Langsung kembali ke KRI", "Kurang tepat. Sekoci tetap siaga dan memastikan sektor aman."),
          no("Mematikan mesin dan menunggu di bawah tangga", "Kurang tepat. Sekoci harus aktif memantau.", 3),
        ] },
      { id: "s2d", phase: "Seizure", title: "Temuan di Palka",
        situation: "Tim menemukan alat tangkap terlarang dan bungkusan tak dikenal di palka.",
        options: [
          ok("Dokumentasi foto/video sebelum menyentuh, buat perimeter bila perlu, laporkan ke Dantim", "Tepat. Langkah 1–2 prosedur penanganan barang dicurigai."),
          no("Buka bungkusan untuk mengetahui isinya", "Kurang tepat. Jangan menyentuh sebelum didokumentasikan dan dilaporkan."),
          no("Buang alat tangkap ke laut", "Kurang tepat. Itu barang bukti."),
        ] },
      { id: "s2e", phase: "Seizure", title: "Mengamankan Barang Bukti",
        situation: "Dantim memerintahkan barang diamankan. Bagaimana caranya?",
        options: [
          ok("Gunakan sarung tangan, catat kondisi, masukkan ke plastik barang bukti, beri penanda, buat surat penahanan", "Tepat. Sesuai langkah 3–7."),
          no("Bawa langsung dengan tangan kosong", "Kurang tepat. Gunakan sarung tangan."),
          no("Titipkan kepada Nakhoda", "Kurang tepat. Barang bukti harus dikuasai tim."),
        ] },
    ],
  },
  {
    id: "s3",
    title: "Skenario 3: Koordinasi Komando di Lapangan",
    level: "Lanjut",
    threat: "Non-Compliant",
    timeLimit: 420,
    situation: "Saat pemeriksaan kapal tanker kecil, komunikasi radio antara tim dan KRI sempat terputus, sementara ABK mulai berkumpul di dek.",
    objective: "Menjaga kesatuan komando dan kendali serta keselamatan tim hingga pengakhiran.",
    ship: { name: "MT Bahari Lestari (fiktif)", type: "Tanker Kecil", flag: "Indonesia", gt: "1.100 GT", crew: 12, cargo: "BBM (menurut manifest)", lastPort: "Batam" },
    steps: [
      { id: "s3a", phase: "Search", title: "Radio Terputus",
        situation: "Radioman kehilangan kontak dengan KRI. Apa tindakan pertama?",
        options: [
          ok("Laporkan ke Dantim, coba saluran/alat cadangan, dan tingkatkan kewaspadaan tim", "Tepat. Komunikasi taktis adalah kemampuan pokok; kendali taktis di Dantim."),
          no("Hentikan pemeriksaan dan semua kembali tanpa perintah", "Kurang tepat. Keputusan ada di Dantim."),
          no("Biarkan saja dan lanjutkan seperti biasa", "Kurang tepat. Gangguan komunikasi meningkatkan risiko.", 2),
        ] },
      { id: "s3b", phase: "Search", title: "ABK Berkumpul",
        situation: "ABK berkumpul dan mendekati personel pengawas.",
        options: [
          ok("Perintahkan dengan tegas agar menjaga jarak (reactionary gap) dan kumpulkan di area yang mudah diawasi", "Tepat. Jaga jarak dan kendali."),
          no("Bergabung mengobrol untuk meredakan suasana", "Kurang tepat. Kendali dan jarak aman tetap utama."),
          no("Menyebar personel ke seluruh kapal", "Kurang tepat. Tim harus tetap terkoordinasi."),
        ] },
      { id: "s3c", phase: "Komando", title: "Siapa Memutuskan?",
        situation: "Kontak radio pulih. Komandan KRI meminta laporan situasi. Siapa pemegang kendali operasional?",
        options: [
          ok("Komandan KRI sebagai On Scene Commander", "Tepat. Kendali operasional di Komandan KRI."),
          no("Nakhoda kapal tanker", "Kurang tepat."),
          no("Radioman tim", "Kurang tepat."),
          no("Pointman", "Kurang tepat."),
        ] },
      { id: "s3d", phase: "Pengakhiran", title: "Debriefing",
        situation: "Tim kembali ke KRI. Apa isi debriefing yang paling lengkap?",
        options: [
          ok("Kronologi, temuan, tindakan, kendala (termasuk gangguan radio), kondisi personel & materiil, pelajaran", "Tepat. Debriefing lengkap untuk perbaikan."),
          no("Cukup menyebut bahwa misi selesai", "Kurang tepat. Debriefing harus rinci."),
          no("Hanya mencatat temuan barang bukti", "Kurang tepat. Kendala juga harus dibahas.", 4),
        ] },
    ],
  },
];
