import { useMemo, type CSSProperties } from "react";
import type { User } from "@/data/types";
import { cn, fmtDate } from "@/lib/utils";
import { LOGO_PNG } from "@/assets/logo";

/** Pseudo QR (placeholder) generated from the certificate number. */
function QRPlaceholder({ seed }: { seed: string }) {
  const cells = useMemo(() => {
    let h = 0;
    for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const out: [number, number][] = [];
    for (let r = 0; r < 21; r++) for (let c = 0; c < 21; c++) {
      if ((r < 8 && c < 8) || (r < 8 && c > 12) || (r > 12 && c < 8)) continue;
      h = (h * 1103515245 + 12345) >>> 0;
      if ((h >> 16) % 2) out.push([r, c]);
    }
    return out;
  }, [seed]);
  const F = ({ x, y }: { x: number; y: number }) => <g><rect x={x} y={y} width="7" height="7" fill="#0B1F3A" /><rect x={x + 1} y={y + 1} width="5" height="5" fill="#fff" /><rect x={x + 2} y={y + 2} width="3" height="3" fill="#0B1F3A" /></g>;
  return (
    <svg viewBox="-1 -1 23 23" className="h-full w-full" role="img" aria-label="Kode QR verifikasi (placeholder)">
      <rect x="-1" y="-1" width="23" height="23" fill="#fff" />
      {cells.map(([r, c]) => <rect key={`${r}-${c}`} x={c} y={r} width="1" height="1" fill="#0B1F3A" />)}
      <F x={0} y={0} /><F x={14} y={0} /><F x={0} y={14} />
    </svg>
  );
}

/** Landscape A4 certificate, scales with container width (cqw units). */
export function CertificateTemplate({ user, number, issuedAt, finalScore, preview = false, className }: {
  user: User; number: string; issuedAt: string; finalScore: number | string; preview?: boolean; className?: string;
}) {
  const fs = (n: number) => ({ fontSize: `${n}cqw` });
  return (
    <div className={cn("@container w-full", className)}>
      <div className="relative aspect-[842/595] w-full overflow-hidden rounded-xl bg-navy text-navy shadow-lift" style={{ padding: "2.2cqw" }}>
        <div className="relative h-full w-full overflow-hidden bg-white" style={{ backgroundImage: "radial-gradient(circle at 50% 45%, rgba(20,184,166,.07), transparent 60%), repeating-linear-gradient(45deg, rgba(11,31,58,.018) 0 2px, transparent 2px 12px)" }}>
          <div className="absolute border-gold" style={{ inset: "1.2cqw", borderWidth: "0.3cqw" }} />
          <div className="absolute border-gold/70" style={{ inset: "2cqw", borderWidth: "0.1cqw" }} />
          {[["left", "top"], ["right", "top"], ["left", "bottom"], ["right", "bottom"]].map(([x, y]) => (
            <span key={x + y} className="absolute rounded-full bg-gold" style={{ [x]: "0.7cqw", [y]: "0.7cqw", width: "2cqw", height: "2cqw", boxShadow: "inset 0 0 0 0.6cqw #D4A017, inset 0 0 0 1cqw #0B1F3A" } as CSSProperties} />
          ))}
          <div className="absolute inset-x-[2cqw] bottom-[2cqw] h-[1.1cqw] bg-gradient-to-r from-ocean via-teal to-ocean" />

          <div className="relative flex h-full flex-col items-center text-center" style={{ padding: "3.4cqw 6cqw 3cqw" }}>
            <img src={LOGO_PNG} alt="Lambang Guskamla Koarmada I" style={{ width: "7.5cqw", height: "7.5cqw" }} />
                        <p className="font-semibold tracking-[0.12em] text-ocean" style={{ ...fs(1.25), marginTop: "0.8cqw" }}>GUGUS KEAMANAN LAUT KOARMADA I</p>
            <h2 className="font-heading font-bold tracking-wide text-navy" style={{ ...fs(4), marginTop: "1.2cqw", lineHeight: 1.05 }}>SERTIFIKAT PELATIHAN VBSS</h2>
            <p className="italic text-slate-500" style={fs(1.5)}>Visit, Board, Search, and Seizure</p>
            <p className="text-slate-600" style={{ ...fs(1.35), marginTop: "2cqw" }}>Diberikan kepada</p>
            <p className="font-heading font-bold text-navy" style={{ ...fs(4.2), lineHeight: 1.15 }}>{user.name}</p>
            <div className="bg-gold" style={{ width: "40cqw", height: "0.15cqw", marginTop: "0.4cqw" }} />
            <p className="text-slate-600" style={{ ...fs(1.3), marginTop: "0.8cqw" }}>{[user.pangkat, `NRP ${user.nrp}`, user.satuan].filter(Boolean).join(" · ")}</p>
            <p className="max-w-[70cqw] text-slate-600" style={{ ...fs(1.3), marginTop: "1.2cqw" }}>Telah menyelesaikan seluruh modul dan lulus Ujian Akhir Pelatihan VBSS sesuai Petunjuk Teknis VBSS KRI dengan nilai akhir</p>
            <p className="font-heading font-bold text-gold-700" style={{ ...fs(2.6), marginTop: "0.4cqw" }}>{finalScore}</p>

            <div className="mt-auto grid w-full grid-cols-3 items-end">
              <div className="text-center"><p className="text-slate-600" style={fs(1.1)}>Komandan Guskamla Koarmada I</p><div className="mx-auto border-b border-navy" style={{ width: "20cqw", height: "4.5cqw" }} /><p className="font-bold" style={{ ...fs(1.15), marginTop: "0.4cqw" }}>(Nama & Pangkat)</p></div>
              <div className="flex flex-col items-center">
                <div style={{ width: "8.5cqw", height: "8.5cqw" }}><QRPlaceholder seed={number} /></div>
                <p className="font-semibold" style={{ ...fs(0.95), marginTop: "0.4cqw" }}>No. {number}</p>
                <p className="text-slate-500" style={fs(0.9)}>{fmtDate(issuedAt)}</p>
              </div>
              <div className="text-center"><p className="text-slate-600" style={fs(1.1)}>Instruktur Utama VBSS</p><div className="mx-auto border-b border-navy" style={{ width: "20cqw", height: "4.5cqw" }} /><p className="font-bold" style={{ ...fs(1.15), marginTop: "0.4cqw" }}>(Nama & Pangkat)</p></div>
            </div>
          </div>
          {preview && <div className="pointer-events-none absolute inset-0 grid place-items-center"><span className="-rotate-12 rounded-xl border-gold/60 font-heading font-bold text-gold/40" style={{ ...fs(9), borderWidth: "0.5cqw", padding: "0 3cqw" }}>CONTOH</span></div>}
        </div>
      </div>
    </div>
  );
}
