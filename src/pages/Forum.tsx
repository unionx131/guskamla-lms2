import { useState } from "react";
import { LuCircleCheck, LuMessageCircle, LuPlus, LuSend, LuThumbsUp, LuTrash2 } from "react-icons/lu";
import { Avatar } from "@/components/Art";
import { EmptyState, PageHeader } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Badge, Card, Field, Input, Select, Textarea } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import type { ForumThread } from "@/data/types";
import { sortedModules } from "@/lib/progress";
import { navigate } from "@/lib/router";
import { useApp } from "@/lib/store";
import { cn, relTime, uid } from "@/lib/utils";

const roleBadge = { instruktur: <Badge tone="gold">Instruktur</Badge>, admin: <Badge tone="navy">Admin</Badge>, peserta: null };

export function ForumPage() {
  const { content, user, updateContent, log } = useApp();
  const toast = useToast();
  const [mod, setMod] = useState("semua");
  const [status, setStatus] = useState<"semua" | "terjawab" | "belum">("semua");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ moduleId: "m1", title: "", body: "" });
  const mods = sortedModules(content);
  const threads = content.threads
    .filter((t) => mod === "semua" || t.moduleId === mod)
    .filter((t) => status === "semua" || (status === "terjawab" ? !!t.answeredReplyId : !t.answeredReplyId))
    .filter((t) => !q || (t.title + t.body).toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const create = () => {
    if (form.title.trim().length < 5 || form.body.trim().length < 10) return toast({ title: "Lengkapi judul (≥5) dan isi (≥10 karakter)", tone: "error" });
    const t: ForumThread = { id: uid("t"), moduleId: form.moduleId, title: form.title.trim(), body: form.body.trim(), authorId: user!.id, authorName: `${user!.pangkat} ${user!.name}`, authorRole: user!.role, createdAt: new Date().toISOString(), likes: [], answeredReplyId: null, replies: [] };
    updateContent((c) => ({ ...c, threads: [t, ...c.threads] }));
    log(`Membuat utas forum "${t.title}"`);
    setOpen(false);
    setForm({ moduleId: form.moduleId, title: "", body: "" });
    toast({ title: "Utas dibuat" });
    navigate(`forum-${t.id}`);
  };

  return (
    <>
      <PageHeader title="Forum Diskusi" desc="Tanya jawab per modul bersama peserta dan instruktur." crumbs={[{ label: "Forum Diskusi" }]}
        action={<Button variant="gradient" onClick={() => setOpen(true)}><LuPlus />Utas Baru</Button>} />
      <div className="mb-5 grid gap-2 sm:grid-cols-[1fr_220px_180px]">
        <Input placeholder="Cari utas…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Cari utas" />
        <Select value={mod} onChange={(e) => setMod(e.target.value)} aria-label="Filter modul">
          <option value="semua">Semua modul</option>
          {mods.map((m) => <option key={m.id} value={m.id}>Modul {m.order}: {m.title}</option>)}
        </Select>
        <Select value={status} onChange={(e) => setStatus(e.target.value as typeof status)} aria-label="Filter status">
          <option value="semua">Semua status</option><option value="terjawab">Terjawab</option><option value="belum">Belum terjawab</option>
        </Select>
      </div>
      {threads.length === 0 ? <EmptyState title="Belum ada utas" desc="Jadilah yang pertama memulai diskusi." action={<Button onClick={() => setOpen(true)}><LuPlus />Buat Utas</Button>} /> : (
        <div className="space-y-3">
          {threads.map((t, i) => {
            const m = content.modules.find((x) => x.id === t.moduleId);
            return (
              <a key={t.id} href={`#forum-${t.id}`} className="block animate-fade-up" style={{ animationDelay: `${i * 30}ms` }}>
                <Card className="flex gap-4 p-4 transition hover:-translate-y-0.5 hover:shadow-lift sm:p-5">
                  <Avatar name={t.authorName} className="hidden size-10 text-sm sm:grid" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {m && <Badge tone="ocean">Modul {m.order}</Badge>}
                      {t.answeredReplyId ? <Badge tone="green"><LuCircleCheck />Terjawab</Badge> : <Badge>Belum terjawab</Badge>}
                    </div>
                    <h3 className="mt-1.5 font-semibold">{t.title}</h3>
                    <p className="mt-0.5 line-clamp-1 text-sm text-muted-foreground">{t.body}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      <span>{t.authorName} · {relTime(t.createdAt)}</span>
                      <span className="inline-flex items-center gap-1"><LuMessageCircle className="size-3.5" />{t.replies.length} balasan</span>
                      <span className="inline-flex items-center gap-1"><LuThumbsUp className="size-3.5" />{t.likes.length}</span>
                    </div>
                  </div>
                </Card>
              </a>
            );
          })}
        </div>
      )}
      <Dialog open={open} onClose={() => setOpen(false)} title="Utas Baru" desc="Ajukan pertanyaan atau bahan diskusi."
        footer={<><Button variant="outline" onClick={() => setOpen(false)}>Batal</Button><Button onClick={create}><LuSend />Terbitkan</Button></>}>
        <div className="space-y-4">
          <Field label="Modul" htmlFor="th-mod"><Select id="th-mod" value={form.moduleId} onChange={(e) => setForm({ ...form, moduleId: e.target.value })}>{mods.map((m) => <option key={m.id} value={m.id}>Modul {m.order}: {m.title}</option>)}</Select></Field>
          <Field label="Judul" htmlFor="th-title"><Input id="th-title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Ringkas dan jelas" /></Field>
          <Field label="Isi" htmlFor="th-body"><Textarea id="th-body" rows={5} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} placeholder="Jelaskan pertanyaan Anda…" /></Field>
        </div>
      </Dialog>
    </>
  );
}

