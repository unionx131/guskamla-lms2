import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { FINAL_QUIZ_ID } from "@/data/quizzes";
import type { ActivityLog, Certificate, Notification, Progress, QuizAttempt, Role, SimulationResult, User } from "@/data/types";
import { staffEntry } from "@/config/access";
import { emptyProgress, repo, seedContent, type ContentState } from "./repository";
import { isQuizPassed, lessonsOf, sortedModules } from "./progress";
import { uid } from "./utils";

interface Store {
  user: User | null;
  content: ContentState;
  progress: Progress;
  theme: "light" | "dark";
  toggleTheme(): void;
  login(role: Role, data: { nrp: string; name: string; pangkat: string; password: string }): void;
  logout(): void;
  updateUser(patch: Partial<User>): void;
  openLesson(id: string): void;
  completeLesson(id: string): void;
  submitQuiz(a: Omit<QuizAttempt, "id" | "userId" | "passed">): QuizAttempt;
  saveSimulation(r: Omit<SimulationResult, "id" | "userId">): SimulationResult;
  markNotificationsRead(): void;
  updateContent(fn: (c: ContentState) => ContentState): void;
  resetContent(): void;
  log(text: string): void;
}

const Ctx = createContext<Store | null>(null);

function welcomeNotifs(): Notification[] {
  const now = new Date().toISOString();
  return [
    { id: uid("n"), kind: "info", title: "Selamat bergabung!", body: "Mulai belajar dari Modul 1: Pengantar VBSS & Dasar Hukum Maritim.", createdAt: now, read: false, href: "modul-m1" },
    { id: uid("n"), kind: "modul", title: "Pengumuman baru", body: "Latihan Terpadu VBSS 14 Desember 2026.", createdAt: now, read: false, href: "pengumuman" },
  ];
}

