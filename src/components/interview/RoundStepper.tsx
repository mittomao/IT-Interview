import { CheckCircle2, Circle, CircleDot } from "lucide-react";
import {
  INTERVIEW_ROUNDS,
  type DifficultyLevel,
  type InterviewRound,
} from "@/types/interview";
import { Badge } from "@/components/ui/badge";

const DIFFICULTY_STYLES: Record<
  DifficultyLevel,
  { label: string; variant: "success" | "warning" | "danger" }
> = {
  easy: { label: "Dễ", variant: "success" },
  medium: { label: "Trung bình", variant: "warning" },
  hard: { label: "Khó", variant: "danger" },
};

interface RoundStepperProps {
  currentRound: InterviewRound;
  difficulty: DifficultyLevel;
}

export function RoundStepper({ currentRound, difficulty }: RoundStepperProps) {
  const diffInfo = DIFFICULTY_STYLES[difficulty];

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200/80 bg-zinc-50/70 px-4 py-2 dark:border-zinc-800/80 dark:bg-zinc-900/60">
      <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
        {INTERVIEW_ROUNDS.map((item) => {
          const isActive = item.round === currentRound;
          const isPassed = item.round < currentRound;

          return (
            <div
              key={item.round}
              title={item.description}
              className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-all ${
                isActive
                  ? "border-indigo-600 bg-indigo-600 text-white shadow-xs dark:border-indigo-500 dark:bg-indigo-500"
                  : isPassed
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
                    : "border-zinc-200 bg-white text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-500"
              }`}
            >
              {isPassed ? (
                <CheckCircle2 className="h-3 w-3 shrink-0" />
              ) : isActive ? (
                <CircleDot className="h-3 w-3 shrink-0" />
              ) : (
                <Circle className="h-3 w-3 shrink-0 opacity-50" />
              )}
              <span>
                {item.round}. {item.title}
              </span>
            </div>
          );
        })}
      </div>

      <Badge variant={diffInfo.variant} className="shrink-0 text-[11px]">
        Độ khó: {diffInfo.label}
      </Badge>
    </div>
  );
}