export function ForumThreadPage({ id }: { id: string }) {
  const { content, user, updateContent, log } = useApp();
  const toast = useToast();
  const [reply, setReply] = useState("");
  const t = content.threads.find((x) => x.id === id);
  if (!t) return <EmptyState title="Utas tidak ditemukan" action={<Button onClick={() => navigate("forum")}>Ke Forum</Button>} />;
  const m = content.modules.find((x) => x.id === t.moduleId);
  const canMark = user!.id === t.authorId || user!.role !== "peserta";
  const canDelete = user!.role !== "peserta" || user!.id === t.authorId;
  const patch = (fn: (t: ForumThread) => ForumThread) => updateContent((c) => ({ ...c, threads: c.threads.map((x) => (x.id === t.id ? fn(x) : x)) }));
  const toggle = (arr: string[]) => (arr.includes(user!.id) ? arr.filter((x) => x !== user!.id) : [...arr, user!.id]);
  const send = () => {
    if (reply.trim().length < 2) return;
    patch((x) => ({ ...x, replies: [...x.replies, { id: uid("r"), authorId: user!.id, authorName: `${user!.pangkat} ${user!.name}`, authorRole: user!.role, body: reply.trim(), createdAt: new Date().toISOString(), likes: [] }] }));
    log(`Membalas utas "${t.title}"`);
    setReply("");
    toast({ title: "Balasan terkirim" });
  };
  const sorted = [...t.replies].sort((a, b) => (a.id === t.answeredReplyId ? -1 : b.id === t.answeredReplyId ? 1 : a.createdAt.localeCompare(b.createdAt)));
  return (
    <>
      <PageHeader title={t.title} crumbs={[{ label: "Forum Diskusi", href: "forum" }, { label: m ? `Modul ${m.order}` : "Utas" }]} />
      <div className="mx-auto max-w-3xl space-y-4">
        <Card className="p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <Avatar name={t.authorName} className="size-10 text-sm" />
            <div className="min-w-0 flex-1"><p className="flex flex-wrap items-center gap-2 text-sm font-semibold">{t.authorName}{roleBadge[t.authorRole]}</p><p className="text-xs text-muted-foreground">{relTime(t.createdAt)} · {m?.title}</p></div>
            {t.answeredReplyId ? <Badge tone="green"><LuCircleCheck />Terjawab</Badge> : <Badge>Terbuka</Badge>}
          </div>
          <p className="mt-4 text-[15.5px] leading-relaxed whitespace-pre-line">{t.body}</p>
          <div className="mt-4 flex gap-2">
            <Button size="sm" variant={t.likes.includes(user!.id) ? "soft" : "ghost"} onClick={() => patch((x) => ({ ...x, likes: toggle(x.likes) }))} aria-pressed={t.likes.includes(user!.id)}><LuThumbsUp />{t.likes.length} Suka</Button>
            {canDelete && <Button size="sm" variant="ghost" className="text-red-600 dark:text-red-400" onClick={() => { updateContent((c) => ({ ...c, threads: c.threads.filter((x) => x.id !== t.id) })); toast({ title: "Utas dihapus" }); navigate("forum"); }}><LuTrash2 />Hapus</Button>}
          </div>
        </Card>
        <h2 className="pt-2 font-semibold">{t.replies.length} Balasan</h2>
        {sorted.map((r) => {
          const ans = r.id === t.answeredReplyId;
          return (
            <Card key={r.id} className={cn("p-4 sm:p-5", ans && "border-teal ring-1 ring-teal/40")}>
              {ans && <p className="mb-2 inline-flex items-center gap-1 text-xs font-bold text-teal-600 dark:text-teal"><LuCircleCheck className="size-4" />Jawaban terpilih</p>}
              <div className="flex items-center gap-3">
                <Avatar name={r.authorName} className="size-8 text-xs" />
                <p className="flex flex-1 flex-wrap items-center gap-2 text-sm font-semibold">{r.authorName}{roleBadge[r.authorRole]}<span className="text-xs font-normal text-muted-foreground">{relTime(r.createdAt)}</span></p>
              </div>
              <p className="mt-3 text-[15px] leading-relaxed whitespace-pre-line">{r.body}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button size="sm" variant={r.likes.includes(user!.id) ? "soft" : "ghost"} aria-pressed={r.likes.includes(user!.id)} onClick={() => patch((x) => ({ ...x, replies: x.replies.map((y) => (y.id === r.id ? { ...y, likes: toggle(y.likes) } : y)) }))}><LuThumbsUp />{r.likes.length}</Button>
                {canMark && <Button size="sm" variant="ghost" onClick={() => { patch((x) => ({ ...x, answeredReplyId: ans ? null : r.id })); toast({ title: ans ? "Tanda jawaban dibatalkan" : "Ditandai sebagai jawaban" }); }}><LuCircleCheck />{ans ? "Batalkan jawaban" : "Tandai sebagai jawaban"}</Button>}
              </div>
            </Card>
          );
        })}
        <Card className="p-4 sm:p-5">
          <label htmlFor="reply" className="text-sm font-semibold">Tulis balasan</label>
          <Textarea id="reply" className="mt-2" rows={3} value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Bagikan jawaban atau pendapat Anda…" />
          <div className="mt-3 flex justify-end"><Button onClick={send} disabled={reply.trim().length < 2}><LuSend />Kirim</Button></div>
        </Card>
      </div>
    </>
  );
}
