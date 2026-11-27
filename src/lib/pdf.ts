/**
 * PDF generation with pdf-lib (vector, crisp, no canvas needed).
 * Drop-in alternative to html2canvas + jsPDF.
 */
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import type { Lesson, User } from "@/data/types";
import { fmtDate } from "./utils";
import { LOGO_PNG } from "@/assets/logo";

const NAVY = rgb(11 / 255, 31 / 255, 58 / 255);
const OCEAN = rgb(30 / 255, 79 / 255, 163 / 255);
const TEAL = rgb(20 / 255, 184 / 255, 166 / 255);
const GOLD = rgb(212 / 255, 160 / 255, 23 / 255);
const INK = rgb(0.2, 0.24, 0.32);
const MUTED = rgb(0.45, 0.5, 0.58);

// Standard fonts only cover WinAnsi; map a few symbols.
const safe = (s: string) => s.replace(/→/g, "->").replace(/≥/g, ">=").replace(/≤/g, "<=").replace(/[^\x00-\xFF•–—‘’“”…]/g, "");

function wrap(text: string, font: PDFFont, size: number, max: number) {
  const words = safe(text).split(/\s+/);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const t = cur ? cur + " " + w : w;
    if (font.widthOfTextAtSize(t, size) > max && cur) { lines.push(cur); cur = w; } else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}
function centered(page: PDFPage, text: string, y: number, font: PDFFont, size: number, color = NAVY) {
  const t = safe(text);
  const w = font.widthOfTextAtSize(t, size);
  page.drawText(t, { x: (page.getWidth() - w) / 2, y, size, font, color });
}
const logoBytes = () => Uint8Array.from(atob(LOGO_PNG.split(",")[1]), (c) => c.charCodeAt(0));

function pseudoQR(page: PDFPage, seed: string, x: number, y: number, size: number) {
  const n = 21;
  const cell = size / n;
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const finder = (cx: number, cy: number) => {
    page.drawRectangle({ x: x + cx * cell, y: y + size - (cy + 7) * cell, width: 7 * cell, height: 7 * cell, color: NAVY });
    page.drawRectangle({ x: x + (cx + 1) * cell, y: y + size - (cy + 6) * cell, width: 5 * cell, height: 5 * cell, color: rgb(1, 1, 1) });
    page.drawRectangle({ x: x + (cx + 2) * cell, y: y + size - (cy + 5) * cell, width: 3 * cell, height: 3 * cell, color: NAVY });
  };
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    const inFinder = (r < 8 && c < 8) || (r < 8 && c > 12) || (r > 12 && c < 8);
    if (inFinder) continue;
    h = (h * 1103515245 + 12345) >>> 0;
    if ((h >> 16) % 2) page.drawRectangle({ x: x + c * cell, y: y + size - (r + 1) * cell, width: cell, height: cell, color: NAVY });
  }
  finder(0, 0); finder(14, 0); finder(0, 14);
}

export async function certificatePdf(opts: { user: User; number: string; issuedAt: string; finalScore: number }) {
  const doc = await PDFDocument.create();
  doc.setTitle(`Sertifikat VBSS - ${opts.user.name}`);
  const page = doc.addPage([842, 595]);
  const W = 842, H = 595;
  const serif = await doc.embedFont(StandardFonts.TimesRomanBold);
  const serifI = await doc.embedFont(StandardFonts.TimesRomanItalic);
  const sans = await doc.embedFont(StandardFonts.Helvetica);
  const sansB = await doc.embedFont(StandardFonts.HelveticaBold);

  page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: NAVY });
  page.drawRectangle({ x: 18, y: 18, width: W - 36, height: H - 36, color: rgb(1, 1, 1) });
  page.drawRectangle({ x: 28, y: 28, width: W - 56, height: H - 56, borderColor: GOLD, borderWidth: 2.5 });
  page.drawRectangle({ x: 35, y: 35, width: W - 70, height: H - 70, borderColor: GOLD, borderWidth: 0.8 });
  // corner ornaments
  for (const [cx, cy] of [[35, 35], [W - 35, 35], [35, H - 35], [W - 35, H - 35]]) {
    page.drawCircle({ x: cx, y: cy, size: 7, color: GOLD });
    page.drawCircle({ x: cx, y: cy, size: 3, color: NAVY });
  }
  // wave band
  page.drawRectangle({ x: 35, y: 35, width: W - 70, height: 10, color: OCEAN });
  page.drawRectangle({ x: 35, y: 45, width: W - 70, height: 3, color: TEAL });

  // logo
  const logo = await doc.embedPng(logoBytes());
  page.drawImage(logo, { x: W / 2 - 34, y: H - 124, width: 68, height: 68 });
  centered(page, "GUGUS KEAMANAN LAUT KOARMADA I", H - 142, sansB, 10, OCEAN);
  centered(page, "SERTIFIKAT PELATIHAN VBSS", H - 182, serif, 32, NAVY);
  centered(page, "Visit, Board, Search, and Seizure", H - 202, serifI, 13, MUTED);
  centered(page, "Diberikan kepada", H - 240, sans, 11, INK);
  centered(page, opts.user.name, H - 282, serif, 34, NAVY);
  const lw = 340;
  page.drawLine({ start: { x: (W - lw) / 2, y: H - 292 }, end: { x: (W + lw) / 2, y: H - 292 }, thickness: 1, color: GOLD });
  centered(page, [opts.user.pangkat, `NRP ${opts.user.nrp}`, opts.user.satuan].filter(Boolean).join("  •  "), H - 312, sans, 10.5, INK);
  const body = "Telah menyelesaikan seluruh modul dan lulus Ujian Akhir Pelatihan VBSS sesuai Petunjuk Teknis VBSS KRI dengan hasil:";
  wrap(body, sans, 11, 520).forEach((l, i) => centered(page, l, H - 342 - i * 15, sans, 11, INK));
  centered(page, `NILAI AKHIR ${opts.finalScore}`, H - 390, sansB, 16, GOLD);

  // signatures
  const sig = (x: number, title: string, name: string) => {
    page.drawText(safe(title), { x: x - sans.widthOfTextAtSize(title, 9.5) / 2, y: 132, size: 9.5, font: sans, color: INK });
    page.drawLine({ start: { x: x - 90, y: 92 }, end: { x: x + 90, y: 92 }, thickness: 0.8, color: NAVY });
    page.drawText(safe(name), { x: x - sansB.widthOfTextAtSize(safe(name), 10) / 2, y: 78, size: 10, font: sansB, color: NAVY });
  };
  sig(190, "Komandan Guskamla Koarmada I", "(Nama & Pangkat)");
  sig(W - 190, "Instruktur Utama VBSS", "(Nama & Pangkat)");
  // QR + meta
  pseudoQR(page, opts.number, W / 2 - 36, 70, 72);
  centered(page, `No. ${opts.number}`, 58, sansB, 8.5, NAVY);
  centered(page, `Diterbitkan ${fmtDate(opts.issuedAt)}`, 154, sans, 9.5, MUTED);
  return doc.save();
}

