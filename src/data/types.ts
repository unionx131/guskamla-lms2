// Typed domain model. Mirrors the future Supabase tables 1:1
// (modules, lessons, quizzes, questions, scenarios, users, schedule, announcements, threads).

export type Role = "peserta" | "instruktur" | "admin";

export interface User {
  id: string;
  nrp: string;
  email: string;
  name: string;
  pangkat: string;
  satuan: string;
  role: Role;
  avatar?: string; // data URL when uploaded
  joinedAt: string;
}

export interface Lesson {
  id: string;
  moduleId: string;
  order: number;
  title: string;
  duration: number; // minutes
  videoUrl: string;
  pdfName: string;
  summary: string;
  content: string[]; // paragraphs; lines starting with "• " render as bullets
  keyPoints: string[];
}

export interface Module {
  id: string;
  order: number;
  title: string;
  description: string;
  bab: string; // reference to BUJUKNIS chapter
  cover: CoverTheme;
  duration: number; // minutes total (computed fallback)
  quizId: string;
}

export type CoverTheme = "law" | "plan" | "approach" | "board" | "search" | "seize" | "report";

export type QuestionType = "mc" | "tf";

export interface Question {
  id: string;
  type: QuestionType;
  text: string;
  options: string[]; // for tf: ["Benar", "Salah"]
  answer: number; // index of correct option
  explanation: string;
}

export interface Quiz {
  id: string;
  moduleId: string | null; // null = ujian akhir
  title: string;
  duration: number; // minutes
  passingGrade: number; // %
  maxAttempts: number;
  questions: Question[];
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  userId: string;
  score: number;
  passed: boolean;
  answers: (number | null)[];
  startedAt: string;
  finishedAt: string;
  timeSpent: number; // seconds
}

export interface ScenarioOption {
  id: string;
  text: string;
  points: number; // 0..10
  correct: boolean;
  feedback: string;
}

export interface ScenarioStep {
  id: string;
  title: string;
  phase: string;
  situation: string;
  options: ScenarioOption[];
}

export interface Scenario {
  id: string;
  title: string;
  level: "Dasar" | "Menengah" | "Lanjut";
  threat: "Compliant" | "Non-Compliant" | "Opposed";
  timeLimit: number; // seconds
  situation: string;
  objective: string;
  ship: { name: string; type: string; flag: string; gt: string; crew: number; cargo: string; lastPort: string };
  steps: ScenarioStep[];
}

export interface SimulationResult {
  id: string;
  scenarioId: string;
  userId: string;
  score: number; // %
  correct: number;
  total: number;
  timeSpent: number;
  choices: string[]; // option ids
  finishedAt: string;
}

export type SessionKind = "teori" | "praktik" | "ujian";

export interface ScheduleItem {
  id: string;
  title: string;
  kind: SessionKind;
  date: string; // YYYY-MM-DD
  start: string; // HH:mm
  end: string;
  location: string;
  instructor: string;
  moduleId?: string;
}

export type Priority = "tinggi" | "sedang" | "rendah";

export interface Announcement {
  id: string;
  title: string;
  body: string;
  priority: Priority;
  date: string;
  author: string;
}

export interface ForumReply {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: Role;
  body: string;
  createdAt: string;
  likes: string[];
}

export interface ForumThread {
  id: string;
  moduleId: string;
  title: string;
  body: string;
  authorId: string;
  authorName: string;
  authorRole: Role;
  createdAt: string;
  likes: string[];
  answeredReplyId: string | null;
  replies: ForumReply[];
}

export interface Notification {
  id: string;
  kind: "modul" | "kuis" | "sertifikat" | "info";
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
  href?: string;
}

export interface Certificate {
  id: string;
  number: string;
  userId: string;
  issuedAt: string;
  finalScore: number;
}

export interface ActivityLog {
  id: string;
  userId: string;
  userName: string;
  text: string;
  at: string;
}

/** Per-user progress — persisted in localStorage today, a `progress` table later. */
export interface Progress {
  completedLessons: string[];
  lastLessonId: string | null;
  quizAttempts: QuizAttempt[];
  simulations: SimulationResult[];
  certificate: Certificate | null;
  notifications: Notification[];
  history: ActivityLog[];
}

/** Aggregate stats for the mock cohort (used by admin views). */
export interface ParticipantStat {
  userId: string;
  lessonsDone: number;
  modulesDone: number;
  quizScores: Record<string, number>; // quizId -> best score
  simAvg: number;
  lastActive: string;
  certified: boolean;
}
