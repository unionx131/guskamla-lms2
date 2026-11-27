import { useState } from "react";
import { LuDownload, LuFileText } from "react-icons/lu";
import { ColumnChart } from "@/components/Charts";
import { PageHeader } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Card, Select, Tabs } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { useCohort } from "@/lib/cohort";
import { saveFile, saveText } from "@/lib/download";
import { pdfBlob, tablePdf } from "@/lib/pdf";
import { sortedModules } from "@/lib/progress";
import { useApp } from "@/lib/store";
import { avg, cn, fmtDate, toCSV, todayISO } from "@/lib/utils";

export default function ReportsPage() {
  const { content } = useApp();
  const toast = useToast();
  const rows = useCohort();
  const [tab, setTab] = useState<"modul" | "peserta">("modul");
  const [unit, setUnit] = useState("semua");
  const units = [...new Set(rows.map((r) => r.user.satuan).filter(Boolean))];
  const scoped = rows.filter((r) => unit === "semua" || r.user.satuan === unit);
  const mods = sortedModules(content);
  const items = [...mods.map((m) => ({ id: m.quizId, label: `Modul ${m.order}`, title: m.title })), { id: "qf", label: "Ujian Akhir", title: "Ujian Akhir" }];

  const perModule = items.map((it) => {
    const q = content.quizzes.find((x) => x.id === it.id);
    const sc = scoped.map((r) => r.stat.quizScores[it.id]).filter((x): x is number => x !== undefined);
    const pass = sc.filter((s) => s >= (q?.passingGrade ?? 80)).length;
    return { ...it, attempted: sc.length, pass, avg: avg(sc), max: sc.length ? Math.max(...sc) : 0, min: sc.length ? Math.min(...sc) : 0, rate: Math.round((pass / Math.max(1, scoped.length)) * 100) };
  });
  const modHead = ["Modul", "Judul", "Mengerjakan", "Lulus", "% Lulus", "Rata-rata", "Tertinggi", "Terendah"];
  const modBody = perModule.map((x) => [x.label, x.title, x.attempted, x.pass, `${x.rate}%`, x.avg || "-", x.max || "-", x.min || "-"]);
  const pHead = ["NRP", "Nama", "Satuan", ...items.map((i) => (i.id === "qf" ? "UA" : i.label.replace("Modul ", "M"))), "Rata", "Progres"];
  const pBody = scoped.map((r) => [r.user.nrp, `${r.user.pangkat} ${r.user.name}`, r.user.satuan, ...items.map((i) => r.stat.quizScores[i.id] ?? "-"), r.avgScore || "-", `${r.progress}%`]);

  const csv = async () => {
    const ok = await saveText(`laporan-${tab}-${todayISO()}.csv`, toCSV(tab === "modul" ? [modHead, ...modBody] : [pHead, ...pBody]));
    toast(ok ? { title: "CSV diekspor" } : { title: "Ekspor dibatalkan", tone: "info" });
  };
  const pdf = async () => {
    const sub = `Pelatihan VBSS · ${unit === "semua" ? "Semua satuan" : unit} · Dicetak ${fmtDate(new Date())}`;
    const bytes = tab === "modul"
      ? await tablePdf("Laporan Hasil per Modul", sub, modHead, modBody, [70, 250, 80, 60, 60, 70, 70, 70])
      : await tablePdf("Laporan Hasil per Peserta", sub, pHead, pBody, [52, 150, 130, ...items.map(() => 36), 40, 50]);
    const ok = await saveFile(`laporan-${tab}-${todayISO()}.pdf`, pdfBlob(bytes));
    toast(ok ? { title: "PDF diekspor" } : { title: "Ekspor dibatalkan", tone: "info" });
  };
  const cell = (v: number | string) => (typeof v === "number" ? <span className={cn("font-semibold", v >= 80 ? "text-teal-600 dark:text-teal" : "text-red-600 dark:text-red-400")}>{v}</span> : <span className="text-muted-foreground">{v}</span>);

  return (
    <>
      <PageHeader title="Laporan" desc="Rekap hasil kuis per modul dan per peserta." crumbs={[{ label: "Dasbor", href: "admin" }, { label: "Laporan" }]}
        action={<div className="flex gap-2"><Button variant="outline" onClick={csv}><LuDownload />CSV</Button><Button variant="gradient" onClick={pdf}><LuFileText />PDF</Button></div>} />
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Tabs value={tab} onChange={setTab} items={[{ value: "modul", label: "Per Modul" }, { value: "peserta", label: "Per Peserta" }]} />
        <Select value={unit} onChange={(e) => setUnit(e.target.value)} className="w-full sm:w-64" aria-label="Filter satuan"><option value="semua">Semua satuan</option>{units.map((u) => <option key={u}>{u}</option>)}</Select>
      </div>
      {tab === "modul" ? (
        <div className="space-y-6">
          <Card className="p-5">
            <h2 className="font-semibold">Persentase peserta lulus</h2>
            <p className="text-sm text-muted-foreground">Dari {scoped.length} peserta · garis emas = target 80%</p>
            <div className="mt-5"><ColumnChart target={80} suffix="%" data={perModule.map((x) => ({ label: x.id === "qf" ? "UA" : x.label.replace("Modul ", "M"), full: x.title, value: x.rate }))} /></div>
          </Card>
          <Card className="overflow-hidden">
            <div className="overflow-x-auto scrollbar-thin">
              <table className="w-full min-w-[720px] text-sm">
                <thead className="bg-muted/60 text-left text-xs text-muted-foreground"><tr>{modHead.map((h, i) => <th key={h} className={cn("px-4 py-3 font-semibold", i > 1 && "text-right")}>{h}</th>)}</tr></thead>
                <tbody className="divide-y divide-border">
                  {perModule.map((x) => (
                    <tr key={x.id} className="hover:bg-muted/40">
                      <td className="px-4 py-3 font-semibold whitespace-nowrap">{x.label}</td><td className="px-4 py-3">{x.title}</td>
                      <td className="px-4 py-3 text-right tabular-nums">{x.attempted}</td><td className="px-4 py-3 text-right tabular-nums">{x.pass}</td>
                      <td className="px-4 py-3 text-right tabular-nums">{x.rate}%</td><td className="px-4 py-3 text-right tabular-nums">{x.avg || "–"}</td>
                      <td className="px-4 py-3 text-right tabular-nums">{x.max || "–"}</td><td className="px-4 py-3 text-right tabular-nums">{x.min || "–"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full min-w-[900px] text-sm">
              <thead className="bg-muted/60 text-left text-xs text-muted-foreground"><tr>{pHead.map((h, i) => <th key={h} className={cn("px-3 py-3 font-semibold whitespace-nowrap", i > 2 && "text-right")}>{h}</th>)}</tr></thead>
              <tbody className="divide-y divide-border">
                {scoped.map((r) => (
                  <tr key={r.user.id} className="hover:bg-muted/40">
                    <td className="px-3 py-2.5 tabular-nums text-muted-foreground">{r.user.nrp}</td>
                    <td className="px-3 py-2.5 font-medium whitespace-nowrap">{r.user.pangkat} {r.user.name}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap text-muted-foreground">{r.user.satuan || "—"}</td>
                    {items.map((i) => <td key={i.id} className="px-3 py-2.5 text-right tabular-nums">{cell(r.stat.quizScores[i.id] ?? "–")}</td>)}
                    <td className="px-3 py-2.5 text-right font-semibold tabular-nums">{r.avgScore || "–"}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums">{r.progress}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </>
  );
}
