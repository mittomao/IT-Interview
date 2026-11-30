"use client";

import { useState } from "react";
import type {
  InterviewConfig,
  InterviewLevel,
  InterviewMode,
  InterviewRole,
} from "@/types/interview";

const ROLES: InterviewRole[] = [
  "Frontend",
  "Backend",
  "Fullstack",
  "Mobile",
  "QA / Tester",
  "DevOps",
];

const LEVELS: InterviewLevel[] = [
  "Intern / Fresher",
  "Junior",
  "Middle",
  "Senior",
];

interface SetupFormProps {
  initialConfig: InterviewConfig;
  isSubmitting: boolean;
  onStart: (config: InterviewConfig) => void;
}

export function SetupForm({
  initialConfig,
  isSubmitting,
  onStart,
}: SetupFormProps) {
  const [mode, setMode] = useState<InterviewMode>(initialConfig.mode);
  const [role, setRole] = useState<InterviewRole>(initialConfig.role);
  const [level, setLevel] = useState<InterviewLevel>(initialConfig.level);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onStart({ mode, role, level });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto w-full max-w-2xl rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-8"
    >
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Thiết lập buổi phỏng vấn
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Chọn chế độ, vị trí và cấp độ phù hợp với mục tiêu luyện tập của bạn.
        </p>
      </div>

      {/* Chọn chế độ */}
      <div className="mb-6">
        <label className="mb-2 block text-sm font-medium text-zinc-900 dark:text-zinc-100">
          Chế độ phỏng vấn
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setMode("practice")}
            className={`rounded-xl border p-4 text-left transition-colors ${
              mode === "practice"
                ? "border-zinc-900 bg-zinc-50 dark:border-zinc-100 dark:bg-zinc-800"
                : "border-zinc-200 hover:border-zinc-300 dark:border-zinc-800 dark:hover:border-zinc-700"
            }`}
          >
            <div className="font-semibold text-zinc-900 dark:text-zinc-50">
              Luyện tập
            </div>
            <p className="mt-1 text-xs leading-5 text-zinc-600 dark:text-zinc-400">
              Có gợi ý khi bí, đáp án mẫu và phản hồi ngắn ngay sau từng câu trả
              lời.
            </p>
          </button>

          <button
            type="button"
            onClick={() => setMode("mock")}
            className={`rounded-xl border p-4 text-left transition-colors ${
              mode === "mock"
                ? "border-zinc-900 bg-zinc-50 dark:border-zinc-100 dark:bg-zinc-800"
                : "border-zinc-200 hover:border-zinc-300 dark:border-zinc-800 dark:hover:border-zinc-700"
            }`}
          >
            <div className="font-semibold text-zinc-900 dark:text-zinc-50">
              Mock Interview
            </div>
            <p className="mt-1 text-xs leading-5 text-zinc-600 dark:text-zinc-400">
              Mô phỏng như phỏng vấn thật: không gợi ý, đánh giá chi tiết ở cuối
              buổi.
            </p>
          </button>
        </div>
      </div>

      {/* Chọn vị trí */}
      <div className="mb-6">
        <label className="mb-2 block text-sm font-medium text-zinc-900 dark:text-zinc-100">
          Vị trí chuyên môn
        </label>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {ROLES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setRole(item)}
              className={`rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors ${
                role === item
                  ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
                  : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* Chọn cấp độ */}
      <div className="mb-8">
        <label className="mb-2 block text-sm font-medium text-zinc-900 dark:text-zinc-100">
          Cấp độ (Level)
        </label>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {LEVELS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setLevel(item)}
              className={`rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors ${
                level === item
                  ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
                  : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-zinc-900 px-6 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
      >
        {isSubmitting ? "Đang khởi tạo phòng phỏng vấn..." : "Bắt đầu phỏng vấn"}
      </button>
    </form>
  );
}
