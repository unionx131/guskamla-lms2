import { forwardRef, type HTMLAttributes, type InputHTMLAttributes, type LabelHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

/* ───────── Card */
export function Card({ className, ...p }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-2xl border border-border bg-card text-card-foreground shadow-soft", className)} {...p} />;
}
export function CardHeader({ title, desc, action, className }: { title: ReactNode; desc?: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-start justify-between gap-3 p-5 pb-0", className)}>
      <div className="min-w-0">
        <h3 className="text-base font-semibold">{title}</h3>
        {desc && <p className="mt-0.5 text-sm text-muted-foreground">{desc}</p>}
      </div>
      {action}
    </div>
  );
}

/* ───────── Badge */
const badgeTones = {
  default: "bg-muted text-muted-foreground",
  ocean: "bg-ocean/10 text-ocean dark:bg-ocean/25 dark:text-blue-200",
  teal: "bg-teal/12 text-teal-600 dark:bg-teal/20 dark:text-teal",
  gold: "bg-gold/15 text-gold-700 dark:bg-gold/20 dark:text-gold-300",
  red: "bg-red-500/10 text-red-700 dark:bg-red-500/20 dark:text-red-300",
  green: "bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
  navy: "bg-navy text-white dark:bg-white/10",
} as const;
export type BadgeTone = keyof typeof badgeTones;
export function Badge({ tone = "default", className, ...p }: HTMLAttributes<HTMLSpanElement> & { tone?: BadgeTone }) {
  return <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap [&_svg]:size-3.5", badgeTones[tone], className)} {...p} />;
}

/* ───────── Progress */
export function Progress({ value, className, tone = "naval", label }: { value: number; className?: string; tone?: "naval" | "gold" | "teal"; label?: string }) {
  const v = Math.max(0, Math.min(100, value));
  const bar = tone === "gold" ? "bg-gold" : tone === "teal" ? "bg-teal" : "bg-naval";
  return (
    <div role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} aria-label={label ?? "Progres"} className={cn("h-2 w-full overflow-hidden rounded-full bg-muted", className)}>
      <div className={cn("h-full rounded-full transition-[width] duration-700 ease-out", bar)} style={{ width: `${v}%` }} />
    </div>
  );
}

/* ───────── Form controls */
const field = "w-full rounded-xl border border-input bg-card px-3.5 text-base sm:text-sm text-foreground placeholder:text-muted-foreground/70 transition focus:border-ocean focus:ring-2 focus:ring-ocean/20 focus:outline-none dark:focus:border-teal dark:focus:ring-teal/20";
export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(({ className, ...p }, ref) => (
  <input ref={ref} className={cn(field, "h-11", className)} {...p} />
));
Input.displayName = "Input";
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(({ className, ...p }, ref) => (
  <textarea ref={ref} className={cn(field, "min-h-24 py-2.5", className)} {...p} />
));
Textarea.displayName = "Textarea";
export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(({ className, ...p }, ref) => (
  <select ref={ref} className={cn(field, "h-11 cursor-pointer pr-8", className)} {...p} />
));
Select.displayName = "Select";
export function Label({ className, ...p }: LabelHTMLAttributes<HTMLLabelElement>) {
  return <label className={cn("mb-1.5 block text-sm font-medium", className)} {...p} />;
}
export function Field({ label, htmlFor, children, hint, className }: { label: string; htmlFor: string; children: ReactNode; hint?: string; className?: string }) {
  return (
    <div className={className}>
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

/* ───────── Skeleton */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton rounded-xl", className)} aria-hidden />;
}

/* ───────── Tabs (controlled) */
export function Tabs<T extends string>({ value, onChange, items, className }: { value: T; onChange(v: T): void; items: { value: T; label: ReactNode }[]; className?: string }) {
  return (
    <div role="tablist" className={cn("inline-flex max-w-full gap-1 overflow-x-auto rounded-xl bg-muted p-1 scrollbar-thin", className)}>
      {items.map((it) => (
        <button
          key={it.value}
          role="tab"
          aria-selected={value === it.value}
          onClick={() => onChange(it.value)}
          className={cn("inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-3.5 text-sm font-medium transition cursor-pointer [&_svg]:size-4",
            value === it.value ? "bg-card text-foreground shadow-soft" : "text-muted-foreground hover:text-foreground")}
        >
          {it.label}
        </button>
      ))}
    </div>
  );
}

/* ───────── Switch */
export function Switch({ checked, onChange, label, id }: { checked: boolean; onChange(v: boolean): void; label: string; id?: string }) {
  return (
    <button id={id} role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}
      className={cn("relative h-6 w-11 shrink-0 rounded-full transition cursor-pointer", checked ? "bg-teal" : "bg-input")}>
      <span className={cn("absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-transform", checked && "translate-x-5")} />
    </button>
  );
}
