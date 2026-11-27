import { useState } from "react";
import { LuCalendarDays, LuMegaphone, LuPencil, LuPlus, LuTrash2 } from "react-icons/lu";
import { EmptyState, PageHeader, kindLabel, kindTone, priorityTone } from "@/components/common";
import { Button } from "@/components/ui/button";
import { ConfirmDialog, Dialog } from "@/components/ui/dialog";
import { Badge, Card, Field, Input, Select, Tabs, Textarea } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import type { Announcement, Priority, ScheduleItem, SessionKind } from "@/data/types";
import { sortedModules } from "@/lib/progress";
import { useApp } from "@/lib/store";
import { fmtDate, todayISO, uid } from "@/lib/utils";
import { priorityLabel } from "../Announcements";

export default function ManageAnnouncements() {
  const { content, updateContent, user } = useApp();
  const toast = useToast();
  const [tab, setTab] = useState<"pengumuman" | "jadwal">("pengumuman");
  const [aEdit, setAEdit] = useState<Announcement | null>(null);
  const [sEdit, setSEdit] = useState<ScheduleItem | null>(null);
  const [del, setDel] = useState<{ kind: "a" | "s"; id: string; name: string } | null>(null);
  const anns = [...content.announcements].sort((a, b) => b.date.localeCompare(a.date));
  const sched = [...content.schedule].sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start));

  const saveA = (a: Announcement) => {
    if (!a.title.trim() || !a.body.trim()) return toast({ title: "Judul dan isi wajib diisi", tone: "error" });
    updateContent((c) => ({ ...c, announcements: c.announcements.some((x) => x.id === a.id) ? c.announcements.map((x) => (x.id === a.id ? a : x)) : [a, ...c.announcements] }));
    setAEdit(null); toast({ title: "Pengumuman disimpan" });
  };
  const saveS = (s: ScheduleItem) => {
    if (!s.title.trim() || !s.date) return toast({ title: "Judul dan tanggal wajib diisi", tone: "error" });
    if (s.end <= s.start) return toast({ title: "Jam selesai harus setelah jam mulai", tone: "error" });
    updateContent((c) => ({ ...c, schedule: c.schedule.some((x) => x.id === s.id) ? c.schedule.map((x) => (x.id === s.id ? s : x)) : [...c.schedule, s] }));
    setSEdit(null); toast({ title: "Jadwal disimpan" });
  };

  return (
    <>
      <PageHeader title="Pengumuman & Jadwal" desc="Kelola informasi dan kalender latihan untuk peserta." crumbs={[{ label: "Dasbor", href: "admin" }, { label: "Pengumuman & Jadwal" }]}
        action={tab === "pengumuman"
          ? <Button variant="gradient" onClick={() => setAEdit({ id: uid("a"), title: "", body: "", priority: "sedang", date: todayISO(), author: `${user!.pangkat} ${user!.name}` })}><LuPlus />Pengumuman</Button>
          : <Button variant="gradient" onClick={() => setSEdit({ id: uid("j"), title: "", kind: "teori", date: todayISO(), start: "08:00", end: "10:00", location: "Ruang Kelas Guskamla", instructor: `${user!.pangkat} ${user!.name}` })}><LuPlus />Sesi Jadwal</Button>} />
      <Tabs className="mb-5" value={tab} onChange={setTab} items={[{ value: "pengumuman", label: <><LuMegaphone />Pengumuman ({anns.length})</> }, { value: "jadwal", label: <><LuCalendarDays />Jadwal ({sched.length})</> }]} />
      {tab === "pengumuman" ? (anns.length === 0 ? <EmptyState title="Belum ada pengumuman" /> : (
        <div className="space-y-3">
          {anns.map((a) => (
            <Card key={a.id} className="flex items-start gap-3 p-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2"><Badge tone={priorityTone[a.priority]}>{priorityLabel[a.priority]}</Badge><span className="text-xs text-muted-foreground">{fmtDate(a.date)} · {a.author}</span></div>
                <p className="mt-1.5 font-semibold">{a.title}</p>
                <p className="line-clamp-2 text-sm text-muted-foreground">{a.body}</p>
              </div>
              <Button size="icon" variant="ghost" aria-label="Ubah" onClick={() => setAEdit(a)}><LuPencil /></Button>
              <Button size="icon" variant="ghost" aria-label="Hapus" className="text-red-600 dark:text-red-400" onClick={() => setDel({ kind: "a", id: a.id, name: a.title })}><LuTrash2 /></Button>
            </Card>
          ))}
        </div>
      )) : (sched.length === 0 ? <EmptyState title="Belum ada jadwal" /> : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="bg-muted/60 text-left text-xs text-muted-foreground"><tr><th className="px-4 py-3">Tanggal</th><th className="px-4 py-3">Waktu</th><th className="px-4 py-3">Sesi</th><th className="px-4 py-3">Lokasi</th><th className="px-4 py-3"><span className="sr-only">Aksi</span></th></tr></thead>
              <tbody className="divide-y divide-border">
                {sched.map((s) => (
                  <tr key={s.id} className="hover:bg-muted/40">
                    <td className="px-4 py-3 whitespace-nowrap">{fmtDate(s.date, true)}</td>
                    <td className="px-4 py-3 whitespace-nowrap tabular-nums">{s.start}–{s.end}</td>
                    <td className="px-4 py-3"><Badge tone={kindTone[s.kind]}>{kindLabel[s.kind]}</Badge><p className="mt-1 font-medium">{s.title}</p><p className="text-xs text-muted-foreground">{s.instructor}</p></td>
                    <td className="px-4 py-3 text-muted-foreground">{s.location}</td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <Button size="icon" variant="ghost" aria-label="Ubah" onClick={() => setSEdit(s)}><LuPencil /></Button>
                      <Button size="icon" variant="ghost" aria-label="Hapus" className="text-red-600 dark:text-red-400" onClick={() => setDel({ kind: "s", id: s.id, name: s.title })}><LuTrash2 /></Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ))}
      {aEdit && <AnnForm a={aEdit} onClose={() => setAEdit(null)} onSave={saveA} />}
      {sEdit && <SchedForm s={sEdit} onClose={() => setSEdit(null)} onSave={saveS} />}
      <ConfirmDialog open={!!del} onClose={() => setDel(null)} title="Hapus item?" desc={`“${del?.name}” akan dihapus.`}
        onConfirm={() => { updateContent((c) => del?.kind === "a" ? { ...c, announcements: c.announcements.filter((x) => x.id !== del.id) } : { ...c, schedule: c.schedule.filter((x) => x.id !== del?.id) }); toast({ title: "Dihapus" }); }} />
    </>
  );
}

function AnnForm({ a, onClose, onSave }: { a: Announcement; onClose(): void; onSave(a: Announcement): void }) {
  const [f, setF] = useState(a);
  return (
    <Dialog open onClose={onClose} title={a.title ? "Ubah Pengumuman" : "Pengumuman Baru"} footer={<><Button variant="outline" onClick={onClose}>Batal</Button><Button onClick={() => onSave(f)}>Simpan</Button></>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field className="sm:col-span-2" label="Judul" htmlFor="af-t"><Input id="af-t" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field>
        <Field label="Prioritas" htmlFor="af-p"><Select id="af-p" value={f.priority} onChange={(e) => setF({ ...f, priority: e.target.value as Priority })}><option value="tinggi">Tinggi</option><option value="sedang">Sedang</option><option value="rendah">Rendah (info)</option></Select></Field>
        <Field label="Tanggal" htmlFor="af-d"><Input id="af-d" type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></Field>
        <Field className="sm:col-span-2" label="Isi" htmlFor="af-b"><Textarea id="af-b" rows={5} value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} /></Field>
      </div>
    </Dialog>
  );
}

function SchedForm({ s, onClose, onSave }: { s: ScheduleItem; onClose(): void; onSave(s: ScheduleItem): void }) {
  const { content } = useApp();
  const [f, setF] = useState(s);
  return (
    <Dialog open onClose={onClose} title={s.title ? "Ubah Sesi" : "Sesi Baru"} footer={<><Button variant="outline" onClick={onClose}>Batal</Button><Button onClick={() => onSave(f)}>Simpan</Button></>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field className="sm:col-span-2" label="Judul sesi" htmlFor="sf2-t"><Input id="sf2-t" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field>
        <Field label="Jenis" htmlFor="sf2-k"><Select id="sf2-k" value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value as SessionKind })}><option value="teori">Teori</option><option value="praktik">Praktik</option><option value="ujian">Ujian</option></Select></Field>
        <Field label="Tanggal" htmlFor="sf2-d"><Input id="sf2-d" type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></Field>
        <Field label="Mulai" htmlFor="sf2-s"><Input id="sf2-s" type="time" value={f.start} onChange={(e) => setF({ ...f, start: e.target.value })} /></Field>
        <Field label="Selesai" htmlFor="sf2-e"><Input id="sf2-e" type="time" value={f.end} onChange={(e) => setF({ ...f, end: e.target.value })} /></Field>
        <Field className="sm:col-span-2" label="Lokasi" htmlFor="sf2-l"><Input id="sf2-l" value={f.location} onChange={(e) => setF({ ...f, location: e.target.value })} /></Field>
        <Field label="Instruktur" htmlFor="sf2-i"><Input id="sf2-i" value={f.instructor} onChange={(e) => setF({ ...f, instructor: e.target.value })} /></Field>
        <Field label="Modul terkait" htmlFor="sf2-m"><Select id="sf2-m" value={f.moduleId ?? ""} onChange={(e) => setF({ ...f, moduleId: e.target.value || undefined })}><option value="">— Tidak ada —</option>{sortedModules(content).map((m) => <option key={m.id} value={m.id}>Modul {m.order}</option>)}</Select></Field>
      </div>
    </Dialog>
  );
}
