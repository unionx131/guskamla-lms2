import { useState } from "react";
import { LuArrowRight, LuCircleCheck, LuCircle, LuClipboardCheck, LuClock, LuLock, LuPlay } from "react-icons/lu";
import { NavalArt } from "@/components/Art";
import { EmptyState, ModuleCard, PageHeader } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Badge, Card, Progress, Tabs } from "@/components/ui/primitives";
import { SOURCE_REF } from "@/data/modules";
import { attemptsUsed, bestScore, lessonsOf, moduleDuration, moduleProgress, sortedModules } from "@/lib/progress";
import { navigate } from "@/lib/router";
import { useApp } from "@/lib/store";
import { cn, fmtMinutes } from "@/lib/utils";

type Filter = "semua" | "berjalan" | "selesai" | "terkunci";

export function ModulesPage() {
  const { content, progress } = useApp();
  const [f, setF] = useState<Filter>("semua");
  const mods = sortedModules(content).map((m) => ({ m, p: moduleProgress(content, progress, m) }));
  const shown = mods.filter(({ p }) => f === "semua" || (f === "terkunci" ? p.locked : f === "selesai" ? p.status === "Selesai" : !p.locked && p.status !== "Selesai"));
  return (
    <>
      <PageHeader title="Modul Pelatihan" desc={`Tujuh modul VBSS disusun berdasarkan ${SOURCE_REF}. Modul berikutnya terbuka setelah Anda lulus kuis modul sebelumnya (≥ 80%).`}
        crumbs={[{ label: "Beranda", href: "beranda" }, { label: "Modul" }]} />
      <Tabs className="mb-5" value={f} onChange={setF} items={[
        { value: "semua", label: `Semua (${mods.length})` },
        { value: "berjalan", label: "Tersedia" },
        { value: "selesai", label: `Selesai (${mods.filter((x) => x.p.status === "Selesai").length})` },
        { value: "terkunci", label: `Terkunci (${mods.filter((x) => x.p.locked).length})` },
      ]} />
      {shown.length === 0 ? <EmptyState title="Tidak ada modul" desc="Tidak ada modul pada kategori ini." /> : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map(({ m, p }, i) => (
            <ModuleCard key={m.id} module={m} lessons={p.lessons} duration={moduleDuration(content, m)} pct={p.pct} status={p.status} locked={p.locked} delay={i * 50} />
          ))}
        </div>
      )}
    </>
  );
}

