import { useRef, useState, type FormEvent } from "react";
import { LuAward, LuCamera, LuHistory, LuKeyRound, LuPencil, LuSave, LuTrash2 } from "react-icons/lu";
import { Avatar } from "@/components/Art";
import { BadgeIcon } from "@/components/BadgeIcon";
import { EmptyState, PageHeader } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Badge, Card, CardHeader, Field, Input } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { badgeDefs } from "@/data/content";
import { earnedBadges, overallProgress } from "@/lib/progress";
import { repo } from "@/lib/repository";
import { navigate } from "@/lib/router";
import { useApp } from "@/lib/store";
import { cn, fmtDate, fmtDateTime } from "@/lib/utils";

export default function ProfilePage() {
  const { user, updateUser, content, progress } = useApp();
  const toast = useToast();
  const file = useRef<HTMLInputElement>(null);
  const [edit, setEdit] = useState(false);
  const [form, setForm] = useState({ name: user!.name, pangkat: user!.pangkat, satuan: user!.satuan, email: user!.email });
  const [pw, setPw] = useState({ old: "", next: "", confirm: "" });
  const [pwErr, setPwErr] = useState("");
  const peserta = user!.role === "peserta";
  const forumPosts = content.threads.filter((t) => t.authorId === user!.id).length + content.threads.flatMap((t) => t.replies).filter((r) => r.authorId === user!.id).length;
  const badges = earnedBadges(content, progress, forumPosts);

  const onPhoto = (f?: File) => {
    if (!f) return;
    if (!f.type.startsWith("image/")) return toast({ title: "Pilih berkas gambar", tone: "error" });
    const img = new Image();
    img.onload = () => {
      const s = 256, c = document.createElement("canvas");
      c.width = c.height = s;
      const k = Math.max(s / img.width, s / img.height);
      c.getContext("2d")!.drawImage(img, (s - img.width * k) / 2, (s - img.height * k) / 2, img.width * k, img.height * k);
      updateUser({ avatar: c.toDataURL("image/jpeg", 0.85) });
      toast({ title: "Foto profil diperbarui" });
    };
    img.src = URL.createObjectURL(f);
  };
  const save = () => {
    if (!form.name.trim()) return toast({ title: "Nama wajib diisi", tone: "error" });
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return toast({ title: "Format email tidak valid", tone: "error" });
    updateUser(form);
    setEdit(false);
    toast({ title: "Profil disimpan" });
  };
  const changePw = (e: FormEvent) => {
    e.preventDefault();
    setPwErr("");
    const stored = repo.loadPassword(user!.id);
    if (stored && stored !== pw.old) return setPwErr("Kata sandi lama tidak sesuai.");
    if (!stored && pw.old.length < 6) return setPwErr("Isi kata sandi lama (min. 6 karakter).");
    if (pw.next.length < 8 || !/\d/.test(pw.next) || !/[A-Za-z]/.test(pw.next)) return setPwErr("Kata sandi baru minimal 8 karakter dan mengandung huruf serta angka.");
    if (pw.next !== pw.confirm) return setPwErr("Konfirmasi kata sandi tidak sama.");
    repo.savePassword(user!.id, pw.next);
    setPw({ old: "", next: "", confirm: "" });
    toast({ title: "Kata sandi diubah", desc: "Gunakan kata sandi baru saat masuk berikutnya." });
  };

  return (
    <>
      <PageHeader title="Profil" crumbs={[{ label: "Beranda", href: peserta ? "beranda" : "admin" }, { label: "Profil" }]} />
      <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
        <div className="space-y-6">
          <Card className="overflow-hidden">
            <div className="h-24 bg-naval" />
            <div className="-mt-12 flex flex-col items-center px-5 pb-5 text-center">
              <div className="relative">
                <Avatar name={user!.name} src={user!.avatar} className="size-24 text-2xl ring-4 ring-card" />
                <button onClick={() => file.current?.click()} aria-label="Ganti foto profil" className="absolute right-0 bottom-0 grid size-9 place-items-center rounded-full bg-gold text-navy shadow ring-2 ring-card cursor-pointer"><LuCamera className="size-4" /></button>
                <input ref={file} type="file" accept="image/*" className="hidden" onChange={(e) => onPhoto(e.target.files?.[0])} />
              </div>
              <h2 className="mt-3 text-xl font-semibold">{user!.name}</h2>
              <p className="text-sm text-muted-foreground">{user!.pangkat}</p>
              <Badge tone="ocean" className="mt-2 capitalize">{user!.role}</Badge>
              {user!.avatar && <button onClick={() => updateUser({ avatar: undefined })} className="mt-2 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-red-600 cursor-pointer"><LuTrash2 className="size-3" />Hapus foto</button>}
              <dl className="mt-5 w-full divide-y divide-border text-left text-sm">
                {[["NRP", user!.nrp], ["Pangkat", user!.pangkat], ["Satuan", user!.satuan], ["Email", user!.email], ["Bergabung", fmtDate(user!.joinedAt)]].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-3 py-2.5"><dt className="text-muted-foreground">{k}</dt><dd className={cn("min-w-0 truncate text-right font-medium", !v && "font-normal text-muted-foreground italic")} title={v}>{v || "Belum diisi"}</dd></div>
                ))}
              </dl>
              {peserta && <div className="mt-4 w-full rounded-xl bg-muted p-3 text-left"><p className="text-xs text-muted-foreground">Progres pelatihan</p><p className="font-heading text-xl font-bold">{overallProgress(content, progress)}%</p></div>}
            </div>
          </Card>
        </div>

        <div className="min-w-0 space-y-6">
          <Card>
            <CardHeader title="Data Diri" action={!edit ? <Button size="sm" variant="outline" onClick={() => setEdit(true)}><LuPencil />Ubah</Button> : null} />
            <div className="grid gap-4 p-5 sm:grid-cols-2">
              <Field label="Nama lengkap" htmlFor="pf-name"><Input id="pf-name" disabled={!edit} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
              <Field label="Pangkat / Korps" htmlFor="pf-pangkat"><Input id="pf-pangkat" disabled={!edit} value={form.pangkat} onChange={(e) => setForm({ ...form, pangkat: e.target.value })} /></Field>
              <Field label="Satuan" htmlFor="pf-satuan"><Input id="pf-satuan" disabled={!edit} value={form.satuan} onChange={(e) => setForm({ ...form, satuan: e.target.value })} placeholder="Contoh: KRI Usman Harun – 359" /></Field>
              <Field label="Email dinas" htmlFor="pf-email"><Input id="pf-email" type="email" disabled={!edit} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="nama@contoh.mil.id" /></Field>
              {edit && <div className="flex gap-2 sm:col-span-2"><Button onClick={save}><LuSave />Simpan</Button><Button variant="ghost" onClick={() => { setEdit(false); setForm({ name: user!.name, pangkat: user!.pangkat, satuan: user!.satuan, email: user!.email }); }}>Batal</Button></div>}
            </div>
          </Card>

          {peserta && (
            <div className="grid gap-6 xl:grid-cols-2">
              <Card>
                <CardHeader title="Lencana" desc={`${badges.length} dari ${badgeDefs.length} diperoleh`} />
                <ul className="grid grid-cols-4 gap-3 p-5">
                  {badgeDefs.map((b) => <li key={b.id} className="flex flex-col items-center text-center" title={b.desc}><BadgeIcon icon={b.icon} earned={badges.includes(b.id)} className="size-12" /><span className={cn("mt-1 text-[10.5px] leading-tight", !badges.includes(b.id) && "text-muted-foreground")}>{b.name}</span></li>)}
                </ul>
              </Card>
              <Card>
                <CardHeader title="Sertifikat" />
                <div className="p-5">
                  {progress.certificate ? (
                    <button onClick={() => navigate("sertifikat")} className="flex w-full items-center gap-3 rounded-2xl border border-gold/50 bg-gold/8 p-4 text-left hover:bg-gold/12 cursor-pointer">
                      <LuAward className="size-9 shrink-0 text-gold" />
                      <span className="min-w-0"><span className="block font-semibold">Sertifikat Pelatihan VBSS</span><span className="block truncate text-xs text-muted-foreground">{progress.certificate.number} · Nilai {progress.certificate.finalScore}</span></span>
                    </button>
                  ) : <p className="rounded-xl bg-muted p-4 text-sm text-muted-foreground">Belum ada sertifikat. Selesaikan semua modul dan Ujian Akhir.</p>}
                </div>
              </Card>
            </div>
          )}

          {peserta && (
            <Card>
              <CardHeader title="Riwayat Belajar" action={<LuHistory className="size-5 text-muted-foreground" />} />
              {progress.history.length === 0 ? <EmptyState className="m-5" title="Belum ada aktivitas" desc="Aktivitas belajar Anda akan tercatat di sini." /> : (
                <ol className="relative m-5 space-y-4 border-l-2 border-border pl-5">
                  {progress.history.slice(0, 12).map((h) => (
                    <li key={h.id} className="relative">
                      <span className="absolute top-1.5 -left-[27px] size-3 rounded-full bg-teal ring-4 ring-card" />
                      <p className="text-sm font-medium">{h.text}</p>
                      <p className="text-xs text-muted-foreground">{fmtDateTime(h.at)}</p>
                    </li>
                  ))}
                </ol>
              )}
            </Card>
          )}

          <Card>
            <CardHeader title="Ubah Kata Sandi" action={<LuKeyRound className="size-5 text-muted-foreground" />} />
            <form onSubmit={changePw} className="grid gap-4 p-5 sm:grid-cols-3">
              <Field label="Kata sandi lama" htmlFor="pw-old"><Input id="pw-old" type="password" autoComplete="current-password" value={pw.old} onChange={(e) => setPw({ ...pw, old: e.target.value })} /></Field>
              <Field label="Kata sandi baru" htmlFor="pw-new" hint="Min. 8 karakter, huruf & angka"><Input id="pw-new" type="password" autoComplete="new-password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} /></Field>
              <Field label="Konfirmasi" htmlFor="pw-conf"><Input id="pw-conf" type="password" autoComplete="new-password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} /></Field>
              {pwErr && <p role="alert" className="rounded-xl bg-red-500/10 px-3 py-2 text-sm text-red-700 sm:col-span-3 dark:text-red-300">{pwErr}</p>}
              <div className="sm:col-span-3"><Button type="submit"><LuKeyRound />Simpan Kata Sandi</Button></div>
            </form>
          </Card>
        </div>
      </div>
    </>
  );
}
