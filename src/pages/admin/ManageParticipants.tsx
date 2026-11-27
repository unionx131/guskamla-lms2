import { useMemo, useState } from "react";
import { LuArrowDownUp, LuDownload, LuEraser, LuEye, LuSearch } from "react-icons/lu";
import { Avatar } from "@/components/Art";
import { EmptyState, PageHeader } from "@/components/common";
import { Button } from "@/components/ui/button";
import { ConfirmDialog, Dialog } from "@/components/ui/dialog";
import { Badge, Card, Input, Progress, Select } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { useCohort, type CohortRow } from "@/lib/cohort";
import { saveText } from "@/lib/download";
import { repo } from "@/lib/repository";
import { sortedModules } from "@/lib/progress";
import { useApp } from "@/lib/store";
import { cn, fmtDate, toCSV, todayISO } from "@/lib/utils";

type SortKey = "name" | "progress" | "avgScore" | "lastActive";
const statusTone = { Selesai: "green", Berjalan: "ocean", "Belum Mulai": "default" } as const;

export default function ManageParticipants() {
  const { content, user, updateContent } = useApp();
  const toast = useToast();
  const rows = useCohort();
  const [wipe, setWipe] = useState(false);
  const clearAll = () => {
    repo.clearProgress(repo.loadUsers().map((u) => u.id));
    updateContent((c) => ({ ...c, threads: [] }));
    toast({ title: "Riwayat dikosongkan", desc: "Seluruh progres, nilai, sertifikat, dan forum direset." });
  };
  const [q, setQ] = useState("");
  const [unit, setUnit] = useState("semua");
  const [status, setStatus] = useState("semua");
  const [sort, setSort] = useState<{ k: SortKey; dir: 1 | -1 }>({ k: "progress", dir: -1 });
  const [detail, setDetail] = useState<CohortRow | null>(null);
  const units = [...new Set(rows.map((r) => r.user.satuan).filter(Boolean))];
  const mods = sortedModules(content);
  const list = useMemo(() => rows
    .filter((r) => !q || `${r.user.name} ${r.user.nrp} ${r.user.pangkat}`.toLowerCase().includes(q.toLowerCase()))
    .filter((r) => unit === "semua" || r.user.satuan === unit)
    .filter((r) => status === "semua" || r.status === status)
    .sort((a, b) => {
      const v = (r: CohortRow) => (sort.k === "name" ? r.user.name : sort.k === "lastActive" ? r.stat.lastActive : r[sort.k]);
      return (v(a) > v(b) ? 1 : v(a) < v(b) ? -1 : 0) * sort.dir;
    }), [rows, q, unit, status, sort]);
  const th = (k: SortKey, label: string, right = false) => (
    <th className={cn("px-4 py-3 font-semibold", right && "text-right")} aria-sort={sort.k === k ? (sort.dir === 1 ? "ascending" : "descending") : "none"}>
      <button onClick={() => setSort((s) => ({ k, dir: s.k === k ? (s.dir === 1 ? -1 : 1) : -1 }))} className="inline-flex items-center gap-1 hover:text-foreground cursor-pointer">{label}<LuArrowDownUp className="size-3.5 opacity-60" /></button>
    </th>
  );
  const exportCsv = async () => {
    const head = ["NRP", "Nama", "Pangkat", "Satuan", "Status", "Progres (%)", "Rata-rata Kuis", "Modul Selesai", ...mods.map((m) => `Kuis M${m.order}`), "Ujian Akhir", "Poin", "Terakhir Aktif"];
    const body = list.map((r) => [r.user.nrp, r.user.name, r.user.pangkat, r.user.satuan, r.status, r.progress, r.avgScore, r.stat.modulesDone, ...mods.map((m) => r.stat.quizScores[m.quizId] ?? ""), r.stat.quizScores["qf"] ?? "", r.points, r.stat.lastActive]);
    const ok = await saveText(`peserta-vbss-${todayISO()}.csv`, toCSV([head, ...body]));
    toast(ok ? { title: "CSV diekspor", desc: `${list.length} peserta` } : { title: "Ekspor dibatalkan", tone: "info" });
  };

  return (
    <>
      <PageHeader title="Kelola Peserta" desc={`${rows.length} peserta terdaftar pada Pelatihan VBSS 2026.`} crumbs={[{ label: "Dasbor", href: "admin" }, { label: "Kelola Peserta" }]}
        action={<div className="flex flex-wrap gap-2">{user!.role === "admin" && <Button variant="outline" className="text-red-600 dark:text-red-400" onClick={() => setWipe(true)}><LuEraser />Kosongkan Riwayat</Button>}<Button variant="gradient" onClick={exportCsv} disabled={!list.length}><LuDownload />Ekspor CSV</Button></div>} />
      <ConfirmDialog open={wipe} onClose={() => setWipe(false)} onConfirm={clearAll} confirmLabel="Kosongkan" title="Kosongkan semua riwayat?"
        desc="Progres materi, nilai kuis, hasil simulasi, sertifikat, lencana, dan utas forum seluruh peserta akan dihapus dan dimulai dari awal. Tindakan ini tidak dapat dibatalkan." />
      <Card className="mb-4 grid gap-2 p-3 sm:grid-cols-[1fr_240px_180px]">
        <div className="relative"><LuSearch className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-10" placeholder="Cari nama, NRP, pangkat…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Cari peserta" /></div>
        <Select value={unit} onChange={(e) => setUnit(e.target.value)} aria-label="Filter satuan"><option value="semua">Semua satuan</option>{units.map((u) => <option key={u}>{u}</option>)}</Select>
        <Select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter status"><option value="semua">Semua status</option><option>Selesai</option><option>Berjalan</option><option>Belum Mulai</option></Select>
      </Card>
      {list.length === 0 ? <EmptyState title={rows.length ? "Tidak ada peserta" : "Belum ada peserta terdaftar"} desc={rows.length ? "Ubah kata kunci atau filter." : "Peserta otomatis tercatat saat pertama kali masuk."} /> : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full min-w-[760px] text-sm">
              <thead className="bg-muted/60 text-left text-xs text-muted-foreground">
                <tr>{th("name", "Peserta")}<th className="px-4 py-3 font-semibold">Satuan</th>{th("progress", "Progres")}{th("avgScore", "Rata-rata", true)}<th className="px-4 py-3 font-semibold">Status</th>{th("lastActive", "Aktif")}<th className="px-4 py-3"><span className="sr-only">Aksi</span></th></tr>
              </thead>
              <tbody className="divide-y divide-border">
                {list.map((r) => (
                  <tr key={r.user.id} className="hover:bg-muted/40">
                    <td className="px-4 py-3"><div className="flex items-center gap-3"><Avatar name={r.user.name} src={r.user.avatar} className="size-9 text-xs" /><div className="min-w-0"><p className="font-semibold">{r.user.name}</p><p className="text-xs text-muted-foreground">{r.user.pangkat} · NRP {r.user.nrp}</p></div></div></td>
                    <td className="px-4 py-3 text-muted-foreground">{r.user.satuan || "—"}</td>
                    <td className="px-4 py-3"><div className="flex w-36 items-center gap-2"><Progress value={r.progress} className="flex-1" /><span className="w-9 text-right text-xs font-semibold tabular-nums">{r.progress}%</span></div></td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums">{r.avgScore || "–"}</td>
                    <td className="px-4 py-3"><Badge tone={statusTone[r.status]}>{r.status}</Badge></td>
                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">{fmtDate(r.stat.lastActive, true)}</td>
                    <td className="px-4 py-3 text-right"><Button size="sm" variant="ghost" onClick={() => setDetail(r)}><LuEye />Detail</Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
      {detail && (
        <Dialog open onClose={() => setDetail(null)} size="lg" title={`${detail.user.pangkat} ${detail.user.name}`} desc={[`NRP ${detail.user.nrp}`, detail.user.satuan].filter(Boolean).join(" · ")}>
          <div className="grid grid-cols-3 gap-3 text-center">
            {[["Progres", `${detail.progress}%`], ["Rata-rata", detail.avgScore || "–"], ["Poin", detail.points]].map(([l, v]) => <div key={l as string} className="rounded-xl bg-muted p-3"><p className="font-heading text-xl font-bold">{v}</p><p className="text-xs text-muted-foreground">{l}</p></div>)}
          </div>
          <h3 className="mt-5 mb-2 text-sm font-semibold">Nilai per modul</h3>
          <ul className="space-y-2">
            {[...mods.map((m) => ({ id: m.quizId, label: `Modul ${m.order}: ${m.title}` })), { id: "qf", label: "Ujian Akhir" }].map((x) => {
              const v = detail.stat.quizScores[x.id];
              return (
                <li key={x.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1">
                  <span className="truncate text-sm">{x.label}</span>
                  <span className={cn("text-sm font-semibold tabular-nums", v === undefined ? "text-muted-foreground" : v >= 80 ? "text-teal-600 dark:text-teal" : "text-red-600 dark:text-red-400")}>{v ?? "Belum"}</span>
                  <Progress value={v ?? 0} tone={v !== undefined && v >= 80 ? "teal" : "naval"} className="col-span-2 h-1.5" />
                </li>
              );
            })}
          </ul>
          <p className="mt-4 text-xs text-muted-foreground">Materi selesai: {detail.stat.lessonsDone} dari {content.lessons.length} · Rata-rata simulasi: {detail.stat.simAvg || "–"}% · {detail.stat.certified ? "Sudah bersertifikat" : "Belum bersertifikat"}</p>
        </Dialog>
      )}
    </>
  );
}
