import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

function useSize<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [size, set] = useState({ w: 0, h: 0 });
  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(([e]) => set({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, size] as const;
}

/** Horizontal bars as HTML rows — crisp at any width. */
export function HBarChart({ data, max = 100, suffix = "%", target }: { data: { label: string; short?: string; value: number; hint?: string }[]; max?: number; suffix?: string; target?: number }) {
  return (
    <div className="space-y-3">
      {data.map((d) => (
        <div key={d.label} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5">
          <p className="truncate text-sm font-medium" title={d.label}>{d.label}</p>
          <p className="text-right text-sm font-semibold tabular-nums">{d.value}{suffix}</p>
          <div className="relative col-span-2 h-2.5 overflow-hidden rounded-full bg-muted">
            <div className={cn("h-full rounded-full transition-[width] duration-700", d.value >= (target ?? 101) ? "bg-teal" : "bg-naval")} style={{ width: `${(d.value / max) * 100}%` }} title={d.hint} />
            {target !== undefined && <div className="absolute inset-y-0 w-0.5 bg-gold" style={{ left: `${(target / max) * 100}%` }} aria-hidden />}
          </div>
        </div>
      ))}
    </div>
  );
}

/** Vertical column chart (SVG, measured at real pixel size). */
export function ColumnChart({ data, max = 100, height = 240, target, suffix = "" }: { data: { label: string; value: number; full?: string }[]; max?: number; height?: number; target?: number; suffix?: string }) {
  const [ref, { w }] = useSize<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const pad = { l: 32, r: 8, t: 16, b: 28 };
  const iw = Math.max(0, w - pad.l - pad.r), ih = height - pad.t - pad.b;
  const bw = data.length ? Math.min(44, (iw / data.length) * 0.6) : 0;
  const y = (v: number) => pad.t + ih - (v / max) * ih;
  return (
    <div ref={ref} className="relative w-full" style={{ height }}>
      {w > 0 && (
        <svg width={w} height={height} className="overflow-visible text-muted-foreground" role="img" aria-label="Grafik kolom">
          {[0, 25, 50, 75, 100].filter((t) => t <= max).map((t) => (
            <g key={t}>
              <line x1={pad.l} x2={w - pad.r} y1={y(t)} y2={y(t)} stroke="currentColor" opacity=".15" />
              {w > 360 && <text x={pad.l - 6} y={y(t) + 4} fontSize="11" textAnchor="end" fill="currentColor">{t}</text>}
            </g>
          ))}
          {target !== undefined && <line x1={pad.l} x2={w - pad.r} y1={y(target)} y2={y(target)} stroke="#D4A017" strokeDasharray="4 4" strokeWidth="1.5" />}
          {data.map((d, i) => {
            const cx = pad.l + (iw / data.length) * (i + 0.5);
            return (
              <g key={d.label} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
                <rect x={cx - (iw / data.length) / 2} y={pad.t} width={iw / data.length} height={ih} fill="transparent" />
                <rect x={cx - bw / 2} y={y(d.value)} width={bw} height={Math.max(0, pad.t + ih - y(d.value))} rx="6" fill={hover === i ? "#14B8A6" : "#1E4FA3"} className="transition-colors" />
                <text x={cx} y={height - 8} fontSize="11" textAnchor="middle" fill="currentColor">{d.label}</text>
              </g>
            );
          })}
        </svg>
      )}
      {hover !== null && data[hover] && (
        <div className="pointer-events-none absolute -top-2 rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs shadow-soft" style={{ left: Math.min(w - 150, Math.max(0, pad.l + (iw / data.length) * (hover + 0.5) - 60)) }}>
          <p className="font-semibold">{data[hover].full ?? data[hover].label}</p>
          <p className="text-muted-foreground">{data[hover].value}{suffix}</p>
        </div>
      )}
    </div>
  );
}

/** Area/line chart for trends. */
export function AreaChart({ data, max = 100, height = 220, suffix = "" }: { data: { label: string; value: number }[]; max?: number; height?: number; suffix?: string }) {
  const [ref, { w }] = useSize<HTMLDivElement>();
  const pad = { l: 30, r: 12, t: 14, b: 26 };
  const iw = Math.max(0, w - pad.l - pad.r), ih = height - pad.t - pad.b;
  const x = (i: number) => pad.l + (data.length > 1 ? (iw * i) / (data.length - 1) : iw / 2);
  const y = (v: number) => pad.t + ih - (v / max) * ih;
  const line = data.map((d, i) => `${i ? "L" : "M"}${x(i)},${y(d.value)}`).join(" ");
  const step = Math.ceil(data.length / Math.max(1, Math.floor(iw / 56)));
  return (
    <div ref={ref} className="w-full" style={{ height }}>
      {w > 0 && data.length > 0 && (
        <svg width={w} height={height} className="text-muted-foreground" role="img" aria-label="Grafik tren">
          <defs><linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#14B8A6" stopOpacity=".35" /><stop offset="1" stopColor="#14B8A6" stopOpacity="0" /></linearGradient></defs>
          {[0, 50, 100].map((t) => <g key={t}><line x1={pad.l} x2={w - pad.r} y1={y(t)} y2={y(t)} stroke="currentColor" opacity=".15" /><text x={pad.l - 6} y={y(t) + 4} fontSize="11" textAnchor="end" fill="currentColor">{t}</text></g>)}
          <path d={`${line} L${x(data.length - 1)},${pad.t + ih} L${x(0)},${pad.t + ih} Z`} fill="url(#areaFill)" />
          <path d={line} fill="none" stroke="#1E4FA3" strokeWidth="2.5" strokeLinejoin="round" className="dark:stroke-[#4f7fd0]" />
          {data.map((d, i) => (
            <g key={i}>
              <circle cx={x(i)} cy={y(d.value)} r="4" fill="#fff" stroke="#14B8A6" strokeWidth="2"><title>{`${d.label}: ${d.value}${suffix}`}</title></circle>
              {i % step === 0 && <text x={x(i)} y={height - 6} fontSize="11" textAnchor="middle" fill="currentColor">{d.label}</text>}
            </g>
          ))}
        </svg>
      )}
    </div>
  );
}

export function Donut({ value, size = 132, label, sub }: { value: number; size?: number; label?: string; sub?: string }) {
  const r = 52, c = 2 * Math.PI * r;
  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg viewBox="0 0 120 120" width={size} height={size} className="-rotate-90" role="img" aria-label={`${label ?? "Nilai"} ${value}%`}>
        <defs><linearGradient id="donutG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#1E4FA3" /><stop offset="1" stopColor="#14B8A6" /></linearGradient></defs>
        <circle cx="60" cy="60" r={r} fill="none" stroke="currentColor" strokeWidth="12" className="text-muted" />
        <circle cx="60" cy="60" r={r} fill="none" stroke="url(#donutG)" strokeWidth="12" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - value / 100)} className="transition-[stroke-dashoffset] duration-1000" />
      </svg>
      <div className="absolute text-center">
        <p className="font-heading text-2xl font-bold tabular-nums">{value}%</p>
        {sub && <p className="text-[11px] text-muted-foreground">{sub}</p>}
      </div>
    </div>
  );
}
