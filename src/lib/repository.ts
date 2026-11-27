/**
 * Data access layer.
 *
 * Today everything lives in localStorage. To move to Supabase, implement the
 * same `Repository` interface with supabase-js (tables: modules, lessons, quizzes,
 * scenarios, schedule, announcements, forum_threads, progress, users) and swap
 * the export at the bottom of this file. Components never touch storage directly.
 */
import { announcements, forumThreads, schedule } from "@/data/content";
import { lessons, modules } from "@/data/modules";
import { quizzes } from "@/data/quizzes";
import { scenarios } from "@/data/scenarios";
import type { Announcement, ForumThread, Lesson, Module, Progress, Quiz, Scenario, ScheduleItem, User } from "@/data/types";

export interface ContentState {
  modules: Module[];
  lessons: Lesson[];
  quizzes: Quiz[];
  scenarios: Scenario[];
  schedule: ScheduleItem[];
  announcements: Announcement[];
  threads: ForumThread[];
}

export interface Repository {
  loadContent(): ContentState;
  saveContent(c: ContentState): void;
  loadProgress(userId: string): Progress;
  saveProgress(userId: string, p: Progress): void;
  loadSession(): User | null;
  saveSession(u: User | null): void;
  loadTheme(): "light" | "dark" | null;
  saveTheme(t: "light" | "dark"): void;
  loadPassword(userId: string): string | null;
  savePassword(userId: string, pw: string): void;
  loadUsers(): User[];
  saveUser(u: User): void;
  clearProgress(userIds: string[]): void;
  resetAll(): void;
}

// v2: seluruh riwayat & pencapaian versi sebelumnya dikosongkan
const PREFIX = "gk1lms:v2:";
const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));

export const seedContent = (): ContentState => clone({ modules, lessons, quizzes, scenarios, schedule, announcements, threads: forumThreads });

export const emptyProgress = (): Progress => ({
  completedLessons: [],
  lastLessonId: null,
  quizAttempts: [],
  simulations: [],
  certificate: null,
  notifications: [],
  history: [],
});

// In-memory fallback when localStorage is blocked (e.g. sandboxed preview)
const mem = new Map<string, string>();
const store = {
  get(k: string) {
    try { return localStorage.getItem(PREFIX + k); } catch { return mem.get(k) ?? null; }
  },
  set(k: string, v: string) {
    try { localStorage.setItem(PREFIX + k, v); } catch { mem.set(k, v); }
  },
  clear() {
    try { Object.keys(localStorage).filter((k) => k.startsWith(PREFIX)).forEach((k) => localStorage.removeItem(k)); } catch { /* ignore */ }
    mem.clear();
  },
};
const read = <T,>(k: string, fallback: T): T => {
  const raw = store.get(k);
  if (!raw) return fallback;
  try { return JSON.parse(raw) as T; } catch { return fallback; }
};

try { Object.keys(localStorage).filter((k) => k.startsWith("gk1lms:v1:")).forEach((k) => localStorage.removeItem(k)); } catch { /* ignore */ }

class LocalStorageRepository implements Repository {
  loadContent() { return read<ContentState>("content", seedContent()); }
  saveContent(c: ContentState) { store.set("content", JSON.stringify(c)); }
  loadProgress(userId: string) { return { ...emptyProgress(), ...read<Partial<Progress>>(`progress:${userId}`, {}) }; }
  saveProgress(userId: string, p: Progress) { store.set(`progress:${userId}`, JSON.stringify(p)); }
  loadSession() { return read<User | null>("session", null); }
  saveSession(u: User | null) { store.set("session", JSON.stringify(u)); }
  loadTheme() { return read<"light" | "dark" | null>("theme", null); }
  saveTheme(t: "light" | "dark") { store.set("theme", JSON.stringify(t)); }
  loadPassword(userId: string) { return read<string | null>(`pw:${userId}`, null); }
  savePassword(userId: string, pw: string) { store.set(`pw:${userId}`, JSON.stringify(pw)); }
  loadUsers() { return read<User[]>("users", []); }
  saveUser(u: User) {
    const all = this.loadUsers().filter((x) => x.id !== u.id);
    store.set("users", JSON.stringify([...all, u]));
  }
  clearProgress(userIds: string[]) { userIds.forEach((id) => store.set(`progress:${id}`, JSON.stringify(emptyProgress()))); }
  resetAll() { store.clear(); }
}

export const repo: Repository = new LocalStorageRepository();
