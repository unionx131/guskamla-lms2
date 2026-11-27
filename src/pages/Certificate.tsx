import { useState } from "react";
import { LuAward, LuCircleCheck, LuCircle, LuCopy, LuDownload, LuLock, LuShare2, LuShieldCheck } from "react-icons/lu";
import { CertificateTemplate } from "@/components/CertificateTemplate";
import { PageHeader } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Badge, Card, Progress } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { saveFile } from "@/lib/download";
import { certificatePdf, pdfBlob } from "@/lib/pdf";
import { certificateRequirements } from "@/lib/progress";
import { navigate } from "@/lib/router";
import { useApp } from "@/lib/store";
import { fmtDate } from "@/lib/utils";

export default function CertificatePage() {
  const { user, content, progress, log } = useApp();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [share, setShare] = useState(false);
  const cert = progress.certificate;
  const reqs = certificateRequirements(content, progress);
  const doneCount = reqs.filter((r) => r.done).length;

  const download = async () => {
    if (!cert) return;
    setBusy(true);
    try {
      const bytes = await certificatePdf({ user: user!, number: cert.number, issuedAt: cert.issuedAt, finalScore: cert.finalScore });
      const ok = await saveFile(`Sertifikat-VBSS-${user!.nrp}.pdf`, pdfBlob(bytes));
      if (ok) log("Mengunduh sertifikat (PDF)");
      toast(ok ? { title: "Sertifikat diunduh", desc: "Format PDF A4 lanskap." } : { title: "Unduhan dibatalkan", tone: "info" });
    } catch {
      toast({ title: "Gagal membuat PDF", tone: "error" });
    } finally { setBusy(false); }
  };
  const shareText = cert ? `Saya, ${user!.pangkat} ${user!.name}, telah lulus Pelatihan VBSS (Visit, Board, Search, and Seizure) Guskamla Koarmada I dengan nilai ${cert.finalScore}. No. Sertifikat ${cert.number}.` : "";
  const copy = async () => {
    try { await navigator.clipboard.writeText(shareText); toast({ title: "Teks disalin", desc: "Tempel di aplikasi pesan Anda." }); }
    catch { toast({ title: "Tidak dapat menyalin otomatis", desc: "Pilih teks lalu salin secara manual.", tone: "info" }); }
  };

  return (
    <>
      <PageHeader title="Sertifikat" desc="Sertifikat Pelatihan VBSS terbit setelah semua modul dan Ujian Akhir lulus (≥ 80%)." crumbs={[{ label: "Beranda", href: "beranda" }, { label: "Sertifikat" }]}
        action={cert && <div className="flex gap-2"><Button variant="outline" onClick={() => setShare(true)}><LuShare2 />Bagikan</Button><Button variant="gold" onClick={download} disabled={busy}><LuDownload />{busy ? "Menyiapkan…" : "Unduh PDF"}</Button></div>} />
      {cert ? (
        <div className="space-y-6">
          <div className="animate-fade-up"><CertificateTemplate user={user!} number={cert.number} issuedAt={cert.issuedAt} finalScore={cert.finalScore} /></div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Card className="flex items-center gap-3 p-4"><LuAward className="size-8 text-gold" /><div><p className="text-xs text-muted-foreground">Nilai Akhir</p><p className="font-heading text-xl font-bold">{cert.finalScore}</p></div></Card>
            <Card className="flex items-center gap-3 p-4"><LuShieldCheck className="size-8 text-teal" /><div className="min-w-0"><p className="text-xs text-muted-foreground">Nomor Sertifikat</p><p className="truncate font-semibold">{cert.number}</p></div></Card>
            <Card className="flex items-center gap-3 p-4"><LuCircleCheck className="size-8 text-ocean dark:text-blue-300" /><div><p className="text-xs text-muted-foreground">Tanggal Terbit</p><p className="font-semibold">{fmtDate(cert.issuedAt)}</p></div></Card>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
          <div className="relative">
            <div className="pointer-events-none opacity-60 blur-[1.5px] grayscale-[35%]" aria-hidden><CertificateTemplate user={user!} number="VBSS/GK1/2026/XXXX" issuedAt={new Date().toISOString()} finalScore="—" preview /></div>
            <div className="absolute inset-0 grid place-items-center">
              <div className="rounded-2xl bg-card/95 p-5 text-center shadow-lift backdrop-blur">
                <LuLock className="mx-auto size-8 text-muted-foreground" />
                <p className="mt-2 font-heading font-semibold">Sertifikat terkunci</p>
                <p className="text-sm text-muted-foreground">{doneCount} dari {reqs.length} syarat terpenuhi</p>
              </div>
            </div>
          </div>
          <Card className="h-fit p-5">
            <h2 className="font-semibold">Syarat yang harus dipenuhi</h2>
            <Progress value={(doneCount / reqs.length) * 100} tone="gold" className="mt-3" />
            <ul className="mt-4 space-y-2.5">
              {reqs.map((r) => (
                <li key={r.label} className="flex items-start gap-2.5 text-sm">
                  {r.done ? <LuCircleCheck className="mt-0.5 size-[18px] shrink-0 text-teal" /> : <LuCircle className="mt-0.5 size-[18px] shrink-0 text-muted-foreground" />}
                  <span className={r.done ? "text-muted-foreground line-through decoration-muted-foreground/40" : "font-medium"}>{r.label}</span>
                </li>
              ))}
            </ul>
            <Badge tone="gold" className="mt-4">Nilai akhir = nilai terbaik Ujian Akhir</Badge>
            <Button className="mt-4 w-full" variant="gradient" onClick={() => navigate(reqs.slice(0, -1).every((r) => r.done) ? "kuis-qf" : "modul")}>{reqs.slice(0, -1).every((r) => r.done) ? "Kerjakan Ujian Akhir" : "Lanjutkan Modul"}</Button>
          </Card>
        </div>
      )}
      <Dialog open={share} onClose={() => setShare(false)} title="Bagikan Sertifikat" desc="Salin teks di bawah ini untuk dibagikan melalui aplikasi pesan."
        footer={<><Button variant="outline" onClick={() => setShare(false)}>Tutup</Button><Button onClick={copy}><LuCopy />Salin Teks</Button></>}>
        <p className="rounded-xl bg-muted p-4 text-sm leading-relaxed select-all">{shareText}</p>
        <p className="mt-3 text-xs text-muted-foreground">Tautan verifikasi publik (QR) akan aktif setelah aplikasi terhubung ke server.</p>
      </Dialog>
    </>
  );
}
