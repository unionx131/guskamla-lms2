import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LuArrowLeft, LuArrowRight, LuAward, LuCircleCheck, LuCircleX, LuClipboardCheck, LuClock, LuFlag, LuLock, LuRotateCcw, LuSend, LuTimer, LuTrophy } from "react-icons/lu";
import { EmptyState, PageHeader } from "@/components/common";
import { QuizQuestion } from "@/components/QuizQuestion";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { Badge, Card, Progress } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { FINAL_QUIZ_ID } from "@/data/quizzes";
import type { Quiz } from "@/data/types";
import { attemptsUsed, bestScore, canTakeQuiz, isQuizPassed } from "@/lib/progress";
import { navigate } from "@/lib/router";
import { useApp } from "@/lib/store";
import { cn, fmtClock, fmtDateTime } from "@/lib/utils";

export function QuizzesPage() {
  const { content, progress } = useApp();
  const list = [...content.quizzes].sort((a, b) => {
    const oa = content.modules.find((m) => m.id === a.moduleId)?.order ?? 99;
    const ob = content.modules.find((m) => m.id === b.moduleId)?.order ?? 99;
    return oa - ob;
  });
  const recent = [...progress.quizAttempts].reverse().slice(0, 5);
  return (
    <>
      <PageHeader title="Kuis & Ujian" desc="Satu soal per layar dengan batas waktu. Nilai minimal kelulusan 80%." crumbs={[{ label: "Beranda", href: "beranda" }, { label: "Kuis" }]} />
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="grid gap-4 sm:grid-cols-2">
          {list.map((q, i) => <QuizCard key={q.id} q={q} delay={i * 40} />)}
        </div>
        <Card className="h-fit">
          <div className="p-5 pb-2"><h2 className="font-semibold">Riwayat Terakhir</h2></div>
          {recent.length === 0 ? <p className="px-5 pb-5 text-sm text-muted-foreground">Belum ada percobaan kuis.</p> : (
            <ul className="p-2">
              {recent.map((a) => {
                const q = content.quizzes.find((x) => x.id === a.quizId);
                return (
                  <li key={a.id}><a href={`#hasil-${a.id}`} className="flex items-center gap-3 rounded-xl p-3 hover:bg-muted">
                    {a.passed ? <LuCircleCheck className="size-5 shrink-0 text-teal" /> : <LuCircleX className="size-5 shrink-0 text-red-500" />}
                    <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{q?.title}</span><span className="text-xs text-muted-foreground">{fmtDateTime(a.finishedAt)}</span></span>
                    <span className="font-heading font-bold tabular-nums">{a.score}</span>
                  </a></li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}

function QuizCard({ q, delay }: { q: Quiz; delay: number }) {
  const { content, progress } = useApp();
  const can = canTakeQuiz(content, progress, q);
  const best = bestScore(progress, q.id);
  const passed = isQuizPassed(content, progress, q.id);
  const mod = content.modules.find((m) => m.id === q.moduleId);
  const final = q.id === FINAL_QUIZ_ID;
  return (
    <Card className={cn("flex flex-col p-5 transition animate-fade-up", final && "border-gold/50 sm:col-span-2", can.ok && "hover:shadow-lift")} style={{ animationDelay: `${delay}ms` }}>
      <div className="flex items-start gap-3">
        <span className={cn("grid size-11 shrink-0 place-items-center rounded-xl", final ? "bg-gold text-navy" : "bg-ocean/10 text-ocean dark:bg-teal/15 dark:text-teal")}>{final ? <LuTrophy className="size-5" /> : <LuClipboardCheck className="size-5" />}</span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-muted-foreground">{final ? "Ujian Akhir" : `Modul ${mod?.order}`}</p>
          <h3 className="font-semibold leading-snug">{q.title}</h3>
        </div>
        {passed ? <Badge tone="green"><LuCircleCheck />Lulus</Badge> : !can.ok ? <Badge><LuLock />Terkunci</Badge> : best !== null ? <Badge tone="red">Belum lulus</Badge> : null}
      </div>
      <div className="mt-4 grid grid-cols-4 gap-2 text-center text-xs">
        {[["Soal", q.questions.length], ["Menit", q.duration], ["Lulus", `${q.passingGrade}%`], ["Percobaan", `${attemptsUsed(progress, q.id)}/${q.maxAttempts}`]].map(([l, v]) => (
          <div key={l as string} className="rounded-xl bg-muted px-1 py-2"><p className="font-heading text-[15px] font-bold text-foreground">{v}</p><p className="text-muted-foreground">{l}</p></div>
        ))}
      </div>
      {best !== null && <div className="mt-3 flex items-center gap-2"><Progress value={best} tone={passed ? "teal" : "naval"} className="flex-1" /><span className="text-xs font-semibold">Terbaik {best}</span></div>}
      {!can.ok && <p className="mt-3 text-xs text-muted-foreground">{can.reason}</p>}
      <Button className="mt-4" variant={final ? "gold" : passed ? "outline" : "default"} disabled={!can.ok} onClick={() => navigate(`kuis-${q.id}`)}>
        {passed ? "Lihat / Ulangi" : best !== null ? "Coba Lagi" : "Mulai"} <LuArrowRight />
      </Button>
    </Card>
  );
}

export function QuizPlayPage({ id }: { id: string }) {
  const { content, progress, submitQuiz } = useApp();
  const toast = useToast();
  const quiz = content.quizzes.find((q) => q.id === id);
  const [started, setStarted] = useState(false);
  const [cur, setCur] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [flags, setFlags] = useState<boolean[]>([]);
  const [left, setLeft] = useState(0);
  const [confirm, setConfirm] = useState(false);
  const startRef = useRef(0);
  const submitted = useRef(false);

  const finish = useCallback((auto = false) => {
    if (!quiz || submitted.current) return;
    submitted.current = true;
    const correct = quiz.questions.filter((q, i) => answers[i] === q.answer).length;
    const score = Math.round((correct / quiz.questions.length) * 100);
    const at = submitQuiz({ quizId: quiz.id, score, answers, startedAt: new Date(startRef.current).toISOString(), finishedAt: new Date().toISOString(), timeSpent: Math.round((Date.now() - startRef.current) / 1000) });
    if (auto) toast({ title: "Waktu habis", desc: "Jawaban dikumpulkan otomatis.", tone: "info" });
    navigate(`hasil-${at.id}`);
  }, [quiz, answers, submitQuiz, toast]);

  useEffect(() => {
    if (!started) return;
    const t = setInterval(() => setLeft((l) => l - 1), 1000);
    return () => clearInterval(t);
  }, [started]);
  useEffect(() => { if (started && left <= 0) finish(true); }, [left, started, finish]);
  useEffect(() => {
    if (!started) return;
    const on = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === "INPUT") return;
      if (e.key === "ArrowRight") setCur((c) => Math.min(c + 1, (quiz?.questions.length ?? 1) - 1));
      if (e.key === "ArrowLeft") setCur((c) => Math.max(c - 1, 0));
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [started, quiz]);

  if (!quiz) return <EmptyState title="Kuis tidak ditemukan" action={<Button onClick={() => navigate("kuis")}>Daftar Kuis</Button>} />;
  const can = canTakeQuiz(content, progress, quiz);
  const crumbs = [{ label: "Kuis", href: "kuis" }, { label: quiz.title }];

  if (!started) {
    return (
      <>
        <PageHeader title={quiz.title} crumbs={crumbs} />
        <Card className="mx-auto max-w-2xl p-6 sm:p-8">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[[LuClipboardCheck, `${quiz.questions.length} soal`], [LuClock, `${quiz.duration} menit`], [LuAward, `Lulus ≥ ${quiz.passingGrade}%`], [LuRotateCcw, `${attemptsUsed(progress, quiz.id)}/${quiz.maxAttempts} percobaan`]].map(([I, t], k) => {
              const Icon = I as typeof LuClock;
              return <div key={k} className="rounded-2xl bg-muted p-3 text-center"><Icon className="mx-auto size-5 text-ocean dark:text-teal" /><p className="mt-1 text-sm font-semibold">{t as string}</p></div>;
            })}
          </div>
          <h2 className="mt-6 font-semibold">Petunjuk</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
            <li>Soal ditampilkan satu per layar; gunakan navigator untuk berpindah soal.</li>
            <li>Tandai soal yang ragu dengan ikon bendera untuk ditinjau kembali.</li>
            <li>Jawaban dikumpulkan otomatis ketika waktu habis.</li>
            <li>Tombol panah kiri/kanan pada keyboard dapat dipakai untuk berpindah soal.</li>
          </ul>
          {!can.ok && <p className="mt-5 rounded-xl bg-red-500/10 p-3 text-sm text-red-700 dark:text-red-300">{can.reason}</p>}
          <div className="mt-6 flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => history.back()}><LuArrowLeft />Kembali</Button>
            <Button variant="gradient" disabled={!can.ok} onClick={() => {
              setAnswers(Array(quiz.questions.length).fill(null)); setFlags(Array(quiz.questions.length).fill(false));
              setLeft(quiz.duration * 60); setCur(0); startRef.current = Date.now(); submitted.current = false; setStarted(true);
            }}>Mulai Kuis <LuArrowRight /></Button>
          </div>
        </Card>
      </>
    );
  }

  const answered = answers.filter((a) => a !== null).length;
  const q = quiz.questions[cur];
  const low = left <= 60;
  return (
    <>
      <PageHeader title={quiz.title} crumbs={crumbs} />
      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="min-w-0 space-y-4">
          <Card className="sticky top-[72px] z-10 flex items-center gap-4 p-3 sm:p-4 lg:static">
            <div className="flex-1"><div className="mb-1.5 flex justify-between text-xs text-muted-foreground"><span>Terjawab {answered}/{quiz.questions.length}</span><span>{Math.round((answered / quiz.questions.length) * 100)}%</span></div><Progress value={(answered / quiz.questions.length) * 100} /></div>
            <div role="timer" aria-live={low ? "assertive" : "off"} className={cn("flex items-center gap-1.5 rounded-xl px-3 py-2 font-heading text-lg font-bold tabular-nums", low ? "bg-red-500/10 text-red-600 dark:text-red-300" : "bg-muted")}>
              <LuTimer className="size-5" />{fmtClock(left)}
            </div>
          </Card>
          <Card className="p-5 sm:p-7">
            <QuizQuestion q={q} index={cur} total={quiz.questions.length} value={answers[cur]} onChange={(v) => setAnswers((a) => a.map((x, i) => (i === cur ? v : x)))} />
            <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-border pt-5">
              <Button variant="outline" disabled={cur === 0} onClick={() => setCur(cur - 1)}><LuArrowLeft />Sebelumnya</Button>
              <Button variant="ghost" onClick={() => setFlags((f) => f.map((x, i) => (i === cur ? !x : x)))} aria-pressed={flags[cur]}>
                <LuFlag className={cn(flags[cur] && "fill-gold text-gold")} />{flags[cur] ? "Ditandai" : "Tandai ragu"}
              </Button>
              <div className="flex-1" />
              {cur < quiz.questions.length - 1
                ? <Button onClick={() => setCur(cur + 1)}>Berikutnya<LuArrowRight /></Button>
                : <Button variant="gradient" onClick={() => setConfirm(true)}><LuSend />Kumpulkan</Button>}
            </div>
          </Card>
        </div>
        <Card className="h-fit p-5 lg:sticky lg:top-24">
          <h2 className="font-semibold">Navigator Soal</h2>
          <div className="mt-3 grid grid-cols-5 gap-2">
            {quiz.questions.map((_, i) => (
              <button key={i} onClick={() => setCur(i)} aria-label={`Soal ${i + 1}${answers[i] !== null ? ", terjawab" : ""}${flags[i] ? ", ditandai" : ""}`} aria-current={i === cur}
                className={cn("relative grid aspect-square place-items-center rounded-xl text-sm font-semibold transition cursor-pointer",
                  i === cur ? "ring-2 ring-ocean ring-offset-2 ring-offset-card dark:ring-teal" : "",
                  answers[i] !== null ? "bg-ocean text-white dark:bg-teal dark:text-navy" : "bg-muted hover:bg-border")}>
                {i + 1}
                {flags[i] && <span className="absolute -top-1 -right-1 size-3 rounded-full bg-gold ring-2 ring-card" />}
              </button>
            ))}
          </div>
          <div className="mt-4 space-y-1.5 text-xs text-muted-foreground">
            <p className="flex items-center gap-2"><span className="size-3 rounded bg-ocean dark:bg-teal" />Terjawab</p>
            <p className="flex items-center gap-2"><span className="size-3 rounded bg-muted ring-1 ring-border" />Belum dijawab</p>
            <p className="flex items-center gap-2"><span className="size-3 rounded-full bg-gold" />Ditandai ragu</p>
          </div>
          <Button variant="gradient" className="mt-5 w-full" onClick={() => setConfirm(true)}><LuSend />Kumpulkan Jawaban</Button>
        </Card>
      </div>
      <ConfirmDialog open={confirm} onClose={() => setConfirm(false)} onConfirm={() => finish()} confirmLabel="Ya, kumpulkan" title="Kumpulkan jawaban?"
        desc={answered < quiz.questions.length ? `Masih ada ${quiz.questions.length - answered} soal yang belum dijawab. Jawaban tidak dapat diubah setelah dikumpulkan.` : "Semua soal telah dijawab. Jawaban tidak dapat diubah setelah dikumpulkan."} />
    </>
  );
}

export function QuizResultPage({ id }: { id: string }) {
  const { content, progress } = useApp();
  const at = progress.quizAttempts.find((a) => a.id === id);
  const quiz = content.quizzes.find((q) => q.id === at?.quizId);
  const [i, setI] = useState(0);
  const stats = useMemo(() => {
    if (!at || !quiz) return null;
    const correct = quiz.questions.filter((q, k) => at.answers[k] === q.answer).length;
    return { correct, wrong: quiz.questions.length - correct };
  }, [at, quiz]);
  if (!at || !quiz || !stats) return <EmptyState title="Hasil tidak ditemukan" action={<Button onClick={() => navigate("kuis")}>Daftar Kuis</Button>} />;
  const can = canTakeQuiz(content, progress, quiz);
  const mods = [...content.modules].sort((a, b) => a.order - b.order);
  const mi = mods.findIndex((m) => m.id === quiz.moduleId);
  const nextMod = mi >= 0 ? mods[mi + 1] : undefined;
  return (
    <>
      <PageHeader title="Hasil Kuis" crumbs={[{ label: "Kuis", href: "kuis" }, { label: quiz.title, href: `kuis-${quiz.id}` }, { label: "Hasil" }]} />
      <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
        <Card className={cn("h-fit overflow-hidden text-center lg:sticky lg:top-24")}>
          <div className={cn("p-6 text-white", at.passed ? "bg-naval" : "bg-gradient-to-br from-navy to-red-900")}>
            <p className="text-sm text-white/80">{quiz.title}</p>
            <p className="mt-2 font-heading text-6xl font-bold tabular-nums animate-pop">{at.score}</p>
            <span className={cn("mt-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold", at.passed ? "bg-gold text-navy" : "bg-white/15")}>
              {at.passed ? <><LuAward className="size-4" />LULUS</> : <><LuCircleX className="size-4" />BELUM LULUS</>}
            </span>
          </div>
          <div className="grid grid-cols-3 divide-x divide-border border-b border-border text-sm">
            <div className="p-3"><p className="font-heading text-lg font-bold text-teal-600 dark:text-teal">{stats.correct}</p><p className="text-xs text-muted-foreground">Benar</p></div>
            <div className="p-3"><p className="font-heading text-lg font-bold text-red-600 dark:text-red-400">{stats.wrong}</p><p className="text-xs text-muted-foreground">Salah</p></div>
            <div className="p-3"><p className="font-heading text-lg font-bold">{fmtClock(at.timeSpent)}</p><p className="text-xs text-muted-foreground">Waktu</p></div>
          </div>
          <div className="space-y-2 p-5">
            <p className="text-sm text-muted-foreground">Batas lulus {quiz.passingGrade}% · Percobaan {attemptsUsed(progress, quiz.id)}/{quiz.maxAttempts}</p>
            <Button variant="outline" className="w-full" disabled={!can.ok} onClick={() => navigate(`kuis-${quiz.id}`)}><LuRotateCcw />Ulangi Kuis</Button>
            {!can.ok && <p className="text-xs text-muted-foreground">{can.reason}</p>}
            {at.passed && nextMod && <Button variant="gradient" className="w-full" onClick={() => navigate(`modul-${nextMod.id}`)}>Lanjut Modul {nextMod.order}<LuArrowRight /></Button>}
            {at.passed && !nextMod && quiz.moduleId && <Button variant="gold" className="w-full" onClick={() => navigate(`kuis-${FINAL_QUIZ_ID}`)}>Ke Ujian Akhir<LuArrowRight /></Button>}
            {at.passed && !quiz.moduleId && <Button variant="gold" className="w-full" onClick={() => navigate("sertifikat")}><LuAward />Lihat Sertifikat</Button>}
          </div>
        </Card>
        <Card className="p-5 sm:p-7">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">Tinjau Jawaban</h2>
            <div className="flex flex-wrap gap-1.5">
              {quiz.questions.map((qq, k) => (
                <button key={qq.id} onClick={() => setI(k)} aria-label={`Soal ${k + 1}`} className={cn("size-8 rounded-lg text-xs font-bold cursor-pointer", k === i && "ring-2 ring-ocean ring-offset-2 ring-offset-card dark:ring-teal", at.answers[k] === qq.answer ? "bg-teal/15 text-teal-600 dark:text-teal" : "bg-red-500/12 text-red-600 dark:text-red-400")}>{k + 1}</button>
              ))}
            </div>
          </div>
          <QuizQuestion q={quiz.questions[i]} index={i} total={quiz.questions.length} value={at.answers[i]} review />
          <div className="mt-6 flex justify-between border-t border-border pt-5">
            <Button variant="outline" disabled={i === 0} onClick={() => setI(i - 1)}><LuArrowLeft />Sebelumnya</Button>
            <Button variant="outline" disabled={i === quiz.questions.length - 1} onClick={() => setI(i + 1)}>Berikutnya<LuArrowRight /></Button>
          </div>
        </Card>
      </div>
    </>
  );
}
