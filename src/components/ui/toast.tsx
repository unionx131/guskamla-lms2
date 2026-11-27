import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { LuCircleCheck, LuCircleAlert, LuInfo, LuX } from "react-icons/lu";
import { cn } from "@/lib/utils";

type Tone = "success" | "error" | "info";
interface Toast { id: number; title: string; desc?: string; tone: Tone }
const Ctx = createContext<(t: Omit<Toast, "id" | "tone"> & { tone?: Tone }) => void>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Toast[]>([]);
  const push = useCallback((t: Omit<Toast, "id" | "tone"> & { tone?: Tone }) => {
    const id = Date.now() + Math.random();
    setItems((x) => [...x.slice(-3), { tone: "success", ...t, id }]);
    setTimeout(() => setItems((x) => x.filter((i) => i.id !== id)), 3800);
  }, []);
  const Icon = { success: LuCircleCheck, error: LuCircleAlert, info: LuInfo };
  return (
    <Ctx.Provider value={push}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-3 bottom-20 z-[90] flex flex-col items-center gap-2 sm:inset-x-auto sm:right-5 sm:bottom-5 sm:items-end">
        {items.map((t) => {
          const I = Icon[t.tone];
          return (
            <div key={t.id} className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border border-border bg-card p-3.5 shadow-lift animate-fade-up">
              <I className={cn("mt-0.5 size-5 shrink-0", t.tone === "success" ? "text-teal" : t.tone === "error" ? "text-red-500" : "text-ocean dark:text-blue-300")} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{t.title}</p>
                {t.desc && <p className="mt-0.5 text-[13px] text-muted-foreground">{t.desc}</p>}
              </div>
              <button aria-label="Tutup notifikasi" onClick={() => setItems((x) => x.filter((i) => i.id !== t.id))} className="text-muted-foreground hover:text-foreground cursor-pointer"><LuX className="size-4" /></button>
            </div>
          );
        })}
      </div>
    </Ctx.Provider>
  );
}
export const useToast = () => useContext(Ctx);
