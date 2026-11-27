import { useEffect, useRef, useState } from "react";
import { LuArrowLeft, LuArrowRight, LuCircle, LuCircleCheck, LuClipboardCheck, LuDownload, LuFileText, LuLightbulb, LuLock, LuMaximize, LuPause, LuPlay, LuVolume2 } from "react-icons/lu";
import { NavalArt } from "@/components/Art";
import { EmptyState, PageHeader } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Card, Progress } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { SOURCE_REF } from "@/data/modules";
import { saveFile } from "@/lib/download";
import { lessonPdf, pdfBlob } from "@/lib/pdf";
import { isModuleUnlocked, lessonsOf, moduleProgress } from "@/lib/progress";
import { navigate } from "@/lib/router";
import { useApp } from "@/lib/store";
import { cn, fmtClock } from "@/lib/utils";

export default function LessonPage({ id }: { id: string }) {
  const { content, progress, openLesson, completeLesson } = useApp();
  const toast = useToast();
  const lesson = content.lessons.find((l) => l.id === id);
  const mod = content.modules.find((m) => m.id === lesson?.moduleId);
  useEffect(() => { if (lesson && mod && isModuleUnlocked(content, progress, mod)) openLesson(lesson.id); }, [lesson?.id]); // eslint-disable-line
  if (!lesson || !mod) return <EmptyState title="Materi tidak ditemukan" action={<Button onClick={() => navigate("modul")}>Ke Daftar Modul</Button>} />;
  if (!isModuleUnlocked(content, progress, mod)) return (
    <EmptyState title="Materi terkunci" desc={`Lulus kuis Modul ${mod.order - 1} untuk membuka materi ini.`} action={<Button onClick={() => navigate("modul")}>Ke Daftar Modul</Button>} />
  );
  const ls = lessonsOf(content, mod.id);
  const i = ls.findIndex((l) => l.id === lesson.id);
  const prev = ls[i - 1], next = ls[i + 1];
  const done = progress.completedLessons.includes(lesson.id);
  const mp = moduleProgress(content, progress, mod);

  const markDone = () => {
    completeLesson(lesson.id);
    toast({ title: "Materi ditandai selesai", desc: next ? `Lanjut ke: ${next.title}` : "Semua materi modul ini selesai — saatnya kuis!" });
  };
  const downloadPdf = async () => {
    const bytes = await lessonPdf(lesson, `Modul ${mod.order}: ${mod.title}`, SOURCE_REF);
    const ok = await saveFile(lesson.pdfName, pdfBlob(bytes));
    toast(ok ? { title: "PDF materi diunduh", desc: lesson.pdfName } : { title: "Unduhan dibatalkan", tone: "info" });
  };

  return (
    <>
      <PageHeader title={lesson.title} desc={lesson.summary}
        crumbs={[{ label: "Modul", href: "modul" }, { label: `Modul ${mod.order}`, href: `modul-${mod.id}` }, { label: `Materi ${lesson.order}` }]} />
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0 space-y-6">
          <VideoPlaceholder key={lesson.id} title={lesson.title} minutes={lesson.duration} cover={mod.cover} />

          <Card className="p-5 sm:p-7">
            <h2 className="text-lg font-semibold">Bahan Bacaan</h2>
            <div className="mt-3 space-y-3 text-[15.5px] leading-relaxed">
              {lesson.content.map((p, k) => p.startsWith("•")
                ? <p key={k} className="flex gap-2.5 pl-1"><span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-teal" />{p.replace(/^•\s*/, "")}</p>
                : <p key={k}>{p}</p>)}
            </div>
            <p className="mt-5 border-t border-border pt-3 text-xs text-muted-foreground">Sumber: {SOURCE_REF}. Konten dapat diperbarui instruktur.</p>
          </Card>

          <Card className="border-gold/40 bg-gold/[0.06] p-5 sm:p-6 dark:bg-gold/[0.08]">
            <h2 className="flex items-center gap-2 text-lg font-semibold"><LuLightbulb className="size-5 text-gold" />Poin Kunci</h2>
            <ul className="mt-3 space-y-2">
              {lesson.keyPoints.map((k) => <li key={k} className="flex gap-2.5 text-[15px]"><LuCircleCheck className="mt-0.5 size-5 shrink-0 text-gold-700 dark:text-gold-300" />{k}</li>)}
            </ul>
          </Card>

          <Card className="flex flex-wrap items-center gap-4 p-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-red-500/10 text-red-600 dark:text-red-300"><LuFileText className="size-6" /></span>
            <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{lesson.pdfName}</p><p className="text-xs text-muted-foreground">Ringkasan materi (PDF) · dibuat otomatis</p></div>
            <Button variant="outline" onClick={downloadPdf}><LuDownload />Unduh PDF</Button>
          </Card>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <Button variant="outline" disabled={!prev} onClick={() => prev && navigate(`pelajaran-${prev.id}`)}><LuArrowLeft />Sebelumnya</Button>
            <Button variant={done ? "soft" : "gradient"} size="lg" onClick={markDone} disabled={done} className="order-first w-full sm:order-none sm:w-auto">
              {done ? <><LuCircleCheck />Sudah Selesai</> : <><LuCircleCheck />Tandai Selesai</>}
            </Button>
            {next ? <Button variant="outline" onClick={() => navigate(`pelajaran-${next.id}`)}>Berikutnya<LuArrowRight /></Button>
              : <Button variant="gold" onClick={() => navigate(`kuis-${mod.quizId}`)}><LuClipboardCheck />Ke Kuis</Button>}
          </div>
        </div>

        <aside className="lg:sticky lg:top-24 lg:h-fit">
          <Card>
            <div className="border-b border-border p-4">
              <p className="text-xs font-semibold text-muted-foreground">Modul {mod.order}</p>
              <p className="font-semibold">{mod.title}</p>
              <div className="mt-3 flex items-center gap-2"><Progress value={mp.pct} className="flex-1" /><span className="text-xs font-semibold">{mp.pct}%</span></div>
            </div>
            <ol className="p-2">
              {ls.map((l) => {
                const d = progress.completedLessons.includes(l.id);
                const cur = l.id === lesson.id;
                return (
                  <li key={l.id}>
                    <a href={`#pelajaran-${l.id}`} aria-current={cur ? "page" : undefined} className={cn("flex items-start gap-2.5 rounded-xl p-2.5 text-sm", cur ? "bg-ocean/10 font-semibold text-ocean dark:bg-teal/15 dark:text-teal" : "hover:bg-muted")}>
                      {d ? <LuCircleCheck className="mt-0.5 size-4 shrink-0 text-teal" /> : <LuCircle className="mt-0.5 size-4 shrink-0 text-muted-foreground" />}
                      <span className="flex-1">{l.order}. {l.title}</span><span className="text-xs font-normal whitespace-nowrap text-muted-foreground">{l.duration}′</span>
                    </a>
                  </li>
                );
              })}
              <li>
                <a href={`#kuis-${mod.quizId}`} className="flex items-center gap-2.5 rounded-xl p-2.5 text-sm hover:bg-muted">
                  {mp.quizPassed ? <LuCircleCheck className="size-4 text-teal" /> : mp.done < ls.length ? <LuLock className="size-4 text-muted-foreground" /> : <LuClipboardCheck className="size-4 text-gold" />}
                  <span className="font-medium">Kuis Modul {mod.order}</span>
                </a>
              </li>
            </ol>
          </Card>
        </aside>
      </div>
    </>
  );
}

