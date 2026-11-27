// Kelola daftar Admin / Instruktur tanpa menyentuh kode.
// Jalankan:  npm run akses
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import readline from "node:readline";
import { stdin as input, stdout as output } from "node:process";

const FILE = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "../src/config/akses.json");
const rl = readline.createInterface({ input, output, terminal: !!input.isTTY });
const antre = [], penunggu = [];
let tutup = false;
rl.on("line", (l) => (penunggu.length ? penunggu.shift()(l) : antre.push(l)));
rl.on("close", () => { tutup = true; while (penunggu.length) penunggu.shift()("4"); });
const baris = () => (antre.length ? Promise.resolve(antre.shift()) : tutup ? Promise.resolve("4") : new Promise((r) => penunggu.push(r)));
const load = () => JSON.parse(fs.readFileSync(FILE, "utf8"));
const save = (d) => fs.writeFileSync(FILE, JSON.stringify(d, null, 2) + "\n");
const hash = (s) => crypto.createHash("sha256").update(s.trim()).digest("hex");
const ask = async (q) => { output.write(q); const v = (await baris()).trim(); if (!input.isTTY) output.write(v + "\n"); return v; };

function tampil(d) {
  console.log("\n  No  NRP          Peran        Keterangan");
  console.log("  ──  ───────────  ───────────  ─────────────────────────");
  if (!d.length) console.log("  (kosong)");
  d.forEach((x, i) => console.log(`  ${String(i + 1).padEnd(3)} ${x.nrp.padEnd(12)} ${x.peran.padEnd(12)} ${x.keterangan ?? ""}`));
  console.log("");
}

async function pilihPeran() {
  while (true) {
    const p = await ask("  Peran (1 = Admin, 2 = Instruktur): ");
    if (p === "1") return "admin";
    if (p === "2") return "instruktur";
    console.log("  ✗ Ketik 1 atau 2.");
  }
}
async function minta(label, cek, pesan) {
  while (true) {
    const v = await ask(label);
    if (cek(v)) return v;
    console.log("  ✗ " + pesan);
  }
}
const kodeOk = (v) => v.length >= 6;

console.log("\n  ═══ KELOLA AKSES ADMIN / INSTRUKTUR — Guskamla Koarmada I Learning ═══");
let jalan = true;
while (jalan) {
  const d = load();
  tampil(d);
  console.log("  1. Tambah orang\n  2. Hapus orang\n  3. Ganti kode akses\n  4. Selesai");
  const m = await ask("\n  Pilih (1-4): ");
  if (m === "1") {
    const nrp = await minta("  NRP: ", (v) => /^[0-9]{4,20}$/.test(v), "NRP harus angka, minimal 4 digit.");
    const peran = await pilihPeran();
    if (d.some((x) => x.nrp === nrp && x.peran === peran)) { console.log(`  ✗ NRP ${nrp} sudah terdaftar sebagai ${peran}.`); continue; }
    const ket = await ask("  Keterangan (nama/jabatan, boleh kosong): ");
    const kode = await minta("  Kode akses untuk orang ini (min. 6 karakter): ", kodeOk, "Kode akses minimal 6 karakter.");
    d.push({ nrp, peran, keterangan: ket, codeHash: hash(kode) });
    save(d);
    console.log(`\n  ✓ Ditambahkan. Berikan kepada orangnya secara pribadi:\n      NRP: ${nrp}   Peran: ${peran}   Kode akses: ${kode}\n    (Kode ini tidak disimpan — catat sekarang.)`);
  } else if (m === "2") {
    const n = Number(await ask("  Nomor yang dihapus: "));
    if (!d[n - 1]) { console.log("  ✗ Nomor tidak ada."); continue; }
    const yakin = await ask(`  Hapus ${d[n - 1].nrp} (${d[n - 1].peran})? ketik y untuk ya: `);
    if (yakin.toLowerCase() === "y") { const [x] = d.splice(n - 1, 1); save(d); console.log(`  ✓ Akses ${x.nrp} dicabut.`); }
  } else if (m === "3") {
    const n = Number(await ask("  Nomor yang diganti kodenya: "));
    if (!d[n - 1]) { console.log("  ✗ Nomor tidak ada."); continue; }
    const kode = await minta("  Kode akses baru (min. 6 karakter): ", kodeOk, "Kode akses minimal 6 karakter.");
    d[n - 1].codeHash = hash(kode); save(d);
    console.log(`  ✓ Kode akses ${d[n - 1].nrp} diganti menjadi: ${kode}`);
  } else if (m === "4") {
    jalan = false;
  } else console.log("  ✗ Ketik angka 1 sampai 4.");
}
console.log("\n  Selesai. Langkah berikutnya: Commit lalu Push (Source Control) agar website ikut berubah.\n");
rl.close();
