import { useState } from "react";
import { LuMegaphone } from "react-icons/lu";
import { EmptyState, PageHeader, priorityTone } from "@/components/common";
import { Badge, Card, Tabs } from "@/components/ui/primitives";
import type { Priority } from "@/data/types";
import { useApp } from "@/lib/store";
import { cn, fmtDate } from "@/lib/utils";

export const priorityLabel: Record<Priority, string> = { tinggi: "Prioritas Tinggi", sedang: "Prioritas Sedang", rendah: "Informasi" };

export default function AnnouncementsPage() {
  const { content } = useApp();
  const [f, setF] = useState<"semua" | Priority>("semua");
  const list = [...content.announcements].filter((a) => f === "semua" || a.priority === f).sort((a, b) => b.date.localeCompare(a.date));
  return (
    <>
      <PageHeader title="Pengumuman" desc="Informasi resmi seputar pelatihan dari Guskamla Koarmada I dan instruktur." crumbs={[{ label: "Beranda", href: "beranda" }, { label: "Pengumuman" }]} />
      <Tabs className="mb-5" value={f} onChange={setF} items={[{ value: "semua", label: "Semua" }, { value: "tinggi", label: "Tinggi" }, { value: "sedang", label: "Sedang" }, { value: "rendah", label: "Info" }]} />
      {list.length === 0 ? <EmptyState title="Tidak ada pengumuman" desc="Belum ada pengumuman pada kategori ini." /> : (
        <div className="space-y-4">
          {list.map((a, i) => (
            <Card key={a.id} className={cn("relative overflow-hidden p-5 pl-6 animate-fade-up sm:p-6 sm:pl-7")} style={{ animationDelay: `${i * 40}ms` }}>
              <span className={cn("absolute inset-y-0 left-0 w-1.5", a.priority === "tinggi" ? "bg-red-500" : a.priority === "sedang" ? "bg-gold" : "bg-teal")} />
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={priorityTone[a.priority]}>{priorityLabel[a.priority]}</Badge>
                <span className="text-xs text-muted-foreground">{fmtDate(a.date)} · {a.author}</span>
              </div>
              <h2 className="mt-2 flex items-start gap-2 text-lg font-semibold"><LuMegaphone className="mt-1 size-5 shrink-0 text-ocean dark:text-teal" />{a.title}</h2>
              <p className="mt-1.5 text-[15px] leading-relaxed text-muted-foreground">{a.body}</p>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
