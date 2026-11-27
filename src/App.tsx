import { useEffect, useState, type ReactNode } from "react";
import { AppShell, homeFor } from "@/components/Layout";
import { PageSkeleton } from "@/components/common";
import { ToastProvider } from "@/components/ui/toast";
import { navigate, useRoute } from "@/lib/router";
import { AppProvider, useApp } from "@/lib/store";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import { ModuleDetailPage, ModulesPage } from "@/pages/Modules";
import LessonPage from "@/pages/Lesson";
import { SimulationPlayPage, SimulationsPage } from "@/pages/Simulations";
import { QuizPlayPage, QuizResultPage, QuizzesPage } from "@/pages/Quizzes";
import CertificatePage from "@/pages/Certificate";
import SchedulePage from "@/pages/Schedule";
import { ForumPage, ForumThreadPage } from "@/pages/Forum";
import LeaderboardPage from "@/pages/Leaderboard";
import AnnouncementsPage from "@/pages/Announcements";
import ProfilePage from "@/pages/Profile";
import { AdminDashboard, ManageAnnouncements, ManageModules, ManageParticipants, ManageQuizzes, ManageSimulations, ReportsPage } from "@/pages/admin";

const PESERTA_ROUTES = new Set(["beranda", "modul", "modul-detail", "pelajaran-detail", "simulasi", "simulasi-detail", "kuis", "kuis-detail", "hasil-detail", "sertifikat", "jadwal", "peringkat", "pengumuman"]);
const STAFF_ROUTES = new Set(["admin", "kelola-modul", "kelola-kuis", "kelola-simulasi", "kelola-peserta", "laporan", "kelola-pengumuman"]);
const SHARED = new Set(["forum", "forum-detail", "profil"]);
const SKELETON_ROUTES = new Set(["beranda", "modul", "kuis", "simulasi", "peringkat", "admin", "laporan", "kelola-peserta"]);

function Router() {
  const { user } = useApp();
  const route = useRoute();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!SKELETON_ROUTES.has(route.name)) return;
    setLoading(true);
    const t = setTimeout(() => setLoading(false), 280);
    return () => clearTimeout(t);
  }, [route.path]);

  useEffect(() => {
    if (!user) return;
    const allowed = user.role === "peserta" ? PESERTA_ROUTES : STAFF_ROUTES;
    if (!allowed.has(route.name) && !SHARED.has(route.name)) navigate(homeFor(user.role));
  }, [user, route.name]);

  useEffect(() => {
    const base = "Guskamla Koarmada I Learning";
    const label = route.name.replace(/-detail$/, "").replace(/-/g, " ");
    document.title = user ? `${label.charAt(0).toUpperCase() + label.slice(1)} · ${base}` : `Masuk · ${base}`;
  }, [route.name, user]);

  if (!user) return <Login />;

  const pages: Record<string, () => ReactNode> = {
    beranda: () => <Dashboard />,
    modul: () => <ModulesPage />,
    "modul-detail": () => <ModuleDetailPage id={route.id!} />,
    "pelajaran-detail": () => <LessonPage id={route.id!} />,
    simulasi: () => <SimulationsPage />,
    "simulasi-detail": () => <SimulationPlayPage key={route.id} id={route.id!} />,
    kuis: () => <QuizzesPage />,
    "kuis-detail": () => <QuizPlayPage key={route.path} id={route.id!} />,
    "hasil-detail": () => <QuizResultPage id={route.id!} />,
    sertifikat: () => <CertificatePage />,
    jadwal: () => <SchedulePage />,
    forum: () => <ForumPage />,
    "forum-detail": () => <ForumThreadPage id={route.id!} />,
    peringkat: () => <LeaderboardPage />,
    pengumuman: () => <AnnouncementsPage />,
    profil: () => <ProfilePage />,
    admin: () => <AdminDashboard />,
    "kelola-modul": () => <ManageModules />,
    "kelola-kuis": () => <ManageQuizzes />,
    "kelola-simulasi": () => <ManageSimulations />,
    "kelola-peserta": () => <ManageParticipants />,
    laporan: () => <ReportsPage />,
    "kelola-pengumuman": () => <ManageAnnouncements />,
  };
  const render = pages[route.name] ?? pages[homeFor(user.role)];
  return (
    <AppShell route={route.name}>
      {loading ? <PageSkeleton /> : <div key={route.path} className="animate-fade-in">{render()}</div>}
    </AppShell>
  );
}

export default function App() {
  return (
    <AppProvider>
      <ToastProvider>
        <Router />
      </ToastProvider>
    </AppProvider>
  );
}
