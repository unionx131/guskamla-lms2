/**
 * Daftar Admin / Instruktur ada di file  src/config/akses.json
 * Cara termudah mengubahnya: jalankan  npm run akses  di terminal VS Code.
 */
import daftar from "./akses.json";

export interface StaffAccess {
  nrp: string;
  peran: "admin" | "instruktur";
  keterangan?: string;
  codeHash: string;
}

export const STAFF_ACCESS = daftar as StaffAccess[];

export const staffEntry = (role: string, nrp: string) => STAFF_ACCESS.find((s) => s.peran === role && s.nrp === nrp.trim());

export async function sha256(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text.trim()));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
