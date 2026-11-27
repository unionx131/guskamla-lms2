import { useMemo, useState } from "react";
import { LuCalendarDays, LuChevronLeft, LuChevronRight, LuClock, LuList, LuMapPin, LuUser } from "react-icons/lu";
import { EmptyState, PageHeader, kindLabel, kindTone } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Badge, Card, Tabs } from "@/components/ui/primitives";
import type { ScheduleItem, SessionKind } from "@/data/types";
import { useApp } from "@/lib/store";
import { cn, fmtDate, HARI, monthName, parseDate, todayISO } from "@/lib/utils";

const dot = { teori: "bg-ocean", praktik: "bg-teal", ujian: "bg-gold" } as const;
const chip = { teori: "bg-ocean/12 text-ocean dark:bg-ocean/30 dark:text-blue-100", praktik: "bg-teal/15 text-teal-600 dark:bg-teal/20 dark:text-teal", ujian: "bg-gold/18 text-gold-700 dark:bg-gold/20 dark:text-gold-300" } as const;
const iso = (y: number, m: number, d: number) => `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

export default function SchedulePage() {
  const { content } = useApp();
  const today = todayISO();
  const t = parseDate(today);
  const [ym, setYm] = useState({ y: t.getFullYear(), m: t.getMonth() });
  const [sel, setSel] = useState(today);
  const [view, setView] = useState<"kalender" | "daftar">("kalender");
  const [kinds, setKinds] = useState<SessionKind[]>(["teori", "praktik", "ujian"]);
  const items = useMemo(() => content.schedule.filter((s) => kinds.includes(s.kind)).sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start)), [content.schedule, kinds]);
  const byDate = useMemo(() => {
    const m = new Map<string, ScheduleItem[]>();
    items.forEach((s) => m.set(s.date, [...(m.get(s.date) ?? []), s]));
    return m;
  }, [items]);
  const first = new Date(ym.y, ym.m, 1);
  const startPad = (first.getDay() + 6) % 7; // Monday first
  const days = new Date(ym.y, ym.m + 1, 0).getDate();
  const cells = Array.from({ length: Math.ceil((startPad + days) / 7) * 7 }, (_, i) => i - startPad + 1);
  const move = (d: number) => setYm(({ y, m }) => { const n = new Date(y, m + d, 1); return { y: n.getFullYear(), m: n.getMonth() }; });
  const selItems = byDate.get(sel) ?? [];
  const toggleKind = (k: SessionKind) => setKinds((ks) => (ks.includes(k) ? ks.filter((x) => x !== k) : [...ks, k]));

  return (
    <>
      <PageHeader title="Jadwal Latihan" desc="Sesi teori, praktik, dan ujian Pelatihan VBSS." crumbs={[{ label: "Beranda", href: "beranda" }, { label: "Jadwal Latihan" }]}
        action={<Tabs value={view} onChange={setView} items={[{ value: "kalender", label: <><LuCalendarDays />Kalender</> }, { value: "daftar", label: <><LuList />Daftar</> }]} />} />
      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Filter jenis sesi">
        {(["teori", "praktik", "ujian"] as SessionKind[]).map((k) => (
          <button key={k} onClick={() => toggleKind(k)} aria-pressed={kinds.includes(k)} className={cn("inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-sm font-medium transition cursor-pointer", kinds.includes(k) ? "border-transparent " + chip[k] : "border-border text-muted-foreground")}>
            <span className={cn("size-2.5 rounded-full", dot[k])} />{kindLabel[k]}
          </button>
        ))}
      </div>
      {view === "kalender" ? (
        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <Card className="p-3 sm:p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-heading text-lg font-semibold">{monthName(ym.m)} {ym.y}</h2>
              <div className="flex gap-1">
                <Button size="icon" variant="ghost" onClick={() => move(-1)} aria-label="Bulan sebelumnya"><LuChevronLeft /></Button>
                <Button size="sm" variant="outline" onClick={() => { setYm({ y: t.getFullYear(), m: t.getMonth() }); setSel(today); }}>Hari ini</Button>
                <Button size="icon" variant="ghost" onClick={() => move(1)} aria-label="Bulan berikutnya"><LuChevronRight /></Button>
              </div>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-muted-foreground">
              {["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map((d) => <div key={d} className="py-1.5">{d}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-1" role="grid">
              {cells.map((d, i) => {
                if (d < 1 || d > days) return <div key={i} className="aspect-square sm:aspect-auto sm:h-24" />;
                const key = iso(ym.y, ym.m, d);
                const ev = byDate.get(key) ?? [];
                return (
                  <button key={i} role="gridcell" aria-selected={sel === key} aria-label={`${d} ${monthName(ym.m)}${ev.length ? `, ${ev.length} sesi` : ""}`} onClick={() => setSel(key)}
                    className={cn("flex aspect-square flex-col items-center gap-1 rounded-xl border p-1 text-left transition cursor-pointer sm:aspect-auto sm:h-24 sm:items-stretch sm:p-1.5",
                      sel === key ? "border-ocean bg-ocean/5 dark:border-teal dark:bg-teal/10" : "border-transparent hover:bg-muted")}>
                    <span className={cn("grid size-6 place-items-center rounded-full text-xs font-semibold sm:text-[13px]", key === today && "bg-gold text-navy")}>{d}</span>
                    <span className="hidden flex-col gap-0.5 overflow-hidden sm:flex">
                      {ev.slice(0, 2).map((e) => <span key={e.id} className={cn("truncate rounded-md px-1.5 py-0.5 text-[10.5px] font-medium", chip[e.kind])}>{e.title.replace(/^(Teori|Praktik):\s*/, "")}</span>)}
                      {ev.length > 2 && <span className="text-[10px] text-muted-foreground">+{ev.length - 2} lagi</span>}
                    </span>
                    <span className="flex gap-0.5 sm:hidden">{ev.slice(0, 3).map((e) => <span key={e.id} className={cn("size-1.5 rounded-full", dot[e.kind])} />)}</span>
                  </button>
                );
              })}
            </div>
          </Card>
          <Card className="h-fit p-5">
            <p className="text-xs font-semibold text-muted-foreground">{HARI[parseDate(sel).getDay()]}</p>
            <h2 className="font-heading text-lg font-semibold">{fmtDate(sel)}</h2>
            <div className="mt-4 space-y-3">
              {selItems.length === 0 ? <p className="rounded-xl bg-muted p-4 text-sm text-muted-foreground">Tidak ada sesi pada tanggal ini.</p> : selItems.map((s) => <SessionCard key={s.id} s={s} />)}
            </div>
          </Card>
        </div>
      ) : items.length === 0 ? <EmptyState title="Tidak ada jadwal" desc="Ubah filter jenis sesi untuk menampilkan jadwal." /> : (
        <div className="space-y-3">
          {items.map((s) => {
            const d = parseDate(s.date);
            return (
              <Card key={s.id} className={cn("flex gap-4 p-4", s.date < today && "opacity-60")}>
                <div className="grid w-16 shrink-0 place-items-center rounded-xl bg-muted py-2 text-center leading-tight">
                  <span className="text-xs font-semibold text-muted-foreground">{HARI[d.getDay()].slice(0, 3)}</span>
                  <span className="font-heading text-2xl font-bold">{d.getDate()}</span>
                  <span className="text-xs text-muted-foreground">{monthName(d.getMonth()).slice(0, 3)}</span>
                </div>
                <div className="min-w-0 flex-1"><SessionCard s={s} bare /></div>
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}

function SessionCard({ s, bare = false }: { s: ScheduleItem; bare?: boolean }) {
  const { content } = useApp();
  const mod = content.modules.find((m) => m.id === s.moduleId);
  return (
    <div className={cn(!bare && "rounded-2xl border border-border p-3.5")}>
      <div className="flex flex-wrap items-center gap-2"><Badge tone={kindTone[s.kind]}>{kindLabel[s.kind]}</Badge>{s.date < todayISO() && <Badge>Selesai</Badge>}</div>
      <p className="mt-1.5 font-semibold">{s.title}</p>
      <div className="mt-1.5 space-y-1 text-[13px] text-muted-foreground">
        <p className="flex items-center gap-1.5"><LuClock className="size-3.5 shrink-0" /><span className="whitespace-nowrap">{s.start}–{s.end} WIB</span></p>
        <p className="flex items-center gap-1.5"><LuMapPin className="size-3.5 shrink-0" />{s.location}</p>
        <p className="flex items-center gap-1.5"><LuUser className="size-3.5 shrink-0" />{s.instructor}</p>
      </div>
      {mod && <a href={`#modul-${mod.id}`} className="mt-2 inline-block text-[13px] font-semibold text-ocean hover:underline dark:text-teal">Materi: Modul {mod.order}</a>}
    </div>
  );
}