export function ModuleDetailPage({ id }: { id: string }) {
  const { content, progress } = useApp();
  const m = content.modules.find((x) => x.id === id);
  if (!m) return <EmptyState title="Modul tidak ditemukan" action={<Button onClick={() => navigate("modul")}>Kembali ke Modul</Button>} />;
  const p = moduleProgress(content, progress, m);
  const ls = lessonsOf(content, m.id);
  const quiz = content.quizzes.find((q) => q.id === m.quizId);
  const best = quiz ? bestScore(progress, quiz.id) : null;
  const firstTodo = ls.find((l) => !progress.completedLessons.includes(l.id)) ?? ls[0];
  return (
    <>
      <PageHeader title={`Modul ${m.order}: ${m.title}`} crumbs={[{ label: "Beranda", href: "beranda" }, { label: "Modul", href: "modul" }, { label: `Modul ${m.order}` }]} />
      {p.locked ? (
        <Card className="flex flex-col items-center p-10 text-center">
          <span className="grid size-14 place-items-center rounded-2xl bg-muted"><LuLock className="size-7 text-muted-foreground" /></span>
          <h2 className="mt-4 text-xl font-semibold">Modul ini masih terkunci</h2>
          <p className="mt-1 max-w-md text-sm text-muted-foreground">Lulus kuis Modul {m.order - 1} dengan nilai minimal 80 untuk membuka modul ini.</p>
          <Button className="mt-5" onClick={() => navigate(`modul-${sortedModules(content)[m.order - 2]?.id}`)}>Ke Modul {m.order - 1}</Button>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <div className="space-y-6">
            <Card className="overflow-hidden">
              <NavalArt theme={m.cover} label={`Sampul ${m.title}`} className="h-44 sm:h-56" />
              <div className="p-5 sm:p-6">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={p.status === "Selesai" ? "green" : p.status === "Sedang Berjalan" ? "ocean" : "default"}>{p.status}</Badge>
                  <Badge>{m.bab}</Badge>
                  <span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><LuClock className="size-3.5" />{fmtMinutes(moduleDuration(content, m))}</span>
                </div>
                <p className="mt-3 text-[15px] text-muted-foreground">{m.description}</p>
                <div className="mt-4 flex items-center gap-3"><Progress value={p.pct} className="flex-1" /><span className="text-sm font-semibold">{p.pct}%</span></div>
                {firstTodo && <Button variant="gradient" className="mt-5" onClick={() => navigate(`pelajaran-${firstTodo.id}`)}><LuPlay />{p.done === 0 ? "Mulai Belajar" : p.done === ls.length ? "Ulas Materi" : "Lanjutkan Belajar"}</Button>}
              </div>
            </Card>
            <Card>
              <div className="p-5 pb-2"><h2 className="font-semibold">Daftar Materi</h2></div>
              <ol className="p-2">
                {ls.map((l) => {
                  const d = progress.completedLessons.includes(l.id);
                  return (
                    <li key={l.id}>
                      <a href={`#pelajaran-${l.id}`} className="flex items-center gap-3 rounded-xl p-3 hover:bg-muted">
                        {d ? <LuCircleCheck className="size-5 shrink-0 text-teal" /> : <LuCircle className="size-5 shrink-0 text-muted-foreground" />}
                        <span className="min-w-0 flex-1"><span className="block text-sm font-semibold">{l.order}. {l.title}</span><span className="block truncate text-xs text-muted-foreground">{l.summary}</span></span>
                        <span className="text-xs whitespace-nowrap text-muted-foreground">{l.duration} mnt</span>
                      </a>
                    </li>
                  );
                })}
              </ol>
            </Card>
          </div>
          {quiz && (
            <Card className="h-fit p-5 lg:sticky lg:top-24">
              <span className="grid size-11 place-items-center rounded-xl bg-gold/15 text-gold-700 dark:text-gold-300"><LuClipboardCheck className="size-5" /></span>
              <h2 className="mt-3 font-semibold">{quiz.title}</h2>
              <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
                <div className="rounded-xl bg-muted p-2.5"><dt className="text-xs text-muted-foreground">Soal</dt><dd className="font-semibold">{quiz.questions.length}</dd></div>
                <div className="rounded-xl bg-muted p-2.5"><dt className="text-xs text-muted-foreground">Durasi</dt><dd className="font-semibold">{quiz.duration} menit</dd></div>
                <div className="rounded-xl bg-muted p-2.5"><dt className="text-xs text-muted-foreground">Batas lulus</dt><dd className="font-semibold">{quiz.passingGrade}%</dd></div>
                <div className="rounded-xl bg-muted p-2.5"><dt className="text-xs text-muted-foreground">Percobaan</dt><dd className="font-semibold">{attemptsUsed(progress, quiz.id)}/{quiz.maxAttempts}</dd></div>
              </dl>
              {best !== null && <p className={cn("mt-3 text-sm font-semibold", p.quizPassed ? "text-teal-600 dark:text-teal" : "text-red-600 dark:text-red-400")}>Nilai terbaik: {best} {p.quizPassed ? "· Lulus" : "· Belum lulus"}</p>}
              {p.done < ls.length && !p.quizPassed && <p className="mt-3 text-xs text-muted-foreground">Disarankan menyelesaikan semua materi sebelum mengerjakan kuis.</p>}
              <Button className="mt-4 w-full" variant={p.quizPassed ? "outline" : "default"} onClick={() => navigate(`kuis-${quiz.id}`)}>{p.quizPassed ? "Lihat Kuis" : "Kerjakan Kuis"} <LuArrowRight /></Button>
            </Card>
          )}
        </div>
      )}
    </>
  );
}
