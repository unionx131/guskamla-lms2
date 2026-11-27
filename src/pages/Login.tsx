import { useEffect, useState, type FormEvent } from "react";
import { LuEye, LuEyeOff, LuKeyRound, LuLogIn, LuShieldCheck, LuGraduationCap, LuUserCog, LuUser } from "react-icons/lu";
import type { Role } from "@/data/types";
import { Logo, NavalArt } from "@/components/Art";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/primitives";
import { useApp } from "@/lib/store";
import { navigate } from "@/lib/router";
import { cn } from "@/lib/utils";
import { homeFor } from "@/components/Layout";
import { repo } from "@/lib/repository";
import { sha256, staffEntry } from "@/config/access";

const roles: { value: Role; label: string; icon: typeof LuUser; desc: string }[] = [
  { value: "peserta", label: "Peserta", icon: LuGraduationCap, desc: "Belajar, kuis & simulasi" },
  { value: "instruktur", label: "Instruktur", icon: LuUser, desc: "Kelola materi & nilai" },
  { value: "admin", label: "Admin", icon: LuUserCog, desc: "Kelola sistem & peserta" },
];

export default function Login() {
  const { login } = useApp();
  const [role, setRole] = useState<Role>("peserta");
  const [nrp, setNrp] = useState("");
  const [name, setName] = useState("");
  const [pangkat, setPangkat] = useState("");
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [known, setKnown] = useState(false);
  const [code, setCode] = useState("");
  useEffect(() => setErr(""), [nrp, name, pangkat, pw, role, code]);

  // NRP yang sudah terdaftar: isi otomatis nama & pangkat (tetap bisa diubah)
  const lookup = (r: Role, v: string) => {
    const acct = repo.loadUsers().find((u) => u.role === r && u.nrp === v.trim());
    const placeholder = acct && /^(Peserta|Instruktur|Admin) \d+$/.test(acct.name);
    setKnown(!!acct);
    if (acct && !placeholder) { setName(acct.name); setPangkat(acct.pangkat === "-" ? "" : acct.pangkat); }
  };
  const pick = (r: Role) => { setRole(r); setErr(""); if (nrp) lookup(r, nrp); };
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const n = nrp.trim();
    if (!/^[0-9]{4,20}$/.test(n)) return setErr("NRP wajib diisi dengan angka (minimal 4 digit).");
    if (name.trim().length < 3) return setErr("Nama lengkap wajib diisi.");
    if (!pangkat.trim()) return setErr("Pangkat / Korps wajib diisi.");
    if (pw.length < 6) return setErr("Kata sandi minimal 6 karakter.");
    const acct = repo.loadUsers().find((u) => u.role === role && u.nrp === n);
    const stored = acct ? repo.loadPassword(acct.id) : null;
    if (role !== "peserta") {
      const entry = staffEntry(role, n);
      if (!entry) return setErr(`NRP ini tidak memiliki akses ${role === "admin" ? "Admin" : "Instruktur"}. Hubungi admin Guskamla.`);
      if (!stored) {
        if (!code.trim()) return setErr("Masukkan kode akses dari admin (hanya untuk masuk pertama kali).");
        if ((await sha256(code)) !== entry.codeHash) return setErr("Kode akses tidak sesuai.");
      }
    }
    if (stored && stored !== pw) return setErr("Kata sandi tidak sesuai untuk NRP ini.");
    setLoading(true);
    setTimeout(() => { login(role, { nrp: n, name, pangkat, password: pw }); navigate(homeFor(role)); }, 450);
  };

  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      <div className="relative hidden overflow-hidden bg-navy lg:block">
        <NavalArt theme="board" ship="frigate" showIcon={false} label="Ilustrasi KRI berlayar di laut (placeholder)" className="absolute inset-0" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/40 to-transparent" />
        <div className="relative flex h-full flex-col justify-between p-10 xl:p-14">
          <Logo light big />
          <div className="max-w-lg animate-fade-up">
            <span className="glass mb-5 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold text-white"><LuShieldCheck className="size-4 text-gold" /> Program Pelatihan VBSS</span>
            <h1 className="text-[44px] leading-[1.05] font-bold text-balance text-white">Visit, Board, Search, and Seizure</h1>
            <p className="mt-4 text-[17px] text-white/80">Platform pembelajaran resmi Gugus Keamanan Laut Koarmada I — materi berbasis Juknis VBSS KRI, kuis, simulasi pengambilan keputusan, dan sertifikasi.</p>
            <div className="mt-8 grid grid-cols-3 gap-3">
              {[["7", "Modul"], ["21", "Materi"], ["3", "Skenario"]].map(([n, l]) => (
                <div key={l} className="glass rounded-2xl p-4 text-white"><p className="font-heading text-3xl font-bold">{n}</p><p className="text-sm text-white/70">{l}</p></div>
              ))}
            </div>
          </div>
          <p className="text-xs text-white/50">© 2026 Guskamla Koarmada I · Jala Reksaka Santika</p>
        </div>
      </div>

      <div className="relative flex items-center justify-center px-5 py-10 sm:px-10">
        <div className="absolute inset-x-0 top-0 h-48 bg-naval lg:hidden" />
        <div className="relative w-full max-w-md">
          <div className="mb-6 lg:hidden"><Logo light big /></div>
          <div className="rounded-3xl border border-border bg-card p-6 shadow-lift sm:p-8 animate-fade-up">
            <h2 className="text-2xl font-bold">Masuk</h2>
            <p className="mt-1 text-sm text-muted-foreground">Gunakan akun pelatihan Anda untuk melanjutkan.</p>

            <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
              <fieldset>
                <legend className="mb-1.5 text-sm font-medium">Masuk sebagai</legend>
                <div className="grid grid-cols-3 gap-2">
                  {roles.map((r) => (
                    <button key={r.value} type="button" onClick={() => pick(r.value)} aria-pressed={role === r.value}
                      className={cn("flex flex-col items-center gap-1 rounded-2xl border p-3 text-center transition cursor-pointer",
                        role === r.value ? "border-ocean bg-ocean/5 ring-2 ring-ocean/20 dark:border-teal dark:bg-teal/10 dark:ring-teal/20" : "border-border hover:bg-muted")}>
                      <r.icon className={cn("size-5", role === r.value ? "text-ocean dark:text-teal" : "text-muted-foreground")} />
                      <span className="text-sm font-semibold">{r.label}</span>
                      <span className="hidden text-[11px] leading-tight text-muted-foreground sm:block">{r.desc}</span>
                    </button>
                  ))}
                </div>
              </fieldset>
              <Field label="NRP" htmlFor="login-nrp">
                <Input id="login-nrp" inputMode="numeric" value={nrp} onChange={(e) => { setNrp(e.target.value.replace(/\D/g, "")); setKnown(false); }} onBlur={() => lookup(role, nrp)} autoComplete="username" placeholder="Nomor Registrasi Pokok" />
              </Field>
              <Field label="Nama lengkap" htmlFor="login-name">
                <Input id="login-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="Sesuai data personel" />
              </Field>
              <Field label="Pangkat / Korps" htmlFor="login-pangkat">
                <Input id="login-pangkat" value={pangkat} onChange={(e) => setPangkat(e.target.value)} placeholder="Contoh: Serda Mar, Kapten Laut (P)" />
              </Field>
              {role !== "peserta" && !known && (
                <Field label="Kode akses" htmlFor="login-code" hint="Diberikan oleh admin. Hanya diminta saat pertama kali masuk.">
                  <div className="relative">
                    <LuKeyRound className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-gold" />
                    <Input id="login-code" value={code} onChange={(e) => setCode(e.target.value)} autoComplete="off" className="pl-10" placeholder="Kode akses Admin/Instruktur" />
                  </div>
                </Field>
              )}
              <Field label="Kata Sandi" htmlFor="login-pw">
                <div className="relative">
                  <Input id="login-pw" type={show ? "text" : "password"} value={pw} onChange={(e) => setPw(e.target.value)} autoComplete={known ? "current-password" : "new-password"} placeholder={known ? "Kata sandi Anda" : "Buat kata sandi (min. 6 karakter)"} className="pr-11" />
                  <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"} className="absolute top-1/2 right-2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground hover:bg-muted cursor-pointer">
                    {show ? <LuEyeOff className="size-4" /> : <LuEye className="size-4" />}
                  </button>
                </div>
              </Field>
              {err && <p role="alert" className="rounded-xl bg-red-500/10 px-3 py-2 text-sm text-red-700 dark:text-red-300">{err}</p>}
              <Button type="submit" variant="gradient" size="lg" className="w-full" disabled={loading}>
                {loading ? <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <LuLogIn />}
                {loading ? "Memproses…" : "Masuk"}
              </Button>
              <p className="text-center text-xs text-muted-foreground">{known ? "NRP sudah terdaftar — masukkan kata sandi Anda." : role !== "peserta" ? "Peran ini khusus personel yang ditunjuk Guskamla. Buat kata sandi Anda saat pertama kali masuk." : "Pertama kali masuk? NRP otomatis terdaftar dan kata sandi yang Anda buat akan dipakai untuk masuk berikutnya."}</p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
