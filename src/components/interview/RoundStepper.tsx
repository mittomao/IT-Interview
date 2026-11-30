import {
  INTERVIEW_ROUNDS,
  type DifficultyLevel,
  type InterviewRound,
} from "@/types/interview";

const DIFFICULTY_LABELS: Record<DifficultyLevel, string> = {
  easy: "Dễ",
  medium: "Trung bình",
  hard: "Khó",
};

interface RoundStepperProps {
  currentRound: InterviewRound;
  difficulty: DifficultyLevel;
}

export function RoundStepper({ currentRound, difficulty }: RoundStepperProps) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          Tiến trình 5 vòng phỏng vấn
        </span>
        <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
          Độ khó hiện tại: {DIFFICULTY_LABELS[difficulty]}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {INTERVIEW_ROUNDS.map((item) => {
          const isActive = item.round === currentRound;
          const isPassed = item.round < currentRound;

          return (
            <div
              key={item.round}
              className={`rounded-lg border px-3 py-2 text-xs transition-colors ${
                isActive
                  ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
                  : isPassed
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
                    : "border-zinc-200 bg-zinc-50 text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-500"
              }`}
            >
              <div className="font-semibold">
                {item.round}. {item.title}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
