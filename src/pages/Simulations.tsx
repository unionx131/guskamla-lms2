import { useEffect, useState } from "react";
import { LuArrowRight, LuCircleCheck, LuCircleX, LuClock, LuFlag, LuPlay, LuRotateCcw, LuShip, LuStar, LuTarget, LuTimer } from "react-icons/lu";
import { NavalArt } from "@/components/Art";
import { EmptyState, PageHeader } from "@/components/common";
import { ScenarioStep } from "@/components/ScenarioStep";
import { Button } from "@/components/ui/button";
import { Badge, Card, Progress } from "@/components/ui/primitives";
import type { Scenario, ScenarioOption, SimulationResult } from "@/data/types";
import { navigate } from "@/lib/router";
import { useApp } from "@/lib/store";
import { cn, fmtClock, fmtDateTime } from "@/lib/utils";

const shipKind = (s: Scenario) => (/ikan/i.test(s.ship.type) ? "fishing" : /tanker/i.test(s.ship.type) ? "tanker" : "cargo") as "fishing" | "tanker" | "cargo";
const threatTone = { Compliant: "green", "Non-Compliant": "gold", Opposed: "red" } as const;

export function rating(score: number) {
  if (score >= 90) return { label: "Sangat Baik", stars: 3, note: "Keputusan Anda konsisten dengan Juknis VBSS." };
  if (score >= 75) return { label: "Baik", stars: 2, note: "Sebagian besar keputusan tepat; tinjau kembali langkah yang kurang tepat." };
  if (score >= 60) return { label: "Cukup", stars: 1, note: "Pelajari ulang modul terkait sebelum mencoba lagi." };
  return { label: "Perlu Latihan", stars: 0, note: "Ulangi materi Modul 2–6 lalu coba kembali skenario ini." };
}

