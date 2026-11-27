import type { ReactNode } from "react";
import { LuChevronRight, LuClock, LuBookOpen, LuLock, LuCircleCheck } from "react-icons/lu";
import type { Module } from "@/data/types";
import { navigate } from "@/lib/router";
import { cn, fmtMinutes } from "@/lib/utils";
import type { ModuleStatus } from "@/lib/progress";
import { EmptyArt, NavalArt } from "./Art";
import { Badge, Card, Progress } from "./ui/primitives";

export function PageHeader({ title, desc, crumbs, action }: { title: ReactNode; desc?: ReactNode; crumbs?: { label: string; href?: string }[]; action?: ReactNode }) {
  return (
    <div className="mb-6 animate-fade-up">
      {crumbs && <Breadcrumbs items={crumbs} />}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-balance sm:text-[28px]">{title}</h1>
          {desc && <p className="mt-1 max-w-2xl text-[15px] text-muted-foreground">{desc}</p>}
        </div>
        {action}
      </div>
    </div>
  );
}

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-2">
      <ol className="flex flex-wrap items-center gap-1 text-[13px] text-muted-foreground">
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-1 min-w-0">
            {i > 0 && <LuChevronRight className="size-3.5 shrink-0 opacity-60" />}
            {it.href ? (
              <a href={`#${it.href}`} className="truncate hover:text-foreground hover:underline">{it.label}</a>
            ) : (
              <span aria-current="page" className="truncate font-medium text-foreground">{it.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function StatCard({ icon, label, value, hint, tone = "ocean", delay = 0 }: { icon: ReactNode; label: string; value: ReactNode; hint?: ReactNode; tone?: "ocean" | "teal" | "gold" | "navy"; delay?: number }) {
  const tones = {
    ocean: "bg-ocean/10 text-ocean dark:bg-ocean/25 dark:text-blue-200",
    teal: "bg-teal/12 text-teal-600 dark:bg-teal/20 dark:text-teal",
    gold: "bg-gold/15 text-gold-700 dark:bg-gold/20 dark:text-gold-300",
    navy: "bg-navy/8 text-navy dark:bg-white/10 dark:text-white",
  };
  return (
    <Card className="group p-4 transition hover:-translate-y-0.5 hover:shadow-lift sm:p-5 animate-fade-up" style={{ animationDelay: `${delay}ms` }}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-[13px] font-medium text-muted-foreground">{label}</p>
        <span className={cn("grid size-9 shrink-0 place-items-center rounded-xl [&_svg]:size-[18px]", tones[tone])}>{icon}</span>
      </div>
      <p className="mt-2 font-heading text-[26px] leading-none font-bold tabular-nums sm:text-3xl">{value}</p>
      {hint && <p className="mt-2 text-xs text-muted-foreground">{hint}</p>}
    </Card>
  );
}

const statusTone: Record<ModuleStatus, "default" | "ocean" | "green"> = { "Belum Mulai": "default", "Sedang Berjalan": "ocean", Selesai: "green" };

export function ModuleCard({ module, lessons, duration, pct, status, locked, delay = 0 }: { module: Module; lessons: number; duration: number; pct: number; status: ModuleStatus; locked: boolean; delay?: number }) {
  const ship = (["frigate", "cargo", "frigate", "frigate", "cargo", "fishing", "tanker"] as const)[(module.order - 1) % 7];
  return (
    <Card className={cn("group flex flex-col overflow-hidden transition duration-300 animate-fade-up", locked ? "opacity-90" : "hover:-translate-y-1 hover:shadow-lift")} style={{ animationDelay: `${delay}ms` }}>
      <button disabled={locked} onClick={() => navigate(`modul-${module.id}`)} className="relative text-left cursor-pointer disabled:cursor-not-allowed" aria-label={`${locked ? "Terkunci: " : "Buka "}Modul ${module.order} ${module.title}`}>
        <NavalArt theme={module.cover} ship={ship} label={`Sampul Modul ${module.order}`} className="aspect-[16/8] w-full transition duration-500 group-hover:scale-[1.03]" />
        <span className="absolute top-3 right-3 rounded-full bg-gold px-2.5 py-0.5 text-xs font-bold text-navy shadow">Modul {module.order}</span>
        {locked && (
          <div className="absolute inset-0 grid place-items-center bg-navy/55 backdrop-blur-[2px]">
            <div className="flex flex-col items-center gap-1 text-white">
              <LuLock className="size-7" />
              <span className="text-xs font-semibold">Lulus kuis Modul {module.order - 1} untuk membuka</span>
            </div>
          </div>
        )}
      </button>
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <Badge tone={locked ? "default" : statusTone[status]}>{locked ? <><LuLock /> Terkunci</> : status === "Selesai" ? <><LuCircleCheck /> Selesai</> : status}</Badge>
          <span className="text-xs text-muted-foreground">{module.bab}</span>
        </div>
        <h3 className="text-[17px] leading-snug font-semibold text-balance">{module.title}</h3>
        <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">{module.description}</p>
        <div className="mt-auto pt-4">
          <div className="mb-2 flex items-center gap-4 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1"><LuClock className="size-3.5" />{fmtMinutes(duration)}</span>
            <span className="inline-flex items-center gap-1"><LuBookOpen className="size-3.5" />{lessons} materi + kuis</span>
            <span className="ml-auto font-semibold text-foreground tabular-nums">{pct}%</span>
          </div>
          <Progress value={pct} label={`Progres modul ${module.order}`} />
        </div>
      </div>
    </Card>
  );
}

export function EmptyState({ title, desc, action, className }: { title: string; desc?: string; action?: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col items-center justify-center rounded-2xl border border-dashed border-border px-6 py-12 text-center", className)}>
      <EmptyArt className="mb-3 h-28 w-40 text-foreground" />
      <p className="font-heading text-base font-semibold">{title}</p>
      {desc && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{desc}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="space-y-5" aria-label="Memuat" role="status">
      <div className="skeleton h-8 w-64 rounded-xl" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{Array.from({ length: 4 }, (_, i) => <div key={i} className="skeleton h-28 rounded-2xl" />)}</div>
      <div className="grid gap-4 lg:grid-cols-3"><div className="skeleton h-72 rounded-2xl lg:col-span-2" /><div className="skeleton h-72 rounded-2xl" /></div>
    </div>
  );
}

export const priorityTone = { tinggi: "red", sedang: "gold", rendah: "teal" } as const;
export const kindTone = { teori: "ocean", praktik: "teal", ujian: "gold" } as const;
export const kindLabel = { teori: "Teori", praktik: "Praktik", ujian: "Ujian" } as const;