function certNumber() {
  const y = new Date().getFullYear();
  const n = Math.floor(1000 + Math.random() * 9000);
  const chk = Math.random().toString(36).slice(2, 5).toUpperCase();
  return `VBSS/GK1/${y}/${n}-${chk}`;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const s = repo.loadSession();
    // Sesi admin/instruktur yang aksesnya sudah dicabut otomatis keluar
    if (s && s.role !== "peserta" && !staffEntry(s.role, s.nrp)) { repo.saveSession(null); return null; }
    return s;
  });
  const [content, setContent] = useState<ContentState>(() => repo.loadContent());
  const [progress, setProgress] = useState<Progress>(() => (user ? repo.loadProgress(user.id) : emptyProgress()));
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    const saved = repo.loadTheme();
    if (saved) return saved;
    const attr = document.documentElement.getAttribute("data-theme");
    if (attr === "dark" || attr === "light") return attr;
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  const commitProgress = useCallback((fn: (p: Progress) => Progress) => {
    setProgress((prev) => {
      const next = fn(prev);
      if (user) repo.saveProgress(user.id, next);
      return next;
    });
  }, [user]);

  const notify = (p: Progress, n: Omit<Notification, "id" | "createdAt" | "read">): Progress => ({
    ...p,
    notifications: [{ ...n, id: uid("n"), createdAt: new Date().toISOString(), read: false }, ...p.notifications].slice(0, 40),
  });
  const addHistory = (p: Progress, text: string): Progress => ({
    ...p,
    history: [{ id: uid("h"), userId: user?.id ?? "", userName: user?.name ?? "", text, at: new Date().toISOString() } as ActivityLog, ...p.history].slice(0, 80),
  });

  const store = useMemo<Store>(() => ({
    user, content, progress, theme,
    toggleTheme() {
      setTheme((t) => {
        const n = t === "dark" ? "light" : "dark";
        repo.saveTheme(n);
        return n;
      });
    },
    login(role, data) {
      const nrp = data.nrp.trim();
      const known = repo.loadUsers().find((u) => u.role === role && u.nrp === nrp);
      const autoEmail = `${nrp}@guskamla1.tnial.mil.id`;
      const u: User = known
        ? { ...known, name: data.name.trim(), pangkat: data.pangkat.trim(), email: known.email === autoEmail ? "" : known.email, satuan: known.satuan === "Guskamla Koarmada I" && !known.email ? "" : known.satuan }
        : { id: `u-${role}-${nrp}`, nrp, name: data.name.trim(), pangkat: data.pangkat.trim(), email: "", satuan: "", role, joinedAt: new Date().toISOString().slice(0, 10) };
      if (!repo.loadPassword(u.id)) repo.savePassword(u.id, data.password);
      repo.saveUser(u);
      repo.saveSession(u);
      let p = repo.loadProgress(u.id);
      if (role === "peserta" && !p.notifications.length && !p.history.length) {
        p = { ...p, notifications: welcomeNotifs() };
        repo.saveProgress(u.id, p);
      }
      setUser(u);
      setProgress(p);
    },
    logout() {
      repo.saveSession(null);
      setUser(null);
      location.hash = "";
    },
    updateUser(patch) {
      setUser((u) => {
        if (!u) return u;
        const n = { ...u, ...patch };
        repo.saveSession(n);
        repo.saveUser(n);
        return n;
      });
    },
    openLesson(id) {
      commitProgress((p) => (p.lastLessonId === id ? p : { ...p, lastLessonId: id }));
    },
    completeLesson(id) {
      commitProgress((p) => {
        if (p.completedLessons.includes(id)) return p;
        const l = content.lessons.find((x) => x.id === id);
        let n: Progress = { ...p, completedLessons: [...p.completedLessons, id] };
        n = addHistory(n, `Menyelesaikan materi "${l?.title ?? id}"`);
        if (l) {
          const ls = lessonsOf(content, l.moduleId);
          if (ls.every((x) => n.completedLessons.includes(x.id))) {
            const m = content.modules.find((x) => x.id === l.moduleId);
            n = notify(n, { kind: "kuis", title: "Kuis siap dikerjakan", body: `Semua materi ${m?.title ?? ""} selesai. Kerjakan kuisnya!`, href: `kuis-${m?.quizId}` });
          }
        }
        return n;
      });
    },
    submitQuiz(a) {
      const q = content.quizzes.find((x) => x.id === a.quizId)!;
      const attempt: QuizAttempt = { ...a, id: uid("at"), userId: user?.id ?? "", passed: a.score >= q.passingGrade };
      commitProgress((p) => {
        const wasPassed = isQuizPassed(content, p, q.id);
        let n: Progress = { ...p, quizAttempts: [...p.quizAttempts, attempt] };
        n = addHistory(n, `Mengerjakan ${q.title} — nilai ${a.score} (${attempt.passed ? "Lulus" : "Belum lulus"})`);
        n = notify(n, { kind: "kuis", title: attempt.passed ? "Selamat, Anda lulus!" : "Hasil kuis tersedia", body: `${q.title}: nilai ${a.score}.`, href: `hasil-${attempt.id}` });
        if (attempt.passed && !wasPassed && q.moduleId) {
          const mods = sortedModules(content);
          const i = mods.findIndex((m) => m.id === q.moduleId);
          const next = mods[i + 1];
          if (next) n = notify(n, { kind: "modul", title: "Modul baru terbuka", body: `Modul ${next.order}: ${next.title} kini dapat dipelajari.`, href: `modul-${next.id}` });
          else n = notify(n, { kind: "kuis", title: "Ujian Akhir terbuka", body: "Seluruh kuis modul lulus. Ujian Akhir siap dikerjakan.", href: `kuis-${FINAL_QUIZ_ID}` });
        }
        const allModules = content.modules.every((m) => isQuizPassed(content, n, m.quizId) && lessonsOf(content, m.id).every((l) => n.completedLessons.includes(l.id)));
        if (!n.certificate && allModules && isQuizPassed(content, n, FINAL_QUIZ_ID)) {
          const fs = Math.max(...n.quizAttempts.filter((x) => x.quizId === FINAL_QUIZ_ID).map((x) => x.score));
          const cert: Certificate = { id: uid("c"), number: certNumber(), userId: user?.id ?? "", issuedAt: new Date().toISOString(), finalScore: fs };
          n = { ...n, certificate: cert };
          n = notify(n, { kind: "sertifikat", title: "Sertifikat siap!", body: "Sertifikat Pelatihan VBSS Anda telah terbit.", href: "sertifikat" });
          n = addHistory(n, "Memperoleh Sertifikat Pelatihan VBSS");
        }
        return n;
      });
      return attempt;
    },
    saveSimulation(r) {
      const res: SimulationResult = { ...r, id: uid("sr"), userId: user?.id ?? "" };
      const s = content.scenarios.find((x) => x.id === r.scenarioId);
      commitProgress((p) => addHistory({ ...p, simulations: [...p.simulations, res] }, `Menyelesaikan simulasi "${s?.title ?? ""}" — skor ${r.score}%`));
      return res;
    },
    markNotificationsRead() {
      commitProgress((p) => ({ ...p, notifications: p.notifications.map((n) => ({ ...n, read: true })) }));
    },
    updateContent(fn) {
      setContent((c) => {
        const n = fn(c);
        repo.saveContent(n);
        return n;
      });
    },
    resetContent() {
      const c = seedContent();
      repo.saveContent(c);
      setContent(c);
    },
    log(text) {
      commitProgress((p) => addHistory(p, text));
    },
  }), [user, content, progress, theme, commitProgress]);

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useApp() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useApp must be used within AppProvider");
  return s;
}
