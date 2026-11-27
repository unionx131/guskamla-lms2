import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  LuAward, LuBell, LuBookOpen, LuCalendarDays, LuChartColumn, LuClipboardCheck, LuEllipsis, LuFileText, LuGamepad2, LuHouse,
  LuLayoutDashboard, LuLogOut, LuMegaphone, LuMessagesSquare, LuMoon, LuPanelLeftClose, LuPanelLeftOpen, LuSearch, LuSun,
  LuTrophy, LuUser, LuUsers, LuX, LuListChecks, LuShip, LuInfo,
} from "react-icons/lu";
import type { IconType } from "react-icons";
import type { Role } from "@/data/types";
import { navigate } from "@/lib/router";
import { useApp } from "@/lib/store";
import { cn, relTime } from "@/lib/utils";
import { Avatar, Logo } from "./Art";

export interface NavItem { to: string; label: string; icon: IconType; match?: string[] }

const PESERTA: NavItem[] = [
  { to: "beranda", label: "Beranda", icon: LuHouse },
  { to: "modul", label: "Modul", icon: LuBookOpen, match: ["modul-detail", "pelajaran-detail"] },
  { to: "simulasi", label: "Simulasi", icon: LuGamepad2, match: ["simulasi-detail"] },
  { to: "kuis", label: "Kuis", icon: LuClipboardCheck, match: ["kuis-detail", "hasil-detail"] },
  { to: "sertifikat", label: "Sertifikat", icon: LuAward },
  { to: "jadwal", label: "Jadwal Latihan", icon: LuCalendarDays },
  { to: "forum", label: "Forum Diskusi", icon: LuMessagesSquare, match: ["forum-detail"] },
  { to: "peringkat", label: "Peringkat", icon: LuTrophy },
  { to: "pengumuman", label: "Pengumuman", icon: LuMegaphone },
  { to: "profil", label: "Profil", icon: LuUser },
];
const STAFF: NavItem[] = [
  { to: "admin", label: "Dasbor", icon: LuLayoutDashboard },
  { to: "kelola-modul", label: "Kelola Modul & Materi", icon: LuBookOpen },
  { to: "kelola-kuis", label: "Kelola Kuis", icon: LuListChecks },
  { to: "kelola-simulasi", label: "Kelola Simulasi", icon: LuShip },
  { to: "kelola-peserta", label: "Kelola Peserta", icon: LuUsers },
  { to: "laporan", label: "Laporan", icon: LuChartColumn },
  { to: "kelola-pengumuman", label: "Pengumuman & Jadwal", icon: LuMegaphone },
  { to: "forum", label: "Forum Diskusi", icon: LuMessagesSquare, match: ["forum-detail"] },
  { to: "profil", label: "Profil", icon: LuUser },
];
export const navFor = (r: Role) => (r === "peserta" ? PESERTA : STAFF);
export const homeFor = (r: Role) => (r === "peserta" ? "beranda" : "admin");
const roleLabel: Record<Role, string> = { peserta: "Peserta", instruktur: "Instruktur", admin: "Admin" };

const isActive = (it: NavItem, route: string) => it.to === route || (it.match?.includes(route) ?? false);

export function AppShell({ route, children }: { route: string; children: ReactNode }) {
  const { user } = useApp();
  const [collapsed, setCollapsed] = useState(() => { try { return localStorage.getItem("gk1lms:sb") === "1"; } catch { return false; } });
  const [moreOpen, setMoreOpen] = useState(false);
  const items = navFor(user!.role);
  useEffect(() => { try { localStorage.setItem("gk1lms:sb", collapsed ? "1" : "0"); } catch { /* */ } }, [collapsed]);
  useEffect(() => setMoreOpen(false), [route]);

  return (
    <div className="min-h-dvh">
      <a href="#main" onClick={(e) => { e.preventDefault(); document.getElementById("main")?.focus(); }} className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:rounded-lg focus:bg-card focus:px-3 focus:py-2">Lewati ke konten</a>
      <Sidebar items={items} route={route} collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} />
      <div className={cn("transition-[padding] duration-300", collapsed ? "lg:pl-[84px]" : "lg:pl-[264px]")}>
        <Topbar />
        <main id="main" tabIndex={-1} className="mx-auto w-full max-w-[1280px] px-4 pt-5 pb-28 outline-none sm:px-6 lg:px-8 lg:pb-12">{children}</main>
      </div>
      <BottomNav items={items} route={route} onMore={() => setMoreOpen(true)} />
      {moreOpen && <MoreSheet items={items} route={route} onClose={() => setMoreOpen(false)} />}
    </div>
  );
}

