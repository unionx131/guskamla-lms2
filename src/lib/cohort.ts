import { useMemo } from "react";
import type { ActivityLog, ParticipantStat, User } from "@/data/types";
import { useApp } from "./store";
import { bestScore, earnedBadges, modulesCompleted, points } from "./progress";
import { repo } from "./repository";
import { avg } from "./utils";

export interface CohortRow { user: User; stat: ParticipantStat; progress: number; avgScore: number; points: number; badges: number; status: "Belum Mulai" | "Berjalan" | "Selesai"; history: ActivityLog[] }

/**
 * Peserta terdaftar beserta progres nyata mereka.
 * Saat ini dibaca dari penyimpanan browser; setelah tersambung Supabase,
 * data ini berasal dari tabel users + progress sehingga lintas perangkat.
 */
export function useCohort(): CohortRow[] {
  const { content, user, progress: myProgress } = useApp();
  return useMemo(() => {
    const totalUnits = content.lessons.length + content.quizzes.length;
    const forumCount = (id: string) => content.threads.filter((t) => t.authorId === id).length + content.threads.flatMap((t) => t.replies).filter((r) => r.authorId === id).length;
    return repo.loadUsers().filter((u) => u.role === "peserta").map((u) => {
      const me = user?.id === u.id;
      const p = me ? myProgress : repo.loadProgress(u.id);
      const usr = me ? user! : u;
      const qs: Record<string, number> = {};
      content.quizzes.forEach((q) => { const b = bestScore(p, q.id); if (b !== null) qs[q.id] = b; });
      const b = earnedBadges(content, p, forumCount(u.id)).length;
      const passedUnits = content.quizzes.filter((q) => (qs[q.id] ?? 0) >= q.passingGrade).length;
      const lessonsDone = p.completedLessons.filter((id) => content.lessons.some((l) => l.id === id)).length;
      const pct = Math.round(((lessonsDone + passedUnits) / Math.max(1, totalUnits)) * 100);
      const stat: ParticipantStat = {
        userId: u.id, lessonsDone, modulesDone: modulesCompleted(content, p), quizScores: qs,
        simAvg: avg(p.simulations.map((s) => s.score)), lastActive: (p.history[0]?.at ?? u.joinedAt).slice(0, 10), certified: !!p.certificate,
      };
      return { user: usr, stat, progress: pct, avgScore: avg(Object.values(qs)), points: points(content, p, b), badges: b, status: p.certificate ? "Selesai" : pct > 0 ? "Berjalan" : "Belum Mulai", history: p.history.map((h) => ({ ...h, userName: `${usr.pangkat} ${usr.name}` })) } as CohortRow;
    });
  }, [content, user, myProgress]);
}