export async function lessonPdf(lesson: Lesson, moduleTitle: string, source: string) {
  const doc = await PDFDocument.create();
  doc.setTitle(lesson.title);
  const sans = await doc.embedFont(StandardFonts.Helvetica);
  const sansB = await doc.embedFont(StandardFonts.HelveticaBold);
  let page = doc.addPage([595, 842]);
  let y = 842;
  page.drawRectangle({ x: 0, y: 762, width: 595, height: 80, color: NAVY });
  page.drawRectangle({ x: 0, y: 758, width: 595, height: 4, color: TEAL });
  page.drawText("GUSKAMLA KOARMADA I LEARNING  •  MATERI PELATIHAN VBSS", { x: 48, y: 812, size: 8.5, font: sansB, color: GOLD });
  page.drawText(safe(moduleTitle), { x: 48, y: 794, size: 10, font: sans, color: rgb(0.85, 0.9, 1) });
  wrap(lesson.title, sansB, 18, 500).forEach((l, i) => page.drawText(l, { x: 48, y: 772 - i * 20 + 0, size: i ? 14 : 16, font: sansB, color: rgb(1, 1, 1) }));
  y = 720;
  const write = (text: string, font = sans, size = 11, color = INK, indent = 0, gap = 6) => {
    for (const l of wrap(text, font, size, 499 - indent)) {
      if (y < 70) { page = doc.addPage([595, 842]); y = 790; }
      page.drawText(l, { x: 48 + indent, y, size, font, color });
      y -= size + 5;
    }
    y -= gap;
  };
  write(lesson.summary, sansB, 11.5, OCEAN, 0, 10);
  lesson.content.forEach((p) => write(p, sans, 11, INK, p.startsWith("•") ? 12 : 0));
  y -= 8;
  write("Poin Kunci", sansB, 12.5, NAVY, 0, 2);
  lesson.keyPoints.forEach((k) => write("•  " + k, sans, 11, INK, 8, 2));
  const pages = doc.getPages();
  pages.forEach((pg, i) => {
    pg.drawText(safe(`Sumber: ${source}  •  Halaman ${i + 1}/${pages.length}`), { x: 48, y: 36, size: 8, font: sans, color: MUTED });
  });
  return doc.save();
}

export async function tablePdf(title: string, subtitle: string, head: string[], rows: (string | number)[][], widths: number[]) {
  const doc = await PDFDocument.create();
  doc.setTitle(title);
  const sans = await doc.embedFont(StandardFonts.Helvetica);
  const sansB = await doc.embedFont(StandardFonts.HelveticaBold);
  const W = 842, H = 595;
  let page = doc.addPage([W, H]);
  let y = H;
  const header = () => {
    page.drawRectangle({ x: 0, y: H - 64, width: W, height: 64, color: NAVY });
    page.drawText(safe(title), { x: 40, y: H - 34, size: 16, font: sansB, color: rgb(1, 1, 1) });
    page.drawText(safe(subtitle), { x: 40, y: H - 52, size: 9, font: sans, color: GOLD });
    y = H - 90;
    let x = 40;
    page.drawRectangle({ x: 36, y: y - 6, width: W - 72, height: 20, color: rgb(0.93, 0.95, 0.98) });
    head.forEach((h, i) => { page.drawText(safe(h), { x, y, size: 8.5, font: sansB, color: NAVY }); x += widths[i]; });
    y -= 22;
  };
  header();
  rows.forEach((r, ri) => {
    if (y < 50) { page = doc.addPage([W, H]); header(); }
    if (ri % 2) page.drawRectangle({ x: 36, y: y - 5, width: W - 72, height: 17, color: rgb(0.97, 0.98, 0.99) });
    let x = 40;
    r.forEach((c, i) => {
      let t = safe(String(c));
      while (t.length > 3 && sans.widthOfTextAtSize(t, 8.5) > widths[i] - 8) t = t.slice(0, -2);
      page.drawText(t, { x, y, size: 8.5, font: sans, color: INK });
      x += widths[i];
    });
    y -= 17;
  });
  return doc.save();
}

export const pdfBlob = (bytes: Uint8Array) => new Blob([bytes as BlobPart], { type: "application/pdf" });
