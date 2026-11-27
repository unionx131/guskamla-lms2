import { badgeDefs, type BadgeId } from "@/data/content";
import { FINAL_QUIZ_ID } from "@/data/quizzes";
import type { Module, Progress, Quiz } from "@/data/types";
import type { ContentState } from "./repository";

export type ModuleStatus = "Belum Mulai" | "Sedang Berjalan" | "Selesai";

export const lessonsOf = (c: ContentState, moduleId: string) =>
  c.lessons.filter((l) => l.moduleId === moduleId).sort((a, b) => a.order - b.order);

export const sortedModules = (c: ContentState) => [...c.modules].sort((a, b) => a.order - b.order);

export const moduleDuration = (c: ContentState, m: Module) =>
  lessonsOf(c, m.id).reduce((s, l) => s + l.duration, 0) || m.duration;

export function bestScore(p: Progress, quizId: string): number | null {
  const s = p.quizAttempts.filter((a) => a.quizId === quizId).map((a) => a.score);
  return s.length ? Math.max(...s) : null;
}

export function isQuizPassed(c: ContentState, p: Progress, quizId: string) {
  const q = c.quizzes.find((x) => x.id === quizId);
  const b = bestScore(p, quizId);
  return !!q && b !== null && b >= q.passingGrade;
}

export const attemptsUsed = (p: Progress, quizId: string) => p.quizAttempts.filter((a) => a.quizId === quizId).length;

export function isModuleUnlocked(c: ContentState, p: Progress, m: Module) {
  const mods = sortedModules(c);
  const i = mods.findIndex((x) => x.id === m.id);
  if (i <= 0) return true;
  return isQuizPassed(c, p, mods[i - 1].quizId);
}

export function moduleProgress(c: ContentState, p: Progress, m: Module) {
  const ls = lessonsOf(c, m.id);
  const done = ls.filter((l) => p.completedLessons.includes(l.id)).length;
  const quizPassed = isQuizPassed(c, p, m.quizId);
  const total = ls.length + 1;
  const pct = Math.round(((done + (quizPassed ? 1 : 0)) / Math.max(1, total)) * 100);
  const status: ModuleStatus = quizPassed && done === ls.length ? "Selesai" : done > 0 || bestScore(p, m.quizId) !== null ? "Sedang Berjalan" : "Belum Mulai";
  return { done, lessons: ls.length, pct, status, quizPassed, locked: !isModuleUnlocked(c, p, m) };
}

export function overallProgress(c: ContentState, p: Progress) {
  const total = c.lessons.length + c.quizzes.length;
  const done = p.completedLessons.filter((id) => c.lessons.some((l) => l.id === id)).length +
    c.quizzes.filter((q) => isQuizPassed(c, p, q.id)).length;
  return Math.round((done / Math.max(1, total)) * 100);
}

export const modulesCompleted = (c: ContentState, p: Progress) =>
  c.modules.filter((m) => moduleProgress(c, p, m).status === "Selesai").length;

export function avgQuizScore(c: ContentState, p: Progress) {
  const s = c.quizzes.map((q) => bestScore(p, q.id)).filter((x): x is number => x !== null);
  return s.length ? Math.round(s.reduce((a, b) => a + b, 0) / s.length) : 0;
}

export function canTakeQuiz(c: ContentState, p: Progress, q: Quiz): { ok: boolean; reason?: string } {
  if (q.moduleId) {
    const m = c.modules.find((x) => x.id === q.moduleId);
    if (m && !isModuleUnlocked(c, p, m)) return { ok: false, reason: "Modul masih terkunci" };
  } else {
    const missing = c.modules.filter((m) => !isQuizPassed(c, p, m.quizId));
    if (missing.length) return { ok: false, reason: `Lulus semua kuis modul terlebih dahulu (${missing.length} tersisa)` };
  }
  if (isQuizPassed(c, p, q.id)) return { ok: true };
  if (attemptsUsed(p, q.id) >= q.maxAttempts) return { ok: false, reason: "Batas percobaan habis — hubungi instruktur" };
  return { ok: true };
}

export function certificateRequirements(c: ContentState, p: Progress) {
  const mods = sortedModules(c).map((m) => ({ label: `Lulus Modul ${m.order}: ${m.title}`, done: moduleProgress(c, p, m).status === "Selesai" }));
  const fq = c.quizzes.find((q) => q.id === FINAL_QUIZ_ID);
  const fb = bestScore(p, FINAL_QUIZ_ID);
  return [...mods, { label: `Ujian Akhir ≥ ${fq?.passingGrade ?? 80}%${fb !== null ? ` (nilai terbaik ${fb})` : ""}`, done: isQuizPassed(c, p, FINAL_QUIZ_ID) }];
}

export function earnedBadges(c: ContentState, p: Progress, forumPosts = 0): BadgeId[] {
  const out: BadgeId[] = [];
  if (p.completedLessons.length > 0) out.push("first-step");
  const first = sortedModules(c)[0];
  if (first && isQuizPassed(c, p, first.quizId)) out.push("module-1");
  if (modulesCompleted(c, p) >= 4) out.push("half-way");
  if (p.quizAttempts.some((a) => a.score === 100)) out.push("perfect");
  if (p.simulations.some((s) => s.score >= 80)) out.push("simulator");
  if (c.scenarios.length && c.scenarios.every((s) => p.simulations.some((r) => r.scenarioId === s.id))) out.push("all-sims");
  if (forumPosts > 0) out.push("forum");
  if (p.certificate) out.push("certified");
  return out;
}
export const badgeInfo = (id: BadgeId) => badgeDefs.find((b) => b.id === id)!;

export function points(c: ContentState, p: Progress, badges: number) {
  const quiz = c.quizzes.reduce((s, q) => s + (bestScore(p, q.id) ?? 0), 0);
  const sims = c.scenarios.reduce((s, sc) => {
    const b = p.simulations.filter((r) => r.scenarioId === sc.id).map((r) => r.score);
    return s + (b.length ? Math.max(...b) : 0);
  }, 0);
  return p.completedLessons.length * 10 + quiz + Math.round(sims / 2) + badges * 25;
}

export function nextLesson(c: ContentState, p: Progress) {
  if (p.lastLessonId) {
    const l = c.lessons.find((x) => x.id === p.lastLessonId);
    if (l) return l;
  }
  for (const m of sortedModules(c)) {
    if (!isModuleUnlocked(c, p, m)) break;
    const l = lessonsOf(c, m.id).find((x) => !p.completedLessons.includes(x.id));
    if (l) return l;
  }
  return c.lessons[0];
}
