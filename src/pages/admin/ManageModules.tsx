import { useState } from "react";
import { LuArrowDown, LuArrowUp, LuChevronDown, LuFileText, LuPencil, LuPlus, LuRotateCcw, LuTrash2, LuUpload, LuVideo } from "react-icons/lu";
import { NavalArt } from "@/components/Art";
import { EmptyState, PageHeader } from "@/components/common";
import { Button } from "@/components/ui/button";
import { ConfirmDialog, Dialog } from "@/components/ui/dialog";
import { Badge, Card, Field, Input, Select, Textarea } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import type { CoverTheme, Lesson, Module } from "@/data/types";
import { lessonsOf, moduleDuration, sortedModules } from "@/lib/progress";
import { useApp } from "@/lib/store";
import { cn, fmtMinutes, uid } from "@/lib/utils";

const covers: { v: CoverTheme; l: string }[] = [{ v: "law", l: "Hukum" }, { v: "plan", l: "Perencanaan" }, { v: "approach", l: "Pendekatan" }, { v: "board", l: "Boarding" }, { v: "search", l: "Pemeriksaan" }, { v: "seize", l: "Penyitaan" }, { v: "report", l: "Pelaporan" }];

export default function ManageModules() {
  const { content, updateContent, resetContent, user } = useApp();
  const toast = useToast();
  const mods = sortedModules(content);
  const [open, setOpen] = useState<string | null>(mods[0]?.id ?? null);
  const [mEdit, setMEdit] = useState<Module | null>(null);
  const [lEdit, setLEdit] = useState<Lesson | null>(null);
  const [del, setDel] = useState<{ kind: "m" | "l"; id: string; name: string } | null>(null);
  const [reset, setReset] = useState(false);

  const moveModule = (id: string, d: number) => updateContent((c) => {
    const s = sortedModules(c);
    const i = s.findIndex((m) => m.id === id), j = i + d;
    if (j < 0 || j >= s.length) return c;
    [s[i], s[j]] = [s[j], s[i]];
    return { ...c, modules: s.map((m, k) => ({ ...m, order: k + 1 })) };
  });
  const moveLesson = (l: Lesson, d: number) => updateContent((c) => {
    const s = lessonsOf(c, l.moduleId);
    const i = s.findIndex((x) => x.id === l.id), j = i + d;
    if (j < 0 || j >= s.length) return c;
    [s[i], s[j]] = [s[j], s[i]];
    const ord = new Map(s.map((x, k) => [x.id, k + 1]));
    return { ...c, lessons: c.lessons.map((x) => (ord.has(x.id) ? { ...x, order: ord.get(x.id)! } : x)) };
  });
  const saveModule = (m: Module) => {
    if (!m.title.trim()) return toast({ title: "Judul modul wajib diisi", tone: "error" });
    updateContent((c) => {
      const exists = c.modules.some((x) => x.id === m.id);
      if (exists) return { ...c, modules: c.modules.map((x) => (x.id === m.id ? m : x)) };
      return { ...c, modules: [...c.modules, m], quizzes: [...c.quizzes, { id: m.quizId, moduleId: m.id, title: `Kuis Modul ${m.order} – ${m.title}`, duration: 10, passingGrade: 80, maxAttempts: 3, questions: [] }] };
    });
    setMEdit(null);
    setOpen(m.id);
    toast({ title: "Modul disimpan" });
  };
  const saveLesson = (l: Lesson) => {
    if (!l.title.trim()) return toast({ title: "Judul materi wajib diisi", tone: "error" });
    updateContent((c) => ({ ...c, lessons: c.lessons.some((x) => x.id === l.id) ? c.lessons.map((x) => (x.id === l.id ? l : x)) : [...c.lessons, l] }));
    setLEdit(null);
    toast({ title: "Materi disimpan" });
  };
  const doDelete = () => {
    if (!del) return;
    if (del.kind === "m") updateContent((c) => {
      const m = c.modules.find((x) => x.id === del.id);
      const rest = sortedModules({ ...c, modules: c.modules.filter((x) => x.id !== del.id) }).map((x, k) => ({ ...x, order: k + 1 }));
      return { ...c, modules: rest, lessons: c.lessons.filter((l) => l.moduleId !== del.id), quizzes: c.quizzes.filter((q) => q.id !== m?.quizId) };
    });
    else updateContent((c) => ({ ...c, lessons: c.lessons.filter((l) => l.id !== del.id) }));
    toast({ title: `${del.kind === "m" ? "Modul" : "Materi"} dihapus` });
  };
  const newModule = (): Module => { const id = uid("m"); return { id, order: mods.length + 1, title: "", description: "", bab: "", cover: "law", duration: 0, quizId: uid("q") }; };
  const newLesson = (m: Module): Lesson => ({ id: uid("l"), moduleId: m.id, order: lessonsOf(content, m.id).length + 1, title: "", duration: 15, videoUrl: "", pdfName: "", summary: "", content: [], keyPoints: [] });

  return (
    <>
      <PageHeader title="Kelola Modul & Materi" desc="Tambah, ubah, urutkan, dan hapus modul serta materi pembelajaran." crumbs={[{ label: "Dasbor", href: "admin" }, { label: "Kelola Modul" }]}
        action={<div className="flex flex-wrap gap-2">{user!.role === "admin" && <Button variant="outline" onClick={() => setReset(true)}><LuRotateCcw />Pulihkan Konten Awal</Button>}<Button variant="gradient" onClick={() => setMEdit(newModule())}><LuPlus />Modul Baru</Button></div>} />
      {mods.length === 0 ? <EmptyState title="Belum ada modul" action={<Button onClick={() => setMEdit(newModule())}><LuPlus />Tambah Modul</Button>} /> : (
        <div className="space-y-3">
          {mods.map((m, i) => {
            const ls = lessonsOf(content, m.id);
            const isOpen = open === m.id;
            return (
              <Card key={m.id} className="overflow-hidden">
                <div className="flex items-center gap-3 p-3 sm:p-4">
                  <NavalArt theme={m.cover} label="" showIcon={false} className="hidden h-14 w-24 shrink-0 rounded-xl sm:block" />
                  <button onClick={() => setOpen(isOpen ? null : m.id)} aria-expanded={isOpen} className="min-w-0 flex-1 text-left cursor-pointer">
                    <p className="text-xs font-semibold text-muted-foreground">Modul {m.order} · {m.bab || "—"}</p>
                    <p className="truncate font-semibold">{m.title}</p>
                    <p className="text-xs text-muted-foreground">{ls.length} materi · {fmtMinutes(moduleDuration(content, m))}</p>
                  </button>
                  <div className="flex shrink-0 items-center">
                    <Button size="icon" variant="ghost" aria-label="Naikkan" disabled={i === 0} onClick={() => moveModule(m.id, -1)}><LuArrowUp /></Button>
                    <Button size="icon" variant="ghost" aria-label="Turunkan" disabled={i === mods.length - 1} onClick={() => moveModule(m.id, 1)}><LuArrowDown /></Button>
                    <Button size="icon" variant="ghost" aria-label="Ubah modul" onClick={() => setMEdit(m)}><LuPencil /></Button>
                    <Button size="icon" variant="ghost" aria-label="Hapus modul" className="text-red-600 dark:text-red-400" onClick={() => setDel({ kind: "m", id: m.id, name: m.title })}><LuTrash2 /></Button>
                    <Button size="icon" variant="ghost" aria-label={isOpen ? "Tutup" : "Buka"} onClick={() => setOpen(isOpen ? null : m.id)}><LuChevronDown className={cn("transition", isOpen && "rotate-180")} /></Button>
                  </div>
                </div>
                {isOpen && (
                  <div className="border-t border-border bg-muted/40 p-3 sm:p-4 animate-fade-in">
                    <ul className="space-y-2">
                      {ls.map((l, k) => (
                        <li key={l.id} className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
                          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-ocean/10 text-sm font-bold text-ocean dark:bg-teal/15 dark:text-teal">{l.order}</span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold">{l.title}</p>
                            <p className="flex flex-wrap gap-x-3 text-xs text-muted-foreground"><span>{l.duration} mnt</span><span className="inline-flex items-center gap-1"><LuVideo className="size-3" />{l.videoUrl ? "Video" : "Tanpa video"}</span><span className="inline-flex items-center gap-1"><LuFileText className="size-3" />{l.pdfName ? "PDF" : "Tanpa PDF"}</span></p>
                          </div>
                          <Button size="icon" variant="ghost" aria-label="Naikkan materi" disabled={k === 0} onClick={() => moveLesson(l, -1)}><LuArrowUp /></Button>
                          <Button size="icon" variant="ghost" aria-label="Turunkan materi" disabled={k === ls.length - 1} onClick={() => moveLesson(l, 1)}><LuArrowDown /></Button>
                          <Button size="icon" variant="ghost" aria-label="Ubah materi" onClick={() => setLEdit(l)}><LuPencil /></Button>
                          <Button size="icon" variant="ghost" aria-label="Hapus materi" className="text-red-600 dark:text-red-400" onClick={() => setDel({ kind: "l", id: l.id, name: l.title })}><LuTrash2 /></Button>
                        </li>
                      ))}
                      {ls.length === 0 && <li className="rounded-xl border border-dashed border-border p-4 text-center text-sm text-muted-foreground">Belum ada materi.</li>}
                    </ul>
                    <Button size="sm" variant="soft" className="mt-3" onClick={() => setLEdit(newLesson(m))}><LuPlus />Tambah Materi</Button>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
      {mEdit && <ModuleForm m={mEdit} onClose={() => setMEdit(null)} onSave={saveModule} />}
      {lEdit && <LessonForm l={lEdit} onClose={() => setLEdit(null)} onSave={saveLesson} />}
      <ConfirmDialog open={!!del} onClose={() => setDel(null)} onConfirm={doDelete} title={`Hapus ${del?.kind === "m" ? "modul" : "materi"}?`}
        desc={del?.kind === "m" ? `“${del?.name}” beserta seluruh materi dan kuisnya akan dihapus.` : `Materi “${del?.name}” akan dihapus.`} />
      <ConfirmDialog open={reset} onClose={() => setReset(false)} onConfirm={() => { resetContent(); toast({ title: "Konten dipulihkan ke versi awal" }); }} confirmLabel="Pulihkan" title="Pulihkan konten awal?"
        desc="Semua perubahan modul, materi, kuis, simulasi, pengumuman, jadwal, dan forum akan dikembalikan ke data awal." />
    </>
  );
}

function ModuleForm({ m, onClose, onSave }: { m: Module; onClose(): void; onSave(m: Module): void }) {
  const [f, setF] = useState(m);
  return (
    <Dialog open onClose={onClose} title={m.title ? "Ubah Modul" : "Modul Baru"} footer={<><Button variant="outline" onClick={onClose}>Batal</Button><Button onClick={() => onSave(f)}>Simpan</Button></>}>
      <div className="space-y-4">
        <Field label="Judul modul" htmlFor="mf-t"><Input id="mf-t" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field>
        <Field label="Deskripsi singkat" htmlFor="mf-d"><Textarea id="mf-d" rows={3} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Rujukan Bab Juknis" htmlFor="mf-b"><Input id="mf-b" value={f.bab} onChange={(e) => setF({ ...f, bab: e.target.value })} placeholder="Contoh: Bab V" /></Field>
          <Field label="Tema sampul" htmlFor="mf-c"><Select id="mf-c" value={f.cover} onChange={(e) => setF({ ...f, cover: e.target.value as CoverTheme })}>{covers.map((c) => <option key={c.v} value={c.v}>{c.l}</option>)}</Select></Field>
        </div>
        <NavalArt theme={f.cover} label="Pratinjau sampul" className="aspect-[16/7] rounded-xl" />
      </div>
    </Dialog>
  );
}

function LessonForm({ l, onClose, onSave }: { l: Lesson; onClose(): void; onSave(l: Lesson): void }) {
  const [f, setF] = useState({ ...l, contentText: l.content.join("\n"), keyText: l.keyPoints.join("\n") });
  const save = () => onSave({ id: f.id, moduleId: f.moduleId, order: f.order, title: f.title, duration: Number(f.duration) || 0, videoUrl: f.videoUrl, pdfName: f.pdfName, summary: f.summary,
    content: f.contentText.split("\n").map((s) => s.trim()).filter(Boolean), keyPoints: f.keyText.split("\n").map((s) => s.trim()).filter(Boolean) });
  return (
    <Dialog open onClose={onClose} size="lg" title={l.title ? "Ubah Materi" : "Materi Baru"} footer={<><Button variant="outline" onClick={onClose}>Batal</Button><Button onClick={save}>Simpan</Button></>}>
      <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
        <Field label="Judul materi" htmlFor="lf-t"><Input id="lf-t" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field>
        <Field label="Durasi (menit)" htmlFor="lf-d"><Input id="lf-d" type="number" min={1} value={f.duration} onChange={(e) => setF({ ...f, duration: Number(e.target.value) })} /></Field>
        <Field className="sm:col-span-2" label="Ringkasan" htmlFor="lf-s"><Input id="lf-s" value={f.summary} onChange={(e) => setF({ ...f, summary: e.target.value })} /></Field>
        <Field className="sm:col-span-2" label="URL video" htmlFor="lf-v" hint="Contoh: tautan video internal / YouTube unlisted"><Input id="lf-v" type="url" value={f.videoUrl} onChange={(e) => setF({ ...f, videoUrl: e.target.value })} placeholder="https://" /></Field>
        <div className="sm:col-span-2">
          <p className="mb-1.5 text-sm font-medium">Berkas PDF</p>
          <label className="flex cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed border-border p-4 hover:bg-muted">
            <LuUpload className="size-5 text-muted-foreground" />
            <span className="min-w-0 flex-1 text-sm">{f.pdfName ? <><Badge tone="ocean">PDF</Badge> <span className="ml-1 break-all">{f.pdfName}</span></> : <span className="text-muted-foreground">Pilih berkas PDF (placeholder — disimpan nama berkasnya)</span>}</span>
            <input type="file" accept="application/pdf" className="sr-only" onChange={(e) => e.target.files?.[0] && setF({ ...f, pdfName: e.target.files[0].name })} />
          </label>
        </div>
        <Field className="sm:col-span-2" label="Isi bacaan" htmlFor="lf-c" hint="Satu paragraf per baris. Awali dengan “• ” untuk butir."><Textarea id="lf-c" rows={8} value={f.contentText} onChange={(e) => setF({ ...f, contentText: e.target.value })} /></Field>
        <Field className="sm:col-span-2" label="Poin kunci" htmlFor="lf-k" hint="Satu poin per baris."><Textarea id="lf-k" rows={4} value={f.keyText} onChange={(e) => setF({ ...f, keyText: e.target.value })} /></Field>
      </div>
    </Dialog>
  );
}