function Sidebar({ items, route, collapsed, onToggle }: { items: NavItem[]; route: string; collapsed: boolean; onToggle(): void }) {
  const { user, logout } = useApp();
  return (
    <aside className={cn("fixed inset-y-0 left-0 z-40 hidden flex-col bg-navy text-white transition-[width] duration-300 lg:flex", collapsed ? "w-[84px]" : "w-[264px]")} aria-label="Navigasi utama">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_60%_at_0%_100%,rgba(20,184,166,.25),transparent_60%),radial-gradient(90%_50%_at_100%_0%,rgba(30,79,163,.45),transparent_60%)]" />
      <div className={cn("relative flex h-16 items-center", collapsed ? "justify-center" : "justify-between px-5")}>
        <a href={`#${homeFor(user!.role)}`} aria-label="Beranda"><Logo compact={collapsed} light /></a>
      </div>
      <nav className="relative flex-1 space-y-1 overflow-y-auto px-3 py-4 scrollbar-thin">
        {!collapsed && <p className="px-3 pb-2 text-[11px] font-semibold text-white/45">Menu {roleLabel[user!.role]}</p>}
        {items.map((it) => {
          const active = isActive(it, route);
          return (
            <a key={it.to} href={`#${it.to}`} title={collapsed ? it.label : undefined} aria-current={active ? "page" : undefined}
              className={cn("group relative flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition",
                collapsed && "justify-center px-0",
                active ? "bg-white/12 text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,.1)]" : "text-white/70 hover:bg-white/6 hover:text-white")}>
              {active && <span className="absolute top-2 bottom-2 left-0 w-1 rounded-r-full bg-gold" />}
              <it.icon className={cn("size-[19px] shrink-0", active && "text-gold")} />
              {!collapsed && <span className="truncate">{it.label}</span>}
            </a>
          );
        })}
      </nav>
      <div className="relative border-t border-white/10 p-3">
        {!collapsed && (
          <div className="mb-2 flex items-center gap-3 rounded-xl bg-white/6 p-2.5">
            <Avatar name={user!.name} src={user!.avatar} className="size-9 text-xs" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{user!.name}</p>
              <p className="truncate text-[11px] text-white/60">{user!.pangkat} · {roleLabel[user!.role]}</p>
            </div>
          </div>
        )}
        <div className={cn("flex gap-1", collapsed && "flex-col")}>
          <button onClick={onToggle} aria-label={collapsed ? "Perluas sidebar" : "Ciutkan sidebar"} className="grid h-10 flex-1 place-items-center rounded-xl text-white/70 hover:bg-white/8 hover:text-white cursor-pointer">
            {collapsed ? <LuPanelLeftOpen className="size-[18px]" /> : <LuPanelLeftClose className="size-[18px]" />}
          </button>
          <button onClick={logout} aria-label="Keluar" title="Keluar" className="grid h-10 flex-1 place-items-center rounded-xl text-white/70 hover:bg-red-500/20 hover:text-white cursor-pointer"><LuLogOut className="size-[18px]" /></button>
        </div>
      </div>
    </aside>
  );
}