export function SimulationsPage() {
  const { content, progress } = useApp();
  return (
    <>
      <PageHeader title="Simulasi Skenario" desc="Latih pengambilan keputusan VBSS melalui skenario bercabang. Setiap pilihan langsung mendapat umpan balik dan skor."
        crumbs={[{ label: "Beranda", href: "beranda" }, { label: "Simulasi" }]} />
      {content.scenarios.length === 0 ? <EmptyState title="Belum ada skenario" desc="Instruktur belum menambahkan skenario simulasi." /> : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {content.scenarios.map((s, i) => {
            const runs = progress.simulations.filter((r) => r.scenarioId === s.id);
            const best = runs.length ? Math.max(...runs.map((r) => r.score)) : null;
            return (
              <Card key={s.id} className="flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-lift animate-fade-up" style={{ animationDelay: `${i * 60}ms` }}>
                <NavalArt theme={(["approach", "seize", "report"] as const)[i % 3]} ship={shipKind(s)} label={`Ilustrasi ${s.ship.type}`} className="aspect-[16/8]" showIcon={false} />
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex flex-wrap gap-2"><Badge tone="ocean">{s.level}</Badge><Badge tone={threatTone[s.threat]}>{s.threat}</Badge></div>
                  <h3 className="mt-3 text-[17px] leading-snug font-semibold">{s.title}</h3>
                  <p className="mt-1.5 line-clamp-3 text-sm text-muted-foreground">{s.situation}</p>
                  <div className="mt-auto pt-4">
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1"><LuFlag className="size-3.5" />{s.steps.length} langkah</span>
                      <span className="inline-flex items-center gap-1"><LuClock className="size-3.5" />{Math.round(s.timeLimit / 60)} menit</span>
                      {best !== null && <span className="ml-auto font-semibold text-foreground">Terbaik {best}%</span>}
                    </div>
                    <Button className="mt-4 w-full" variant={best !== null ? "outline" : "gradient"} onClick={() => navigate(`simulasi-${s.id}`)}>{best !== null ? <><LuRotateCcw />Main Lagi</> : <><LuPlay />Mulai Simulasi</>}</Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
      {progress.simulations.length > 0 && (
        <Card className="mt-6">
          <div className="p-5 pb-2"><h2 className="font-semibold">Riwayat Simulasi</h2></div>
          <ul className="p-2">
            {[...progress.simulations].reverse().slice(0, 6).map((r) => {
              const s = content.scenarios.find((x) => x.id === r.scenarioId);
              return (
                <li key={r.id} className="flex items-center gap-3 rounded-xl p-3">
                  <LuShip className="size-5 shrink-0 text-ocean dark:text-teal" />
                  <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{s?.title ?? "Skenario dihapus"}</span><span className="text-xs text-muted-foreground">{fmtDateTime(r.finishedAt)} · {r.correct}/{r.total} tepat · {fmtClock(r.timeSpent)}</span></span>
                  <Badge tone={r.score >= 75 ? "green" : "gold"}>{r.score}% · {rating(r.score).label}</Badge>
                </li>
              );
            })}
          </ul>
        </Card>
      )}
    </>
  );
}

export function SimulationPlayPage({ id }: { id: string }) {
  const { content, saveSimulation } = useApp();
  const s = content.scenarios.find((x) => x.id === id);
  const [phase, setPhase] = useState<"brief" | "play" | "done">("brief");
  const [step, setStep] = useState(0);
  const [choices, setChoices] = useState<ScenarioOption[]>([]);
  const [elapsed, setElapsed] = useState(0);
  const [result, setResult] = useState<SimulationResult | null>(null);
  useEffect(() => {
    if (phase !== "play") return;
    const t = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(t);
  }, [phase]);
  if (!s) return <EmptyState title="Skenario tidak ditemukan" action={<Button onClick={() => navigate("simulasi")}>Daftar Simulasi</Button>} />;
  const max = s.steps.reduce((a, st) => a + Math.max(...st.options.map((o) => o.points), 0), 0) || 1;
  const pts = choices.reduce((a, c) => a + c.points, 0);
  const timePenalty = Math.max(0, elapsed - s.timeLimit) > 0 ? 5 : 0;
  const crumbs = [{ label: "Simulasi", href: "simulasi" }, { label: s.title }];

  const finish = () => {
    const score = Math.max(0, Math.round((pts / max) * 100) - timePenalty);
    setResult(saveSimulation({ scenarioId: s.id, score, correct: choices.filter((c) => c.correct).length, total: s.steps.length, timeSpent: elapsed, choices: choices.map((c) => c.id), finishedAt: new Date().toISOString() }));
    setPhase("done");
  };
  const restart = () => { setChoices([]); setStep(0); setElapsed(0); setResult(null); setPhase("brief"); };

  if (phase === "brief") return (
    <>
      <PageHeader title={s.title} crumbs={crumbs} />
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Card className="overflow-hidden">
          <div className="relative">
            <NavalArt theme="approach" ship={shipKind(s)} label={`Foto ${s.ship.type} ${s.ship.name} (placeholder)`} className="h-52 sm:h-64" showIcon={false} />
            <div className="absolute bottom-3 left-3 flex gap-2"><Badge tone="navy">{s.level}</Badge><Badge tone={threatTone[s.threat]}>Ancaman: {s.threat}</Badge></div>
          </div>
          <div className="space-y-5 p-5 sm:p-7">
            <div><h2 className="flex items-center gap-2 text-sm font-bold text-ocean dark:text-teal"><LuShip className="size-4" />SITUASI</h2><p className="mt-1.5 text-[15.5px] leading-relaxed">{s.situation}</p></div>
            <div><h2 className="flex items-center gap-2 text-sm font-bold text-ocean dark:text-teal"><LuTarget className="size-4" />TUJUAN</h2><p className="mt-1.5 text-[15.5px] leading-relaxed">{s.objective}</p></div>
            <div className="rounded-2xl bg-muted p-4 text-sm text-muted-foreground">Anda akan menghadapi {s.steps.length} titik keputusan. Waktu acuan {Math.round(s.timeLimit / 60)} menit; melebihi waktu mengurangi skor 5 poin. Skenario bersifat latihan dan dapat disesuaikan instruktur.</div>
            <Button variant="gradient" size="lg" onClick={() => setPhase("play")}><LuPlay />Mulai Misi</Button>
          </div>
        </Card>
        <Card className="h-fit p-5">
          <h2 className="font-semibold">Data Kapal Sasaran (VOI)</h2>
          <dl className="mt-3 divide-y divide-border text-sm">
            {[["Nama", s.ship.name], ["Jenis", s.ship.type], ["Bendera", s.ship.flag], ["Tonase", s.ship.gt], ["Jumlah awak", `${s.ship.crew} orang`], ["Muatan", s.ship.cargo], ["Pelabuhan terakhir", s.ship.lastPort]].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 py-2.5"><dt className="text-muted-foreground">{k}</dt><dd className="text-right font-medium">{v}</dd></div>
            ))}
          </dl>
        </Card>
      </div>
    </>
  );

  if (phase === "done" && result) {
    const r = rating(result.score);
    return (
      <>
        <PageHeader title="Debrief Misi" crumbs={[...crumbs.slice(0, 1), { label: s.title, href: `simulasi-${s.id}` }, { label: "Debrief" }]} />
        <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
          <Card className="h-fit overflow-hidden text-center">
            <div className="bg-naval p-6 text-white">
              <p className="text-sm text-white/75">Skor Akhir</p>
              <p className="font-heading text-6xl font-bold animate-pop">{result.score}%</p>
              <div className="mt-2 flex justify-center gap-1" aria-label={`${r.stars} dari 3 bintang`}>{[0, 1, 2].map((k) => <LuStar key={k} className={cn("size-7", k < r.stars ? "fill-gold text-gold" : "text-white/30")} />)}</div>
              <p className="mt-2 font-heading text-lg font-semibold">{r.label}</p>
            </div>
            <div className="grid grid-cols-3 divide-x divide-border text-sm">
              <div className="p-3"><p className="font-heading text-lg font-bold">{result.correct}/{result.total}</p><p className="text-xs text-muted-foreground">Tepat</p></div>
              <div className="p-3"><p className="font-heading text-lg font-bold">{pts}</p><p className="text-xs text-muted-foreground">Poin</p></div>
              <div className="p-3"><p className="font-heading text-lg font-bold">{fmtClock(result.timeSpent)}</p><p className="text-xs text-muted-foreground">Waktu</p></div>
            </div>
            <div className="space-y-2 border-t border-border p-5">
              <p className="text-sm text-muted-foreground">{r.note}{timePenalty ? " (−5 karena melebihi waktu acuan)" : ""}</p>
              <Button variant="gradient" className="w-full" onClick={restart}><LuRotateCcw />Ulangi Skenario</Button>
              <Button variant="outline" className="w-full" onClick={() => navigate("simulasi")}>Skenario Lain<LuArrowRight /></Button>
            </div>
          </Card>
          <Card className="p-5 sm:p-6">
            <h2 className="text-lg font-semibold">Ringkasan Keputusan</h2>
            <ol className="mt-4 space-y-3">
              {s.steps.map((st, k) => {
                const c = choices[k];
                const best = st.options.find((o) => o.correct);
                return (
                  <li key={st.id} className="rounded-2xl border border-border p-4">
                    <div className="flex items-start gap-3">
                      {c?.correct ? <LuCircleCheck className="mt-0.5 size-5 shrink-0 text-teal" /> : <LuCircleX className="mt-0.5 size-5 shrink-0 text-red-500" />}
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-muted-foreground">Langkah {k + 1} · {st.phase}</p>
                        <p className="font-semibold">{st.title}</p>
                        <p className="mt-1 text-sm"><span className="text-muted-foreground">Pilihan Anda: </span>{c?.text}</p>
                        {!c?.correct && best && <p className="mt-1 text-sm"><span className="text-muted-foreground">Seharusnya: </span><span className="font-medium text-teal-600 dark:text-teal">{best.text}</span></p>}
                        <p className="mt-1 text-xs text-muted-foreground">{c?.feedback}</p>
                      </div>
                      <span className="text-sm font-bold tabular-nums">+{c?.points ?? 0}</span>
                    </div>
                  </li>
                );
              })}
            </ol>
          </Card>
        </div>
      </>
    );
  }

  const st = s.steps[step];
  const chosen = choices[step] ?? null;
  const over = elapsed > s.timeLimit;
  return (
    <>
      <PageHeader title={s.title} crumbs={crumbs} />
      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <Card className="p-5 sm:p-7">
          <ScenarioStep step={st} index={step} total={s.steps.length} chosen={chosen}
            onChoose={(o) => setChoices((c) => { const n = [...c]; n[step] = o; return n; })}
            onNext={() => (step < s.steps.length - 1 ? setStep(step + 1) : finish())} last={step === s.steps.length - 1} />
        </Card>
        <div className="space-y-4 lg:sticky lg:top-24 lg:h-fit">
          <Card className="grid grid-cols-2 divide-x divide-border">
            <div className="p-4 text-center"><p className="text-xs text-muted-foreground">Skor</p><p className="font-heading text-2xl font-bold tabular-nums">{pts}<span className="text-sm text-muted-foreground">/{max}</span></p></div>
            <div className="p-4 text-center"><p className="text-xs text-muted-foreground">Waktu</p><p className={cn("flex items-center justify-center gap-1 font-heading text-2xl font-bold tabular-nums", over && "text-red-600 dark:text-red-400")}><LuTimer className="size-5" />{fmtClock(Math.max(0, s.timeLimit - elapsed))}</p></div>
          </Card>
          <Card className="p-4">
            <p className="mb-2 text-xs font-semibold text-muted-foreground">Progres misi</p>
            <Progress value={((step + (chosen ? 1 : 0)) / s.steps.length) * 100} />
            <ol className="mt-3 space-y-1.5">
              {s.steps.map((x, k) => (
                <li key={x.id} className={cn("flex items-center gap-2 text-sm", k === step ? "font-semibold" : "text-muted-foreground")}>
                  <span className={cn("grid size-5 place-items-center rounded-full text-[10px] font-bold", choices[k] ? (choices[k].correct ? "bg-teal text-white" : "bg-red-500 text-white") : k === step ? "bg-ocean text-white dark:bg-teal" : "bg-muted")}>{k + 1}</span>
                  <span className="truncate">{x.title}</span>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </div>
    </>
  );
}
