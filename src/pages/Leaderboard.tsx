import { useMemo, useState } from "react";
import { LuCrown, LuMedal } from "react-icons/lu";
import { Avatar } from "@/components/Art";
import { BadgeIcon } from "@/components/BadgeIcon";
import { EmptyState, PageHeader } from "@/components/common";
import { Badge, Card, Select } from "@/components/ui/primitives";
import { badgeDefs } from "@/data/content";
import { useCohort } from "@/lib/cohort";
import { earnedBadges } from "@/lib/progress";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/utils";

export default function LeaderboardPage() {
  const { content, progress, user } = useApp();
  const rows = useCohort();
  const [unit, setUnit] = useState("semua");
  const units = [...new Set(rows.map((r) => r.user.satuan).filter(Boolean))];
  const ranked = useMemo(() => rows.filter((r) => unit === "semua" || r.user.satuan === unit).sort((a, b) => b.points - a.points), [rows, unit]);
  const myRank = ranked.findIndex((r) => r.user.id === user!.id) + 1;
  const forumPosts = content.threads.filter((t) => t.authorId === user!.id).length + content.threads.flatMap((t) => t.replies).filter((r) => r.authorId === user!.id).length;
  const mine = earnedBadges(content, progress, forumPosts);
  const top = ranked.slice(0, 3);
  const podium = [top[1], top[0], top[2]];
  return (
    <>
      <PageHeader title="Peringkat Peserta" desc="Poin = materi selesai ×10 + nilai kuis terbaik + skor simulasi + lencana ×25." crumbs={[{ label: "Beranda", href: "beranda" }, { label: "Peringkat" }]}
        action={<Select value={unit} onChange={(e) => setUnit(e.target.value)} aria-label="Filter satuan" className="w-full sm:w-64"><option value="semua">Semua satuan</option>{units.map((u) => <option key={u}>{u}</option>)}</Select>} />
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        {ranked.length === 0 ? <EmptyState title="Belum ada peserta" desc="Peringkat muncul setelah peserta mulai belajar." /> : <div className="space-y-6">
          <Card className="overflow-hidden">
            <div className="relative bg-naval px-4 pt-8 pb-0 text-white">
              <div className="grid grid-cols-3 items-end gap-2 sm:gap-6">
                {podium.map((r, i) => r && (
                  <div key={r.user.id} className="flex flex-col items-center text-center animate-fade-up" style={{ animationDelay: `${i * 90}ms` }}>
                    {i === 1 && <LuCrown className="mb-1 size-7 text-gold" />}
                    <Avatar name={r.user.name} src={r.user.avatar} className={cn("ring-4", i === 1 ? "size-16 text-lg ring-gold" : "size-12 text-sm ring-white/40")} />
                    <p className="mt-2 line-clamp-1 text-sm font-semibold">{r.user.name}</p>
                    <p className="text-xs text-white/70">{r.points.toLocaleString("id-ID")} poin</p>
                    <div className={cn("mt-2 w-full rounded-t-2xl font-heading text-2xl font-bold", i === 1 ? "h-24 bg-gold text-navy" : i === 0 ? "h-16 bg-white/25" : "h-12 bg-white/15")}><span className="block pt-2">{i === 1 ? 1 : i === 0 ? 2 : 3}</span></div>
                  </div>
                ))}
              </div>
            </div>
          </Card>
          <Card>
            <ol className="divide-y divide-border">
              {ranked.map((r, i) => {
                const me = r.user.id === user!.id;
                return (
                  <li key={r.user.id} className={cn("flex items-center gap-3 px-4 py-3 sm:px-5", me && "bg-gold/10")}>
                    <span className={cn("w-7 text-center font-heading font-bold tabular-nums", i < 3 ? "text-gold-700 dark:text-gold-300" : "text-muted-foreground")}>{i < 3 ? <LuMedal className="mx-auto size-5" aria-label={`Peringkat ${i + 1}`} /> : i + 1}</span>
                    <Avatar name={r.user.name} src={r.user.avatar} className="size-9 text-xs" />
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-2 truncate text-sm font-semibold">{r.user.pangkat} {r.user.name}{me && <Badge tone="gold">Anda</Badge>}</p>
                      <p className="truncate text-xs text-muted-foreground">{r.user.satuan ? `${r.user.satuan} · ` : ""}{r.progress}% progres · {r.badges} lencana</p>
                    </div>
                    <span className="text-right font-heading font-bold tabular-nums whitespace-nowrap">{r.points.toLocaleString("id-ID")}<span className="block text-[11px] font-normal text-muted-foreground">poin</span></span>
                  </li>
                );
              })}
            </ol>
          </Card>
        </div>}
        {user!.role === "peserta" && (
          <div className="space-y-6 lg:sticky lg:top-24 lg:h-fit">
            <Card className="bg-naval p-5 text-white">
              <p className="text-sm text-white/75">Peringkat Anda</p>
              <p className="font-heading text-4xl font-bold">#{myRank || "–"}<span className="text-base font-medium text-white/70"> dari {ranked.length}</span></p>
            </Card>
            <Card className="p-5">
              <h2 className="font-semibold">Lencana & Pencapaian</h2>
              <p className="text-sm text-muted-foreground">{mine.length} dari {badgeDefs.length} lencana diperoleh</p>
              <ul className="mt-4 grid grid-cols-4 gap-3">
                {badgeDefs.map((b) => {
                  const got = mine.includes(b.id);
                  return (
                    <li key={b.id} className="flex flex-col items-center text-center" title={`${b.name}: ${b.desc}`}>
                      <BadgeIcon icon={b.icon} earned={got} className="size-14" />
                      <span className={cn("mt-1.5 text-[11px] leading-tight font-medium", !got && "text-muted-foreground")}>{b.name}</span>
                    </li>
                  );
                })}
              </ul>
            </Card>
          </div>
        )}
      </div>
    </>
  );
}
