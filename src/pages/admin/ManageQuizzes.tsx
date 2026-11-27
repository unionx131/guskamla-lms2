import { useState } from "react";
import { LuPencil, LuPlus, LuSave, LuTrash2, LuX } from "react-icons/lu";
import { EmptyState, PageHeader } from "@/components/common";
import { Button } from "@/components/ui/button";
import { ConfirmDialog, Dialog } from "@/components/ui/dialog";
import { Badge, Card, Field, Input, Select, Textarea } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import type { Question, Quiz } from "@/data/types";
import { useApp } from "@/lib/store";
import { cn, uid } from "@/lib/utils";

export default function ManageQuizzes() {
  const { content, updateContent } = useApp();
  const toast = useToast();
  const sorted = [...content.quizzes].sort((a, b) => (content.modules.find((m) => m.id === a.moduleId)?.order ?? 99) - (content.modules.find((m) => m.id === b.moduleId)?.order ?? 99));
  const [sel, setSel] = useState(sorted[0]?.id ?? "");
  const quiz = content.quizzes.find((q) => q.id === sel);
  const [settings, setSettings] = useState<Quiz | null>(quiz ?? null);
  const [qEdit, setQEdit] = useState<Question | null>(null);
  const [del, setDel] = useState<Question | null>(null);
  if (settings?.id !== quiz?.id) setSettings(quiz ?? null);

  const patch = (fn: (q: Quiz) => Quiz) => updateContent((c) => ({ ...c, quizzes: c.quizzes.map((x) => (x.id === sel ? fn(x) : x)) }));
  const saveSettings = () => {
    if (!settings) return;
    const pg = Math.min(100, Math.max(1, Number(settings.passingGrade)));
    patch((q) => ({ ...q, title: settings.title, duration: Math.max(1, Number(settings.duration)), passingGrade: pg, maxAttempts: Math.max(1, Number(settings.maxAttempts)) }));
    toast({ title: "Pengaturan kuis disimpan" });
  };
  const saveQ = (qq: Question) => {
    if (!qq.text.trim()) return toast({ title: "Teks soal wajib diisi", tone: "error" });
    if (qq.options.some((o) => !o.trim())) return toast({ title: "Semua opsi harus diisi", tone: "error" });
    patch((q) => ({ ...q, questions: q.questions.some((x) => x.id === qq.id) ? q.questions.map((x) => (x.id === qq.id ? qq : x)) : [...q.questions, qq] }));
    setQEdit(null);
    toast({ title: "Soal disimpan" });
  };

  return (
    <>
      <PageHeader title="Kelola Kuis" desc="Atur soal, batas lulus, durasi, dan jumlah percobaan." crumbs={[{ label: "Dasbor", href: "admin" }, { label: "Kelola Kuis" }]} />
      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <Card className="h-fit p-2">
          <p className="px-3 pt-2 pb-1 text-xs font-semibold text-muted-foreground">Daftar Kuis</p>
          <ul>
            {sorted.map((q) => (
              <li key={q.id}><button onClick={() => setSel(q.id)} aria-current={q.id === sel} className={cn("w-full rounded-xl p-3 text-left text-sm cursor-pointer", q.id === sel ? "bg-ocean/10 font-semibold text-ocean dark:bg-teal/15 dark:text-teal" : "hover:bg-muted")}>
                <span className="block truncate">{q.title}</span><span className="text-xs font-normal text-muted-foreground">{q.questions.length} soal · {q.duration} mnt</span>
              </button></li>
            ))}
          </ul>
        </Card>
        {!quiz || !settings ? <EmptyState title="Pilih kuis" /> : (
          <div className="min-w-0 space-y-6">
            <Card className="p-5">
              <h2 className="font-semibold">Pengaturan</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Field className="sm:col-span-2 lg:col-span-4" label="Judul kuis" htmlFor="qs-t"><Input id="qs-t" value={settings.title} onChange={(e) => setSettings({ ...settings, title: e.target.value })} /></Field>
                <Field label="Durasi (menit)" htmlFor="qs-d"><Input id="qs-d" type="number" min={1} value={settings.duration} onChange={(e) => setSettings({ ...settings, duration: Number(e.target.value) })} /></Field>
                <Field label="Batas lulus (%)" htmlFor="qs-p"><Input id="qs-p" type="number" min={1} max={100} value={settings.passingGrade} onChange={(e) => setSettings({ ...settings, passingGrade: Number(e.target.value) })} /></Field>
                <Field label="Maks. percobaan" htmlFor="qs-a"><Input id="qs-a" type="number" min={1} value={settings.maxAttempts} onChange={(e) => setSettings({ ...settings, maxAttempts: Number(e.target.value) })} /></Field>
                <div className="flex items-end"><Button className="w-full" onClick={saveSettings}><LuSave />Simpan</Button></div>
              </div>
            </Card>
            <Card>
              <div className="flex flex-wrap items-center justify-between gap-3 p-5 pb-3">
                <h2 className="font-semibold">Soal ({quiz.questions.length})</h2>
                <div className="flex gap-2">
                  <Button size="sm" variant="soft" onClick={() => setQEdit({ id: uid("qq"), type: "tf", text: "", options: ["Benar", "Salah"], answer: 0, explanation: "" })}><LuPlus />Benar/Salah</Button>
                  <Button size="sm" onClick={() => setQEdit({ id: uid("qq"), type: "mc", text: "", options: ["", "", "", ""], answer: 0, explanation: "" })}><LuPlus />Pilihan Ganda</Button>
                </div>
              </div>
              {quiz.questions.length === 0 ? <EmptyState className="m-5" title="Belum ada soal" desc="Tambahkan soal pilihan ganda atau benar/salah." /> : (
                <ol className="space-y-2 p-3 sm:p-5 sm:pt-0">
                  {quiz.questions.map((q, i) => (
                    <li key={q.id} className="rounded-2xl border border-border p-4">
                      <div className="flex items-start gap-3">
                        <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-muted text-xs font-bold">{i + 1}</span>
                        <div className="min-w-0 flex-1">
                          <Badge>{q.type === "tf" ? "Benar/Salah" : "Pilihan Ganda"}</Badge>
                          <p className="mt-1.5 text-sm font-semibold">{q.text}</p>
                          <ul className="mt-2 grid gap-1 text-[13px] sm:grid-cols-2">
                            {q.options.map((o, k) => <li key={k} className={cn("rounded-lg px-2 py-1", k === q.answer ? "bg-teal/12 font-semibold text-teal-600 dark:text-teal" : "text-muted-foreground")}>{"ABCDEF"[k]}. {o}</li>)}
                          </ul>
                        </div>
                        <Button size="icon" variant="ghost" aria-label="Ubah soal" onClick={() => setQEdit(q)}><LuPencil /></Button>
                        <Button size="icon" variant="ghost" aria-label="Hapus soal" className="text-red-600 dark:text-red-400" onClick={() => setDel(q)}><LuTrash2 /></Button>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </Card>
          </div>
        )}
      </div>
      {qEdit && <QuestionForm q={qEdit} onClose={() => setQEdit(null)} onSave={saveQ} />}
      <ConfirmDialog open={!!del} onClose={() => setDel(null)} title="Hapus soal?" desc={del?.text ?? ""} onConfirm={() => { patch((q) => ({ ...q, questions: q.questions.filter((x) => x.id !== del?.id) })); toast({ title: "Soal dihapus" }); }} />
    </>
  );
}

function QuestionForm({ q, onClose, onSave }: { q: Question; onClose(): void; onSave(q: Question): void }) {
  const [f, setF] = useState(q);
  const setType = (t: Question["type"]) => setF({ ...f, type: t, options: t === "tf" ? ["Benar", "Salah"] : f.type === "tf" ? ["", "", "", ""] : f.options, answer: 0 });
  return (
    <Dialog open onClose={onClose} size="lg" title="Soal" footer={<><Button variant="outline" onClick={onClose}>Batal</Button><Button onClick={() => onSave(f)}>Simpan Soal</Button></>}>
      <div className="space-y-4">
        <Field label="Jenis soal" htmlFor="qf-type"><Select id="qf-type" value={f.type} onChange={(e) => setType(e.target.value as Question["type"])}><option value="mc">Pilihan ganda</option><option value="tf">Benar / Salah</option></Select></Field>
        <Field label="Pertanyaan" htmlFor="qf-text"><Textarea id="qf-text" rows={3} value={f.text} onChange={(e) => setF({ ...f, text: e.target.value })} /></Field>
        <fieldset>
          <legend className="mb-1.5 text-sm font-medium">Opsi jawaban — pilih yang benar</legend>
          <div className="space-y-2">
            {f.options.map((o, i) => (
              <div key={i} className="flex items-center gap-2">
                <input type="radio" name="answer" checked={f.answer === i} onChange={() => setF({ ...f, answer: i })} aria-label={`Jawaban benar: opsi ${i + 1}`} className="size-5 accent-[#14B8A6]" />
                <Input value={o} disabled={f.type === "tf"} onChange={(e) => setF({ ...f, options: f.options.map((x, k) => (k === i ? e.target.value : x)) })} placeholder={`Opsi ${"ABCDEF"[i]}`} aria-label={`Opsi ${"ABCDEF"[i]}`} />
                {f.type === "mc" && f.options.length > 2 && <Button size="icon" variant="ghost" aria-label="Hapus opsi" onClick={() => setF({ ...f, options: f.options.filter((_, k) => k !== i), answer: f.answer === i ? 0 : f.answer > i ? f.answer - 1 : f.answer })}><LuX /></Button>}
              </div>
            ))}
          </div>
          {f.type === "mc" && f.options.length < 6 && <Button size="sm" variant="ghost" className="mt-2" onClick={() => setF({ ...f, options: [...f.options, ""] })}><LuPlus />Tambah opsi</Button>}
        </fieldset>
        <Field label="Pembahasan" htmlFor="qf-exp" hint="Ditampilkan pada halaman hasil."><Textarea id="qf-exp" rows={2} value={f.explanation} onChange={(e) => setF({ ...f, explanation: e.target.value })} /></Field>
      </div>
    </Dialog>
  );
}
