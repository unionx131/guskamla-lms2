import { LuCheck, LuX } from "react-icons/lu";
import type { Question } from "@/data/types";
import { cn } from "@/lib/utils";
import { Badge } from "./ui/primitives";

const LETTERS = "ABCDEFGH";

/** One question. In review mode shows correctness and the explanation. */
export function QuizQuestion({ q, index, total, value, onChange, review = false }: {
  q: Question; index: number; total: number; value: number | null; onChange?(v: number): void; review?: boolean;
}) {
  return (
    <fieldset className="animate-fade-up" key={q.id}>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Badge tone="ocean">Soal {index + 1} dari {total}</Badge>
        <Badge>{q.type === "tf" ? "Benar / Salah" : "Pilihan Ganda"}</Badge>
      </div>
      <legend className="sr-only">Soal {index + 1}</legend>
      <p className="font-heading text-lg leading-snug font-semibold text-balance sm:text-xl">{q.text}</p>
      <div className={cn("mt-5 grid gap-2.5", q.type === "tf" && "sm:grid-cols-2")} role="radiogroup">
        {q.options.map((opt, i) => {
          const chosen = value === i;
          const correct = q.answer === i;
          const state = review ? (correct ? "correct" : chosen ? "wrong" : "idle") : chosen ? "chosen" : "idle";
          return (
            <button key={i} role="radio" aria-checked={chosen} disabled={review} onClick={() => onChange?.(i)}
              className={cn("flex w-full items-center gap-3 rounded-2xl border-2 p-3.5 text-left text-[15px] transition cursor-pointer disabled:cursor-default",
                state === "chosen" && "border-ocean bg-ocean/5 dark:border-teal dark:bg-teal/10",
                state === "correct" && "border-teal bg-teal/10",
                state === "wrong" && "border-red-500 bg-red-500/10",
                state === "idle" && "border-border hover:border-ocean/40 hover:bg-muted")}>
              <span className={cn("grid size-8 shrink-0 place-items-center rounded-xl text-sm font-bold",
                state === "chosen" ? "bg-ocean text-white dark:bg-teal" : state === "correct" ? "bg-teal text-white" : state === "wrong" ? "bg-red-500 text-white" : "bg-muted text-muted-foreground")}>
                {state === "correct" ? <LuCheck className="size-4" /> : state === "wrong" ? <LuX className="size-4" /> : q.type === "tf" ? (i === 0 ? "B" : "S") : LETTERS[i]}
              </span>
              <span className="flex-1">{opt}</span>
              {review && chosen && <span className="text-xs font-semibold text-muted-foreground">Jawaban Anda</span>}
            </button>
          );
        })}
      </div>
      {review && (
        <div className={cn("mt-4 rounded-2xl p-4 text-sm", value === q.answer ? "bg-teal/10" : "bg-red-500/8 dark:bg-red-500/12")}>
          <p className="font-semibold">{value === null ? "Tidak dijawab." : value === q.answer ? "Jawaban benar." : "Jawaban kurang tepat."}</p>
          <p className="mt-1 text-muted-foreground">{q.explanation}</p>
        </div>
      )}
    </fieldset>
  );
}
