import { LuActivity, LuAward, LuChartColumn, LuClipboardCheck, LuTrendingUp, LuUsers } from "react-icons/lu";
import { Avatar } from "@/components/Art";
import { ColumnChart, Donut, HBarChart } from "@/components/Charts";
import { EmptyState, PageHeader, StatCard } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/primitives";
import { useCohort } from "@/lib/cohort";
import { sortedModules } from "@/lib/progress";
import { navigate } from "@/lib/router";
import { useApp } from "@/lib/store";
import { avg, relTime } from "@/lib/utils";

export default function AdminDashboard() {
  const { user, content } = useApp();
  const rows = useCohort();
  const mods = sortedModules(content);
  const total = rows.length;
  const certified = rows.filter((r) => r.stat.certified).length;
  const completion = Math.round((certified / Math.max(1, total)) * 100);
  const allScores = rows.flatMap((r) => Object.values(r.stat.quizScores));
  const weekAgo = new Date(Date.now() - 7 * 86400e3).toISOString().slice(0, 10);
  const activeWeek = rows.filter((r) => r.stat.lastActive >= weekAgo).length;
  const perModule = mods.map((m) => {
    const sc = rows.map((r) => r.stat.quizScores[m.quizId]).filter((x): x is number => x !== undefined);
    const q = content.quizzes.find((x) => x.id === m.quizId);
    return { m, avg: avg(sc), pass: Math.round((sc.filter((s) => s >= (q?.passingGrade ?? 80)).length / Math.max(1, total)) * 100) };
  });
  const activity = rows.flatMap((r) => r.history).sort((x, y) => y.at.localeCompare(x.at)).slice(0, 10);
  return (
    <>
      <PageHeader title={`Dasbor ${user!.role === "admin" ? "Admin" : "Instruktur"}`} desc={`Selamat datang, ${user!.pangkat} ${user!.name}. Ringkasan pelatihan VBSS.`}
        action={<Button variant="gradient" onClick={() => navigate("laporan")}><LuChartColumn />Lihat Laporan</Button>} />
      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard icon={<LuUsers />} label="Total Peserta" value={total} hint={`${activeWeek} aktif 7 hari terakhir`} tone="ocean" />
        <StatCard icon={<LuTrendingUp />} label="Tingkat Kelulusan" value={`${completion}%`} hint={`${certified} peserta tersertifikasi`} tone="teal" delay={60} />
        <StatCard icon={<LuClipboardCheck />} label="Rata-rata Nilai Kuis" value={allScores.length ? avg(allScores) : "–"} hint={`${allScores.length} percobaan tercatat`} tone="navy" delay={120} />
        <StatCard icon={<LuAward />} label="Sertifikat Terbit" value={certified} hint="Ujian akhir ≥ 80" tone="gold" delay={180} />
      </section>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Rata-rata Nilai per Modul" desc="Garis putus emas = batas lulus 80" />
          <div className="p-5 pt-6"><ColumnChart target={80} data={perModule.map((x) => ({ label: `M${x.m.order}`, full: x.m.title, value: x.avg }))} /></div>
        </Card>
        <Card className="flex flex-col">
          <CardHeader title="Penyelesaian Program" />
          <div className="grid flex-1 place-items-center p-5"><Donut value={completion} size={160} sub="tersertifikasi" label="Penyelesaian" /></div>
          <div className="grid grid-cols-3 border-t border-border text-center text-sm">
            {[["Selesai", rows.filter((r) => r.status === "Selesai").length], ["Berjalan", rows.filter((r) => r.status === "Berjalan").length], ["Belum", rows.filter((r) => r.status === "Belum Mulai").length]].map(([l, v]) => (
              <div key={l} className="p-3"><p className="font-heading text-lg font-bold">{v}</p><p className="text-xs text-muted-foreground">{l}</p></div>
            ))}
          </div>
        </Card>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Persentase Peserta Lulus per Modul" />
          <div className="p-5"><HBarChart target={80} data={perModule.map((x) => ({ label: `M${x.m.order} · ${x.m.title}`, value: x.pass }))} /></div>
        </Card>
        <Card>
          <CardHeader title="Aktivitas Terbaru" action={<LuActivity className="size-5 text-muted-foreground" />} />
          {activity.length === 0 ? <EmptyState className="m-5 py-8" title="Belum ada aktivitas" desc="Aktivitas peserta akan muncul di sini." /> : (
          <ul className="space-y-1 p-3">
            {activity.map((a) => (
              <li key={a.id} className="flex items-start gap-3 rounded-xl p-2.5">
                <Avatar name={a.userName} className="size-8 text-[11px]" />
                <div className="min-w-0"><p className="text-sm"><span className="font-semibold">{a.userName}</span> — {a.text}</p><p className="text-xs text-muted-foreground">{relTime(a.at)}</p></div>
              </li>
            ))}
          </ul>
          )}
        </Card>
      </div>
    </>
  );
}
