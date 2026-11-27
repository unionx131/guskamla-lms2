import { useState } from "react";
import { LuArrowDown, LuArrowUp, LuPencil, LuPlus, LuTrash2, LuX } from "react-icons/lu";
import { EmptyState, PageHeader } from "@/components/common";
import { Button } from "@/components/ui/button";
import { ConfirmDialog, Dialog } from "@/components/ui/dialog";
import { Badge, Card, Field, Input, Select, Switch, Textarea } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import type { Scenario, ScenarioStep } from "@/data/types";
import { useApp } from "@/lib/store";
import { cn, uid } from "@/lib/utils";

const blankScenario = (): Scenario => ({ id: uid("s"), title: "", level: "Dasar", threat: "Compliant", timeLimit: 600, situation: "", objective: "", ship: { name: "", type: "Kapal Kargo Umum", flag: "", gt: "", crew: 10, cargo: "", lastPort: "" }, steps: [] });
const blankStep = (): ScenarioStep => ({ id: uid("st"), title: "", phase: "Persiapan", situation: "", options: [
  { id: uid("o"), text: "", points: 10, correct: true, feedback: "" }, { id: uid("o"), text: "", points: 0, correct: false, feedback: "" }, { id: uid("o"), text: "", points: 0, correct: false, feedback: "" },
] });