function VideoPlaceholder({ title, minutes, cover }: { title: string; minutes: number; cover: Parameters<typeof NavalArt>[0]["theme"] }) {
  const total = minutes * 60;
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (!playing) return;
    timer.current = window.setInterval(() => setT((x) => { if (x >= total) { setPlaying(false); return total; } return x + 4; }), 100);
    return () => clearInterval(timer.current);
  }, [playing, total]);
  return (
    <div className="group relative aspect-video overflow-hidden rounded-2xl bg-navy shadow-soft">
      <NavalArt theme={cover} showIcon={false} label={`Pratinjau video: ${title} (placeholder)`} className="absolute inset-0 opacity-80" />
      <div className="absolute inset-0 bg-gradient-to-t from-navy/90 via-navy/20 to-transparent" />
      <span className="glass absolute top-3 left-3 rounded-full px-2.5 py-1 text-[11px] font-semibold text-white">Video placeholder · ganti URL di Kelola Modul</span>
      <button onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Jeda video" : "Putar video"} className="absolute top-1/2 left-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-navy shadow-lift transition hover:scale-105 cursor-pointer sm:size-20">
        {playing ? <LuPause className="size-7" /> : <LuPlay className="ml-1 size-7" />}
      </button>
      <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4">
        <p className="mb-2 truncate text-sm font-semibold text-white">{title}</p>
        <input type="range" min={0} max={total} value={t} onChange={(e) => setT(Number(e.target.value))} aria-label="Posisi video" className="h-1.5 w-full cursor-pointer accent-[#14B8A6]" />
        <div className="mt-1.5 flex items-center gap-3 text-xs text-white/85">
          <button onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Jeda" : "Putar"} className="cursor-pointer">{playing ? <LuPause className="size-4" /> : <LuPlay className="size-4" />}</button>
          <LuVolume2 className="size-4" aria-hidden />
          <span className="tabular-nums">{fmtClock(t)} / {fmtClock(total)}</span>
          <LuMaximize className="ml-auto size-4" aria-hidden />
        </div>
      </div>
    </div>
  );
}
