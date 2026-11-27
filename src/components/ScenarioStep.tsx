import { LuArrowRight, LuCircleCheck, LuCircleAlert } from "react-icons/lu";
import type { ScenarioOption, ScenarioStep as Step } from "@/data/types";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";
import { Badge } from "./ui/primitives";

/** One decision screen: situation + 3–4 options + immediate feedback. */
export function ScenarioStep({ step, index, total, chosen, onChoose, onNext, last }: {
  step: Step; index: number; total: number; chosen: ScenarioOption | null; onChoose(o: ScenarioOption): void; onNext(): void; last: boolean;
}) {
  return (
    <div key={step.id} className="animate-fade-up">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="navy">Langkah {index + 1}/{total}</Badge>
        <Badge tone="teal">{step.phase}</Badge>
      </div>
      <h2 className="mt-3 text-xl font-semibold sm:text-2xl">{step.title}</h2>
      <p className="mt-2 rounded-2xl border-l-4 border-ocean bg-muted/70 p-4 text-[15.5px] leading-relaxed dark:border-teal">{step.situation}</p>
      <p className="mt-5 mb-2 text-sm font-semibold text-muted-foreground">Pilih tindakan Anda:</p>
      <div className="grid gap-2.5">
        {step.options.map((o, i) => {
          const picked = chosen?.id === o.id;
          const reveal = !!chosen;
          return (
            <button key={o.id} disabled={reveal} onClick={() => onChoose(o)}
              className={cn("flex w-full items-start gap-3 rounded-2xl border-2 p-4 text-left text-[15px] transition cursor-pointer disabled:cursor-default",
                !reveal && "border-border hover:-translate-y-0.5 hover:border-ocean/50 hover:shadow-soft dark:hover:border-teal/50",
                reveal && o.correct && "border-teal bg-teal/10",
                reveal && picked && !o.correct && "border-red-500 bg-red-500/10",
                reveal && !picked && !o.correct && "border-border opacity-55")}>
              <span className={cn("grid size-7 shrink-0 place-items-center rounded-lg text-xs font-bold", reveal && o.correct ? "bg-teal text-white" : reveal && picked ? "bg-red-500 text-white" : "bg-muted")}>{"ABCD"[i]}</span>
              <span className="flex-1">{o.text}</span>
            </button>
          );
        })}
      </div>
      {chosen && (
        <div role="status" className={cn("mt-4 flex gap-3 rounded-2xl p-4 animate-pop", chosen.correct ? "bg-teal/12" : "bg-red-500/10")}>
          {chosen.correct ? <LuCircleCheck className="size-6 shrink-0 text-teal" /> : <LuCircleAlert className="size-6 shrink-0 text-red-500" />}
          <div className="flex-1">
            <p className="font-semibold">{chosen.correct ? "Benar" : "Kurang tepat"} <span className="font-normal text-muted-foreground">· +{chosen.points} poin</span></p>
            <p className="mt-0.5 text-sm text-muted-foreground">{chosen.feedback}</p>
          </div>
        </div>
      )}
      {chosen && <div className="mt-5 flex justify-end"><Button variant="gradient" onClick={onNext}>{last ? "Lihat Debrief" : "Langkah Berikutnya"}<LuArrowRight /></Button></div>}
    </div>
  );
}
