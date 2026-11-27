import { useId } from "react";
import { LOGO_PNG } from "@/assets/logo";
import { LuAnchor, LuClipboardList, LuFileSearch, LuGavel, LuPackageCheck, LuRadio, LuShieldCheck } from "react-icons/lu";
import type { CoverTheme } from "@/data/types";
import { cn } from "@/lib/utils";

/** Lambang resmi Guskamla Koarmada I. */
export function Logo({ compact = false, className, light = false, big = false }: { compact?: boolean; className?: string; light?: boolean; big?: boolean }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <img src={LOGO_PNG} alt="Lambang Guskamla Koarmada I" className={cn(big ? "size-16" : "size-11", "shrink-0 drop-shadow-[0_2px_6px_rgba(0,0,0,.25)]")} />
      {!compact && (
        <div className="leading-tight">
          <p className={cn("font-heading font-bold tracking-wide", big ? "text-lg" : "text-[15px]", light ? "text-white" : "text-navy dark:text-white")}>GUSKAMLA I</p>
          <p className={cn("text-[11px] font-medium", light ? "text-white/70" : "text-muted-foreground")}>Koarmada I Learning</p>
        </div>
      )}
    </div>
  );
}

const themeIcon: Record<CoverTheme, typeof LuAnchor> = { law: LuGavel, plan: LuClipboardList, approach: LuRadio, board: LuShieldCheck, search: LuFileSearch, seize: LuPackageCheck, report: LuAnchor };
const themeSky: Record<CoverTheme, [string, string]> = {
  law: ["#0B1F3A", "#1E4FA3"], plan: ["#0E2747", "#14B8A6"], approach: ["#123a6b", "#3fa9c9"], board: ["#0B1F3A", "#0d9488"],
  search: ["#162a4d", "#4f7fd0"], seize: ["#0B1F3A", "#7a5c12"], report: ["#0E2747", "#1E4FA3"],
};