function Topbar() {
  const { user, theme, toggleTheme, logout } = useApp();
  const [mobileSearch, setMobileSearch] = useState(false);
  const [menu, setMenu] = useState(false);
  return (
    <header className="sticky top-0 z-30 border-b border-border/70 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center gap-2 px-4 sm:px-6 lg:px-8">
        <a href={`#${homeFor(user!.role)}`} className="lg:hidden" aria-label="Beranda"><Logo compact /></a>
        <div className="hidden flex-1 md:block"><GlobalSearch /></div>
        <div className="flex-1 md:hidden" />
        <button onClick={() => setMobileSearch((v) => !v)} aria-label="Cari" className="grid size-10 place-items-center rounded-xl hover:bg-muted md:hidden cursor-pointer"><LuSearch className="size-5" /></button>
        <button onClick={toggleTheme} aria-label={theme === "dark" ? "Mode terang" : "Mode gelap"} title={theme === "dark" ? "Mode terang" : "Mode gelap"} className="grid size-10 place-items-center rounded-xl hover:bg-muted cursor-pointer">
          {theme === "dark" ? <LuSun className="size-5 text-gold" /> : <LuMoon className="size-5" />}
        </button>
        <NotificationBell />
        <div className="relative">
          <button onClick={() => setMenu((m) => !m)} aria-haspopup="menu" aria-expanded={menu} className="flex items-center gap-2 rounded-xl p-1 pr-2 hover:bg-muted cursor-pointer">
            <Avatar name={user!.name} src={user!.avatar} className="size-8 text-xs" />
            <span className="hidden text-left leading-tight xl:block">
              <span className="block text-sm font-semibold">{user!.name}</span>
              <span className="block text-[11px] text-muted-foreground">{roleLabel[user!.role]}</span>
            </span>
          </button>
          {menu && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenu(false)} />
              <div role="menu" className="absolute right-0 z-20 mt-2 w-56 rounded-2xl border border-border bg-card p-1.5 shadow-lift animate-pop">
                <div className="px-3 py-2"><p className="text-sm font-semibold">{user!.pangkat} {user!.name}</p><p className="text-xs text-muted-foreground">NRP {user!.nrp}</p></div>
                <a role="menuitem" href="#profil" onClick={() => setMenu(false)} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-muted"><LuUser className="size-4" />Profil Saya</a>
                <button role="menuitem" onClick={logout} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-red-600 hover:bg-red-500/10 cursor-pointer dark:text-red-400"><LuLogOut className="size-4" />Keluar</button>
              </div>
            </>
          )}
        </div>
      </div>
      {mobileSearch && <div className="border-t border-border px-4 py-2 md:hidden animate-fade-in"><GlobalSearch autoFocus onDone={() => setMobileSearch(false)} /></div>}
    </header>
  );
}