export default function ManageSimulations() {
  const { content, updateContent } = useApp();
  const toast = useToast();
  const [sel, setSel] = useState(content.scenarios[0]?.id ?? "");
  const [sEdit, setSEdit] = useState<Scenario | null>(null);
  const [stEdit, setStEdit] = useState<ScenarioStep | null>(null);
  const [del, setDel] = useState<{ kind: "s" | "st"; id: string; name: string } | null>(null);
  const s = content.scenarios.find((x) => x.id === sel);
  const patch = (fn: (s: Scenario) => Scenario) => updateContent((c) => ({ ...c, scenarios: c.scenarios.map((x) => (x.id === sel ? fn(x) : x)) }));

  const saveScenario = (x: Scenario) => {
    if (!x.title.trim()) return toast({ title: "Judul skenario wajib diisi", tone: "error" });
    updateContent((c) => ({ ...c, scenarios: c.scenarios.some((y) => y.id === x.id) ? c.scenarios.map((y) => (y.id === x.id ? x : y)) : [...c.scenarios, x] }));
    setSel(x.id); setSEdit(null); toast({ title: "Skenario disimpan" });
  };
  const saveStep = (st: ScenarioStep) => {
    if (!st.title.trim() || !st.situation.trim()) return toast({ title: "Judul dan situasi langkah wajib diisi", tone: "error" });
    if (st.options.length < 3 || st.options.length > 4) return toast({ title: "Gunakan 3–4 opsi", tone: "error" });
    if (!st.options.some((o) => o.correct)) return toast({ title: "Tandai minimal satu opsi benar", tone: "error" });
    if (st.options.some((o) => !o.text.trim())) return toast({ title: "Teks opsi tidak boleh kosong", tone: "error" });
    patch((x) => ({ ...x, steps: x.steps.some((y) => y.id === st.id) ? x.steps.map((y) => (y.id === st.id ? st : y)) : [...x.steps, st] }));
    setStEdit(null); toast({ title: "Langkah disimpan" });
  };
  const moveStep = (i: number, d: number) => patch((x) => { const a = [...x.steps]; const j = i + d; if (j < 0 || j >= a.length) return x; [a[i], a[j]] = [a[j], a[i]]; return { ...x, steps: a }; });

  return (
    <>
      <PageHeader title="Kelola Simulasi" desc="Susun skenario, langkah keputusan, opsi, jawaban benar, dan umpan balik." crumbs={[{ label: "Dasbor", href: "admin" }, { label: "Kelola Simulasi" }]}
        action={<Button variant="gradient" onClick={() => setSEdit(blankScenario())}><LuPlus />Skenario Baru</Button>} />
      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        <Card className="h-fit p-2">
          {content.scenarios.length === 0 ? <p className="p-4 text-sm text-muted-foreground">Belum ada skenario.</p> : content.scenarios.map((x) => (
            <button key={x.id} onClick={() => setSel(x.id)} aria-current={x.id === sel} className={cn("w-full rounded-xl p-3 text-left cursor-pointer", x.id === sel ? "bg-ocean/10 dark:bg-teal/15" : "hover:bg-muted")}>
              <p className={cn("text-sm font-semibold", x.id === sel && "text-ocean dark:text-teal")}>{x.title}</p>
              <p className="text-xs text-muted-foreground">{x.level} · {x.threat} · {x.steps.length} langkah</p>
            </button>
          ))}
        </Card>
        {!s ? <EmptyState title="Pilih atau buat skenario" /> : (
          <div className="min-w-0 space-y-6">
            <Card className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0"><div className="flex flex-wrap gap-2"><Badge tone="ocean">{s.level}</Badge><Badge tone="gold">{s.threat}</Badge><Badge>{Math.round(s.timeLimit / 60)} menit</Badge></div><h2 className="mt-2 text-lg font-semibold">{s.title}</h2></div>
                <div className="flex gap-1">
                  <Button size="sm" variant="outline" onClick={() => setSEdit(s)}><LuPencil />Ubah</Button>
                  <Button size="sm" variant="ghost" className="text-red-600 dark:text-red-400" onClick={() => setDel({ kind: "s", id: s.id, name: s.title })}><LuTrash2 />Hapus</Button>
                </div>
              </div>
              <p className="mt-3 text-sm text-muted-foreground">{s.situation}</p>
              <p className="mt-2 text-sm"><span className="font-semibold">Tujuan: </span>{s.objective}</p>
              <p className="mt-2 text-xs text-muted-foreground">VOI: {s.ship.name} · {s.ship.type} · {s.ship.flag} · {s.ship.crew} awak</p>
            </Card>
            <Card>
              <div className="flex items-center justify-between p-5 pb-3"><h2 className="font-semibold">Langkah Keputusan</h2><Button size="sm" onClick={() => setStEdit(blankStep())}><LuPlus />Tambah Langkah</Button></div>
              {s.steps.length === 0 ? <EmptyState className="m-5" title="Belum ada langkah" /> : (
                <ol className="space-y-2 p-3 sm:p-5 sm:pt-0">
                  {s.steps.map((st, i) => (
                    <li key={st.id} className="rounded-2xl border border-border p-4">
                      <div className="flex items-start gap-3">
                        <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-navy text-xs font-bold text-white dark:bg-white/10">{i + 1}</span>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-muted-foreground">{st.phase}</p>
                          <p className="font-semibold">{st.title}</p>
                          <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{st.situation}</p>
                          <ul className="mt-2 space-y-1 text-[13px]">
                            {st.options.map((o) => <li key={o.id} className={cn("flex gap-2 rounded-lg px-2 py-1", o.correct ? "bg-teal/12 text-teal-700 dark:text-teal" : "text-muted-foreground")}><span className="shrink-0 font-semibold">{o.points} poin</span><span className="min-w-0 truncate">{o.text}</span></li>)}
                          </ul>
                        </div>
                        <div className="flex flex-col sm:flex-row">
                          <Button size="icon" variant="ghost" aria-label="Naikkan" disabled={i === 0} onClick={() => moveStep(i, -1)}><LuArrowUp /></Button>
                          <Button size="icon" variant="ghost" aria-label="Turunkan" disabled={i === s.steps.length - 1} onClick={() => moveStep(i, 1)}><LuArrowDown /></Button>
                          <Button size="icon" variant="ghost" aria-label="Ubah langkah" onClick={() => setStEdit(st)}><LuPencil /></Button>
                          <Button size="icon" variant="ghost" aria-label="Hapus langkah" className="text-red-600 dark:text-red-400" onClick={() => setDel({ kind: "st", id: st.id, name: st.title })}><LuTrash2 /></Button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </Card>
          </div>
        )}
      </div>
      {sEdit && <ScenarioForm s={sEdit} onClose={() => setSEdit(null)} onSave={saveScenario} />}
      {stEdit && <StepForm st={stEdit} onClose={() => setStEdit(null)} onSave={saveStep} />}
      <ConfirmDialog open={!!del} onClose={() => setDel(null)} title={`Hapus ${del?.kind === "s" ? "skenario" : "langkah"}?`} desc={`“${del?.name}” akan dihapus.`}
        onConfirm={() => {
          if (del?.kind === "s") { updateContent((c) => ({ ...c, scenarios: c.scenarios.filter((x) => x.id !== del.id) })); setSel(content.scenarios.find((x) => x.id !== del.id)?.id ?? ""); }
          else patch((x) => ({ ...x, steps: x.steps.filter((y) => y.id !== del?.id) }));
          toast({ title: "Dihapus" });
        }} />
    </>
  );
}

function ScenarioForm({ s, onClose, onSave }: { s: Scenario; onClose(): void; onSave(s: Scenario): void }) {
  const [f, setF] = useState(s);
  const ship = (k: keyof Scenario["ship"], v: string | number) => setF({ ...f, ship: { ...f.ship, [k]: v } });
  return (
    <Dialog open onClose={onClose} size="lg" title={s.title ? "Ubah Skenario" : "Skenario Baru"} footer={<><Button variant="outline" onClick={onClose}>Batal</Button><Button onClick={() => onSave(f)}>Simpan</Button></>}>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field className="sm:col-span-3" label="Judul" htmlFor="sf-t"><Input id="sf-t" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="Skenario 4: …" /></Field>
        <Field label="Tingkat" htmlFor="sf-l"><Select id="sf-l" value={f.level} onChange={(e) => setF({ ...f, level: e.target.value as Scenario["level"] })}><option>Dasar</option><option>Menengah</option><option>Lanjut</option></Select></Field>
        <Field label="Eskalasi ancaman" htmlFor="sf-th"><Select id="sf-th" value={f.threat} onChange={(e) => setF({ ...f, threat: e.target.value as Scenario["threat"] })}><option>Compliant</option><option>Non-Compliant</option><option>Opposed</option></Select></Field>
        <Field label="Waktu acuan (menit)" htmlFor="sf-tm"><Input id="sf-tm" type="number" min={1} value={Math.round(f.timeLimit / 60)} onChange={(e) => setF({ ...f, timeLimit: Math.max(1, Number(e.target.value)) * 60 })} /></Field>
        <Field className="sm:col-span-3" label="Situasi" htmlFor="sf-s"><Textarea id="sf-s" rows={3} value={f.situation} onChange={(e) => setF({ ...f, situation: e.target.value })} /></Field>
        <Field className="sm:col-span-3" label="Tujuan" htmlFor="sf-o"><Textarea id="sf-o" rows={2} value={f.objective} onChange={(e) => setF({ ...f, objective: e.target.value })} /></Field>
        <p className="text-sm font-semibold sm:col-span-3">Data kapal sasaran</p>
        <Field label="Nama kapal" htmlFor="sh-n"><Input id="sh-n" value={f.ship.name} onChange={(e) => ship("name", e.target.value)} /></Field>
        <Field label="Jenis" htmlFor="sh-t"><Input id="sh-t" value={f.ship.type} onChange={(e) => ship("type", e.target.value)} /></Field>
        <Field label="Bendera" htmlFor="sh-f"><Input id="sh-f" value={f.ship.flag} onChange={(e) => ship("flag", e.target.value)} /></Field>
        <Field label="Tonase" htmlFor="sh-g"><Input id="sh-g" value={f.ship.gt} onChange={(e) => ship("gt", e.target.value)} /></Field>
        <Field label="Jumlah awak" htmlFor="sh-c"><Input id="sh-c" type="number" value={f.ship.crew} onChange={(e) => ship("crew", Number(e.target.value))} /></Field>
        <Field label="Muatan" htmlFor="sh-m"><Input id="sh-m" value={f.ship.cargo} onChange={(e) => ship("cargo", e.target.value)} /></Field>
        <Field className="sm:col-span-3" label="Pelabuhan terakhir" htmlFor="sh-p"><Input id="sh-p" value={f.ship.lastPort} onChange={(e) => ship("lastPort", e.target.value)} /></Field>
      </div>
    </Dialog>
  );
}

function StepForm({ st, onClose, onSave }: { st: ScenarioStep; onClose(): void; onSave(s: ScenarioStep): void }) {
  const [f, setF] = useState(st);
  const opt = (i: number, p: Partial<ScenarioStep["options"][number]>) => setF({ ...f, options: f.options.map((o, k) => (k === i ? { ...o, ...p } : o)) });
  return (
    <Dialog open onClose={onClose} size="lg" title="Langkah Keputusan" footer={<><Button variant="outline" onClick={onClose}>Batal</Button><Button onClick={() => onSave(f)}>Simpan Langkah</Button></>}>
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-[1fr_200px]">
          <Field label="Judul langkah" htmlFor="st-t"><Input id="st-t" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field>
          <Field label="Tahap" htmlFor="st-p"><Select id="st-p" value={f.phase} onChange={(e) => setF({ ...f, phase: e.target.value })}>{["Perencanaan", "Persiapan", "Visit", "Board", "Search", "Seizure", "Pengakhiran", "Komando"].map((p) => <option key={p}>{p}</option>)}</Select></Field>
        </div>
        <Field label="Situasi / pertanyaan" htmlFor="st-s"><Textarea id="st-s" rows={3} value={f.situation} onChange={(e) => setF({ ...f, situation: e.target.value })} /></Field>
        <div className="space-y-3">
          <p className="text-sm font-medium">Opsi (3–4)</p>
          {f.options.map((o, i) => (
            <div key={o.id} className={cn("rounded-2xl border p-3", o.correct ? "border-teal bg-teal/5" : "border-border")}>
              <div className="flex items-center gap-2">
                <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-muted text-xs font-bold">{"ABCD"[i]}</span>
                <Input value={o.text} onChange={(e) => opt(i, { text: e.target.value })} placeholder="Teks tindakan" aria-label={`Teks opsi ${"ABCD"[i]}`} />
                {f.options.length > 3 && <Button size="icon" variant="ghost" aria-label="Hapus opsi" onClick={() => setF({ ...f, options: f.options.filter((_, k) => k !== i) })}><LuX /></Button>}
              </div>
              <div className="mt-2 grid gap-2 sm:grid-cols-[auto_110px_1fr] sm:items-center">
                <label className="flex items-center gap-2 text-sm"><Switch checked={o.correct} onChange={(v) => opt(i, { correct: v, points: v ? Math.max(o.points, 10) : o.points })} label={`Opsi ${"ABCD"[i]} benar`} />Benar</label>
                <Input type="number" min={0} max={10} value={o.points} onChange={(e) => opt(i, { points: Math.min(10, Math.max(0, Number(e.target.value))) })} aria-label="Poin" />
                <Input value={o.feedback} onChange={(e) => opt(i, { feedback: e.target.value })} placeholder="Umpan balik / penjelasan" aria-label="Umpan balik" />
              </div>
            </div>
          ))}
          {f.options.length < 4 && <Button size="sm" variant="ghost" onClick={() => setF({ ...f, options: [...f.options, { id: uid("o"), text: "", points: 0, correct: false, feedback: "" }] })}><LuPlus />Tambah opsi</Button>}
        </div>
      </div>
    </Dialog>
  );
}