/** Inline SVG naval scene used as a placeholder image (works offline, no external requests). */
export function NavalArt({ theme = "law", className, label, showIcon = true, ship = "frigate" }: {
  theme?: CoverTheme; className?: string; label: string; showIcon?: boolean; ship?: "frigate" | "cargo" | "fishing" | "tanker";
}) {
  const id = useId().replace(/:/g, "");
  const [a, b] = themeSky[theme];
  const Icon = themeIcon[theme];
  return (
    <div className={cn("relative overflow-hidden", className)}>
      <svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" role="img" aria-label={label}>
        <defs>
          <linearGradient id={`s${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>
          <linearGradient id={`w${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#14B8A6" stopOpacity=".55" /><stop offset="1" stopColor="#0B1F3A" stopOpacity=".95" /></linearGradient>
          <radialGradient id={`g${id}`} cx=".78" cy=".22" r=".5"><stop offset="0" stopColor="#D4A017" stopOpacity=".55" /><stop offset="1" stopColor="#D4A017" stopOpacity="0" /></radialGradient>
        </defs>
        <rect width="400" height="220" fill={`url(#s${id})`} />
        <rect width="400" height="220" fill={`url(#g${id})`} />
        <circle cx="312" cy="48" r="16" fill="#F1D27A" opacity=".85" />
        <g opacity=".18" stroke="#fff" strokeWidth=".6">{Array.from({ length: 7 }, (_, i) => <line key={i} x1="0" x2="400" y1={18 + i * 14} y2={18 + i * 14} />)}</g>
        <Ship kind={ship} />
        <path d="M0 150 C40 142 70 158 110 150 S180 142 220 150 S300 158 340 150 S390 144 400 148 V220 H0Z" fill={`url(#w${id})`} />
        <g className="animate-wave"><path d="M-20 170 C20 164 50 176 90 170 S160 162 200 170 S280 178 320 170 S400 164 440 170 V220 H-20Z" fill="#0B1F3A" opacity=".55" /></g>
        <path d="M0 196 C50 190 90 202 140 196 S230 188 280 196 S360 204 400 196 V220 H0Z" fill="#0B1F3A" opacity=".8" />
      </svg>
      {showIcon && (
        <div className="glass absolute top-3 left-3 grid size-10 place-items-center rounded-xl text-white"><Icon className="size-5" /></div>
      )}
    </div>
  );
}

function Ship({ kind }: { kind: "frigate" | "cargo" | "fishing" | "tanker" }) {
  const c = "#06142a";
  if (kind === "cargo") return (
    <g fill={c}>
      <path d="M70 150 L330 150 L345 132 L60 132 Z" />
      {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={96 + i * 30} y={112 - (i % 2) * 8} width="27" height={20 + (i % 2) * 8} rx="1" fill={["#1E4FA3", "#0d9488", "#7a5c12"][i % 3]} opacity=".9" />)}
      <rect x="290" y="96" width="30" height="36" /><rect x="298" y="84" width="14" height="12" /><rect x="304" y="70" width="3" height="14" />
    </g>
  );
  if (kind === "fishing") return (
    <g fill={c}>
      <path d="M130 150 L280 150 L292 134 L124 134 Z" /><rect x="220" y="112" width="40" height="22" rx="2" /><rect x="168" y="80" width="3" height="54" />
      <path d="M171 82 L240 112" stroke={c} strokeWidth="1.5" /><path d="M171 82 L132 132" stroke={c} strokeWidth="1.2" />
    </g>
  );
  if (kind === "tanker") return (
    <g fill={c}>
      <path d="M60 150 L340 150 L352 132 L56 132 Z" /><rect x="80" y="124" width="200" height="8" rx="2" />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={100 + i * 42} y="118" width="26" height="6" rx="3" />)}
      <rect x="296" y="98" width="34" height="34" /><rect x="306" y="84" width="12" height="14" />
    </g>
  );
  return (
    <g fill={c}>
      <path d="M50 150 L350 150 L372 128 L60 132 Z" />
      <rect x="150" y="108" width="90" height="24" rx="2" /><rect x="180" y="90" width="44" height="18" rx="2" />
      <rect x="198" y="58" width="3" height="32" /><rect x="188" y="66" width="24" height="3" />
      <rect x="252" y="118" width="40" height="14" rx="2" /><rect x="292" y="122" width="26" height="3" />
      <rect x="100" y="120" width="40" height="12" rx="2" />
      <path d="M318 146 L340 146 L344 141 L322 141Z" fill="#0d9488" />
    </g>
  );
}

/** Empty-state illustration */
export function EmptyArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 140" className={className} role="img" aria-label="Ilustrasi kosong">
      <ellipse cx="100" cy="122" rx="70" ry="8" fill="currentColor" opacity=".08" />
      <path d="M30 100 C55 92 75 106 100 100 S145 92 170 100" stroke="#14B8A6" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".6" />
      <path d="M62 96 L138 96 L130 108 L70 108 Z" fill="#1E4FA3" />
      <rect x="92" y="58" width="3" height="38" fill="#0B1F3A" />
      <path d="M95 60 L128 82 L95 82 Z" fill="#D4A017" />
      <path d="M92 64 L66 86 L92 86 Z" fill="#14B8A6" opacity=".8" />
      <circle cx="152" cy="34" r="10" fill="#D4A017" opacity=".35" />
      <path d="M40 40 l4 4 m0 -4 l-4 4 M160 64 l3 3 m0 -3 l-3 3" stroke="currentColor" opacity=".3" strokeWidth="1.5" />
    </svg>
  );
}

export function Avatar({ name, src, className }: { name: string; src?: string; className?: string }) {
  const ini = name.split(" ").filter((w) => /^[A-Z]/.test(w) && !/^(Serda|Serka|Sertu|Serma|Kopda|Koptu|Kopka|Letda|Lettu|Kapten|Mayor|Kelasi|Laut|Mar)$/.test(w)).slice(0, 2).map((w) => w[0]).join("") || name.slice(0, 2).toUpperCase();
  return src ? (
    <img src={src} alt={`Foto ${name}`} className={cn("rounded-full object-cover", className)} />
  ) : (
    <div aria-hidden className={cn("grid place-items-center rounded-full bg-naval font-heading font-semibold text-white", className)}>{ini}</div>
  );
}