function GlobalSearch({ autoFocus, onDone }: { autoFocus?: boolean; onDone?(): void }) {
  const { content, user } = useApp();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [idx, setIdx] = useState(0);
  const ref = useRef<HTMLInputElement>(null);
  const staff = user!.role !== "peserta";
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if ((e.key === "k" && (e.ctrlKey || e.metaKey)) || (e.key === "/" && !/input|textarea|select/i.test((e.target as HTMLElement).tagName))) {
        e.preventDefault();
        ref.current?.focus();
      }
    };
    document.addEventListener("keydown", on);
    return () => document.removeEventListener("keydown", on);
  }, []);
  const results = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (t.length < 2) return [];
    const has = (s: string) => s.toLowerCase().includes(t);
    const r: { type: string; title: string; sub: string; href: string; icon: IconType }[] = [];
    content.modules.forEach((m) => (has(m.title) || has(m.description)) && r.push({ type: "Modul", title: `Modul ${m.order}: ${m.title}`, sub: m.bab, href: staff ? "kelola-modul" : `modul-${m.id}`, icon: LuBookOpen }));
    content.lessons.forEach((l) => (has(l.title) || has(l.summary) || l.content.some(has)) && r.push({ type: "Materi", title: l.title, sub: content.modules.find((m) => m.id === l.moduleId)?.title ?? "", href: staff ? "kelola-modul" : `pelajaran-${l.id}`, icon: LuFileText }));
    content.quizzes.forEach((x) => (has(x.title) || x.questions.some((qq) => has(qq.text))) && r.push({ type: "Kuis", title: x.title, sub: `${x.questions.length} soal · ${x.duration} menit`, href: staff ? "kelola-kuis" : `kuis-${x.id}`, icon: LuClipboardCheck }));
    return r.slice(0, 9);
  }, [q, content, staff]);
  const go = (href: string) => { navigate(href); setQ(""); setOpen(false); onDone?.(); ref.current?.blur(); };
  return (
    <div className="relative max-w-md">
      <LuSearch className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
      <input ref={ref} autoFocus={autoFocus} value={q} onChange={(e) => { setQ(e.target.value); setOpen(true); setIdx(0); }}
        onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") { e.preventDefault(); setIdx((i) => Math.min(i + 1, results.length - 1)); }
          if (e.key === "ArrowUp") { e.preventDefault(); setIdx((i) => Math.max(i - 1, 0)); }
          if (e.key === "Enter" && results[idx]) go(results[idx].href);
          if (e.key === "Escape") { setOpen(false); ref.current?.blur(); onDone?.(); }
        }}
        role="combobox" aria-expanded={open && q.length > 1} aria-controls="search-results" aria-label="Cari modul, materi, atau kuis"
        placeholder="Cari modul, materi, kuis…" className="h-10 w-full rounded-xl border border-border bg-card pr-14 pl-10 text-base sm:text-sm placeholder:text-muted-foreground/80 focus:border-ocean focus:ring-2 focus:ring-ocean/20 focus:outline-none" />
      <kbd className="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 rounded-md border border-border px-1.5 text-[11px] text-muted-foreground lg:block">Ctrl K</kbd>
      {open && q.trim().length > 1 && (
        <div id="search-results" role="listbox" className="absolute top-12 right-0 left-0 z-50 overflow-hidden rounded-2xl border border-border bg-card shadow-lift animate-pop">
          {results.length === 0 ? (
            <p className="p-4 text-sm text-muted-foreground">Tidak ada hasil untuk “{q}”.</p>
          ) : results.map((r, i) => (
            <button key={r.type + r.title + i} role="option" aria-selected={i === idx} onMouseDown={(e) => e.preventDefault()} onClick={() => go(r.href)} onMouseEnter={() => setIdx(i)}
              className={cn("flex w-full items-center gap-3 px-3.5 py-2.5 text-left cursor-pointer", i === idx && "bg-muted")}>
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-ocean/10 text-ocean dark:bg-teal/15 dark:text-teal"><r.icon className="size-4" /></span>
              <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{r.title}</span><span className="block truncate text-xs text-muted-foreground">{r.sub}</span></span>
              <span className="text-[11px] font-semibold text-muted-foreground">{r.type}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function NotificationBell() {
  const { progress, markNotificationsRead, user, content } = useApp();
  const staffNotifs = content.threads.filter((t) => !t.answeredReplyId).slice(0, 10).map((t) => ({
    id: `sn-${t.id}`, kind: "info" as const, title: "Pertanyaan forum belum terjawab", body: t.title, createdAt: t.createdAt, read: false, href: `forum-${t.id}`,
  }));
  const [open, setOpen] = useState(false);
  const notifs = user!.role === "peserta" ? progress.notifications : staffNotifs;
  const unread = notifs.filter((n) => !n.read).length;
  const icon = { modul: LuBookOpen, kuis: LuClipboardCheck, sertifikat: LuAward, info: LuInfo };
  return (
    <div className="relative">
      <button onClick={() => setOpen((o) => !o)} aria-label={`Notifikasi${unread ? `, ${unread} belum dibaca` : ""}`} aria-expanded={open} className="relative grid size-10 place-items-center rounded-xl hover:bg-muted cursor-pointer">
        <LuBell className="size-5" />
        {unread > 0 && <span className="absolute top-1.5 right-1.5 grid min-w-[18px] place-items-center rounded-full bg-gold px-1 text-[10px] font-bold text-navy ring-2 ring-background">{unread}</span>}
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="fixed inset-x-3 top-16 z-20 rounded-2xl border border-border bg-card shadow-lift animate-pop sm:absolute sm:inset-x-auto sm:right-0 sm:top-12 sm:w-96">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <p className="font-semibold">Notifikasi</p>
              {unread > 0 && user!.role === "peserta" && <button onClick={markNotificationsRead} className="text-xs font-semibold text-ocean hover:underline cursor-pointer dark:text-teal">Tandai semua dibaca</button>}
            </div>
            <div className="max-h-96 overflow-y-auto scrollbar-thin">
              {notifs.length === 0 ? <p className="p-6 text-center text-sm text-muted-foreground">Belum ada notifikasi.</p> : notifs.map((n) => {
                const I = icon[n.kind];
                return (
                  <button key={n.id} onClick={() => { if (n.href) navigate(n.href); setOpen(false); }} className={cn("flex w-full gap-3 border-b border-border/60 px-4 py-3 text-left last:border-0 hover:bg-muted cursor-pointer", !n.read && "bg-ocean/[0.04] dark:bg-teal/[0.06]")}>
                    <span className={cn("grid size-9 shrink-0 place-items-center rounded-xl", n.kind === "sertifikat" ? "bg-gold/15 text-gold-700 dark:text-gold-300" : "bg-ocean/10 text-ocean dark:bg-teal/15 dark:text-teal")}><I className="size-4" /></span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2"><span className="truncate text-sm font-semibold">{n.title}</span>{!n.read && <span className="size-2 shrink-0 rounded-full bg-gold" />}</span>
                      <span className="block text-[13px] text-muted-foreground">{n.body}</span>
                      <span className="mt-0.5 block text-[11px] text-muted-foreground/80">{relTime(n.createdAt)}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
function BottomNav({ items, route, onMore }: { items: NavItem[]; route: string; onMore(): void }) {
  const primary = items.slice(0, 4);
  const moreActive = !primary.some((it) => isActive(it, route));
  return (
    <nav aria-label="Navigasi bawah" className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden">
      <div className="grid grid-cols-5">
        {primary.map((it) => {
          const a = isActive(it, route);
          return (
            <a key={it.to} href={`#${it.to}`} aria-current={a ? "page" : undefined} className={cn("flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium", a ? "text-ocean dark:text-teal" : "text-muted-foreground")}>
              <span className={cn("grid h-7 w-12 place-items-center rounded-full transition", a && "bg-ocean/10 dark:bg-teal/15")}><it.icon className="size-5" /></span>
              <span className="max-w-full truncate px-1">{it.label.split(" ")[0]}</span>
            </a>
          );
        })}
        <button onClick={onMore} className={cn("flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium cursor-pointer", moreActive ? "text-ocean dark:text-teal" : "text-muted-foreground")}>
          <span className={cn("grid h-7 w-12 place-items-center rounded-full", moreActive && "bg-ocean/10 dark:bg-teal/15")}><LuEllipsis className="size-5" /></span>Lainnya
        </button>
      </div>
    </nav>
  );
}

function MoreSheet({ items, route, onClose }: { items: NavItem[]; route: string; onClose(): void }) {
  const { logout } = useApp();
  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div className="absolute inset-0 bg-navy/50 backdrop-blur-sm animate-fade-in" onClick={onClose} />
      <div className="absolute inset-x-0 bottom-0 rounded-t-3xl border-t border-border bg-card p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-lift animate-fade-up">
        <div className="mb-3 flex items-center justify-between"><p className="font-heading font-semibold">Menu</p><button onClick={onClose} aria-label="Tutup menu" className="rounded-lg p-1.5 hover:bg-muted cursor-pointer"><LuX className="size-5" /></button></div>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {items.map((it) => (
            <a key={it.to} href={`#${it.to}`} className={cn("flex flex-col items-center gap-1.5 rounded-2xl p-3 text-center text-xs font-medium", isActive(it, route) ? "bg-ocean/10 text-ocean dark:bg-teal/15 dark:text-teal" : "bg-muted/60 hover:bg-muted")}>
              <it.icon className="size-5" />{it.label}
            </a>
          ))}
          <button onClick={logout} className="flex flex-col items-center gap-1.5 rounded-2xl bg-red-500/10 p-3 text-xs font-medium text-red-600 cursor-pointer dark:text-red-400"><LuLogOut className="size-5" />Keluar</button>
        </div>
      </div>
    </div>
  );
}
