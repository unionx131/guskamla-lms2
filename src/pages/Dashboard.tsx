import { LuArrowRight, LuAward, LuBookOpen, LuCalendarDays, LuChartColumn, LuCirclePlay, LuClipboardCheck, LuMegaphone, LuMapPin, LuTrendingUp } from "react-icons/lu";
import { NavalArt } from "@/components/Art";
import { HBarChart } from "@/components/Charts";
import { EmptyState, StatCard, kindLabel, kindTone, priorityTone } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Badge, Card, CardHeader, Progress } from "@/components/ui/primitives";
import { avgQuizScore, lessonsOf, moduleProgress, modulesCompleted, nextLesson, overallProgress, sortedModules } from "@/lib/progress";
import { navigate } from "@/lib/router";
import { useApp } from "@/lib/store";
import { fmtDate, HARI, parseDate, todayISO } from "@/lib/utils";

export default function Dashboard() {
  const { user, content, progress } = useApp();
  const overall = overallProgress(content, progress);
  const done = modulesCompleted(content, progress);
  const avg = avgQuizScore(content, progress);
  const next = nextLesson(content, progress);
  const nextMod = content.modules.find((m) => m.id === next?.moduleId);
  const nextLs = nextMod ? lessonsOf(content, nextMod.id) : [];
  const nextMp = nextMod ? moduleProgress(content, progress, nextMod) : null;
  const today = todayISO();
  const upcoming = [...content.schedule].filter((s) => s.date >= today).sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start)).slice(0, 4);
  const news = [...content.announcements].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  const hour = new Date().getHours();
  const greet = hour < 11 ? "Selamat pagi" : hour < 15 ? "Selamat siang" : hour < 18 ? "Selamat sore" : "Selamat malam";

  return (
    <div className="space-y-6">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-naval p-6 text-white shadow-lift sm:p-8 animate-fade-up">
        <NavalArt theme="approach" ship="frigate" showIcon={false} label="" className="absolute inset-0 opacity-30 mix-blend-luminosity" />
        <div className="absolute -top-20 -right-20 size-64 rounded-full bg-teal/30 blur-3xl" />
        <div className="relative grid items-center gap-6 md:grid-cols-[1fr_auto]">
          <div>
            <p className="text-sm font-medium text-white/75">{greet},</p>
            <h1 className="mt-1 text-[28px] leading-tight font-bold text-balance sm:text-4xl">Selamat datang, {user!.name}</h1>
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="glass rounded-full px-3 py-1 text-xs font-semibold">{user!.pangkat}</span>
              <span className="glass rounded-full px-3 py-1 text-xs font-semibold">NRP {user!.nrp}</span>
              {user!.satuan && <span className="glass rounded-full px-3 py-1 text-xs font-semibold">{user!.satuan}</span>}
            </div>
          </div>
          <div className="glass flex items-center gap-4 rounded-2xl p-4">
            <div className="relative grid size-20 place-items-center">
              <svg viewBox="0 0 80 80" className="absolute inset-0 -rotate-90" aria-hidden>
                <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(255,255,255,.2)" strokeWidth="8" />
                <circle cx="40" cy="40" r="34" fill="none" stroke="#D4A017" strokeWidth="8" strokeLinecap="round" strokeDasharray={213.6} strokeDashoffset={213.6 * (1 - overall / 100)} className="transition-[stroke-dashoffset] duration-1000" />
              </svg>
              <span className="font-heading text-xl font-bold">{overall}%</span>
            </div>
            <div><p className="text-sm text-white/75">Progres pelatihan</p><p className="font-heading text-lg font-semibold">{done} dari {content.modules.length} modul</p></div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4" aria-label="Ringkasan">
        <StatCard icon={<LuTrendingUp />} label="Progres Keseluruhan" value={`${overall}%`} hint="Materi + kuis yang selesai" tone="ocean" />
        <StatCard icon={<LuBookOpen />} label="Modul Selesai" value={`${done}/${content.modules.length}`} hint={done < content.modules.length ? "Teruskan ke modul berikutnya" : "Semua modul tuntas"} tone="teal" delay={60} />
        <StatCard icon={<LuClipboardCheck />} label="Nilai Rata-rata Kuis" value={avg || "–"} hint="Nilai terbaik tiap kuis" tone="navy" delay={120} />
        <StatCard icon={<LuAward />} label="Sertifikat Diperoleh" value={progress.certificate ? 1 : 0} hint={progress.certificate ? "Sertifikat VBSS terbit" : "Selesaikan ujian akhir"} tone="gold" delay={180} />
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Continue learning */}
        <Card className="overflow-hidden lg:col-span-2 animate-fade-up">
          {next && nextMod ? (
            <div className="grid h-full sm:grid-cols-[220px_1fr]">
              <NavalArt theme={nextMod.cover} label={`Sampul ${nextMod.title}`} className="h-40 sm:h-full" />
              <div className="flex flex-col justify-center p-5 sm:p-6">
                <Badge tone="gold" className="self-start"><LuCirclePlay /> Lanjutkan Belajar</Badge>
                <p className="mt-3 text-xs font-semibold text-muted-foreground">Modul {nextMod.order} · Materi {next.order} dari {nextLs.length}</p>
                <h2 className="mt-1 text-xl font-semibold text-balance">{next.title}</h2>
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{next.summary}</p>
                <div className="mt-4 flex items-center gap-3"><Progress value={nextMp?.pct ?? 0} className="flex-1" /><span className="text-sm font-semibold tabular-nums">{nextMp?.pct}%</span></div>
                <Button variant="gradient" className="mt-5" onClick={() => navigate(`pelajaran-${next.id}`)}>Lanjutkan <LuArrowRight /></Button>
              </div>
            </div>
          ) : <EmptyState title="Belum ada materi" desc="Materi akan muncul setelah instruktur menambahkannya." />}
        </Card>

        {/* Schedule */}
        <Card className="animate-fade-up">
          <CardHeader title="Jadwal Terdekat" action={<a href="#jadwal" className="text-sm font-semibold text-ocean hover:underline dark:text-teal">Lihat semua</a>} />
          <ul className="space-y-1 p-3">
            {upcoming.length === 0 && <li className="p-4 text-sm text-muted-foreground">Tidak ada jadwal mendatang.</li>}
            {upcoming.map((s) => {
              const d = parseDate(s.date);
              return (
                <li key={s.id} className="flex gap-3 rounded-xl p-2.5 hover:bg-muted">
                  <div className="grid w-12 shrink-0 place-items-center rounded-xl bg-muted py-1.5 text-center leading-tight">
                    <span className="text-[11px] font-semibold text-muted-foreground">{HARI[d.getDay()].slice(0, 3)}</span>
                    <span className="font-heading text-lg font-bold">{d.getDate()}</span>
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{s.title}</p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground"><span className="whitespace-nowrap">{s.start}–{s.end}</span><span className="inline-flex items-center gap-0.5 truncate"><LuMapPin className="size-3" />{s.location}</span></p>
                    <Badge tone={kindTone[s.kind]} className="mt-1">{kindLabel[s.kind]}</Badge>
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 animate-fade-up">
          <CardHeader title="Progres per Modul" desc="Garis emas = batas kelulusan 80%" action={<LuChartColumn className="size-5 text-muted-foreground" />} />
          <div className="p-5">
            <HBarChart target={80} data={sortedModules(content).map((m) => ({ label: `M${m.order} · ${m.title}`, value: moduleProgress(content, progress, m).pct }))} />
          </div>
        </Card>
        <Card className="animate-fade-up">
          <CardHeader title="Pengumuman Terbaru" action={<a href="#pengumuman" className="text-sm font-semibold text-ocean hover:underline dark:text-teal">Semua</a>} />
          <ul className="space-y-3 p-5">
            {news.map((a) => (
              <li key={a.id} className="border-l-2 border-gold pl-3">
                <div className="flex items-center gap-2"><Badge tone={priorityTone[a.priority]}>{a.priority === "tinggi" ? "Penting" : a.priority === "sedang" ? "Sedang" : "Info"}</Badge><span className="text-xs text-muted-foreground">{fmtDate(a.date, true)}</span></div>
                <p className="mt-1 text-sm font-semibold">{a.title}</p>
                <p className="line-clamp-2 text-[13px] text-muted-foreground">{a.body}</p>
              </li>
            ))}
            {news.length === 0 && <li className="flex items-center gap-2 text-sm text-muted-foreground"><LuMegaphone className="size-4" />Belum ada pengumuman.</li>}
          </ul>
          <div className="px-5 pb-5"><Button variant="soft" className="w-full" onClick={() => navigate("jadwal")}><LuCalendarDays />Buka Kalender Latihan</Button></div>
        </Card>
      </div>
    </div>
  );
}
