"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { CriterionEvaluation, ReadinessLevel } from "@/types/interview";
import {
  ProgressCharts,
  type CriteriaAveragePoint,
  type ScoreTrendPoint,
} from "@/components/report/ProgressCharts";

interface HistoryReportSummary {
  totalScore: number;
  readiness: ReadinessLevel;
  criteriaScores: CriterionEvaluation[];
}

interface HistoryInterviewItem {
  id: string;
  mode: string;
  role: string;
  level: string;
  currentRound: number;
  status: string;
  startedAt: string;
  report: HistoryReportSummary | null;
  _count: { messages: number };
}

const READINESS_BADGE: Record<ReadinessLevel, string> = {
  Pass: "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300",
  Borderline:
    "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300",
  Fail: "border-red-300 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300",
};

export default function HistoryPage() {
  const [interviews, setInterviews] = useState<HistoryInterviewItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadHistory() {
      try {
        const res = await fetch("/api/interviews");
        const data = (await res.json()) as {
          interviews?: HistoryInterviewItem[];
          error?: string;
        };
        if (!res.ok || data.error) {
          throw new Error(data.error ?? "Không thể tải lịch sử phỏng vấn.");
        }
        if (!cancelled) {
          setInterviews(data.interviews ?? []);
        }
      } catch (err) {
        if (!cancelled) {
          setErrorMessage(
            err instanceof Error ? err.message : "Đã xảy ra lỗi khi tải dữ liệu."
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadHistory();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleDelete(id: string) {
    try {
      const res = await fetch(`/api/interviews/${id}`, { method: "DELETE" });
      if (!res.ok) {
        throw new Error("Không thể xóa buổi phỏng vấn.");
      }
      setInterviews((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Không thể xóa buổi phỏng vấn."
      );
    }
  }

  const completedWithReport = useMemo(
    () =>
      interviews
        .filter((item) => item.status === "completed" && item.report)
        .slice()
        .reverse(),
    [interviews]
  );

  const stats = useMemo(() => {
    const count = completedWithReport.length;
    if (count === 0) {
      return { count: 0, avgScore: 0, passCount: 0 };
    }
    const sum = completedWithReport.reduce(
      (acc, item) => acc + (item.report?.totalScore ?? 0),
      0
    );
    const passCount = completedWithReport.filter(
      (item) => item.report?.readiness === "Pass"
    ).length;
    return {
      count,
      avgScore: Math.round(sum / count),
      passCount,
    };
  }, [completedWithReport]);

  const trendData: ScoreTrendPoint[] = useMemo(
    () =>
      completedWithReport.map((item, idx) => ({
        label: `Buổi ${idx + 1}`,
        score: item.report?.totalScore ?? 0,
        role: item.role,
      })),
    [completedWithReport]
  );

  const criteriaData: CriteriaAveragePoint[] = useMemo(() => {
    if (completedWithReport.length === 0) return [];
    const buckets = new Map<string, { label: string; sum: number; n: number }>();

    for (const item of completedWithReport) {
      const list = item.report?.criteriaScores ?? [];
      for (const c of list) {
        const shortLabel =
          c.label === "Kiến thức chuyên môn"
            ? "Chuyên môn"
            : c.label === "Giải quyết vấn đề"
              ? "Problem Solving"
              : c.label === "Kinh nghiệm thực tế"
                ? "Thực tế"
                : c.label;
        const prev = buckets.get(c.key) ?? {
          label: shortLabel,
          sum: 0,
          n: 0,
        };
        prev.sum += c.score;
        prev.n += 1;
        buckets.set(c.key, prev);
      }
    }

    return Array.from(buckets.values()).map((b) => ({
      criterion: b.label,
      averageScore: Math.round(b.sum / b.n),
    }));
  }, [completedWithReport]);

  return (
    <main className="flex flex-1 flex-col bg-zinc-50 px-4 py-8 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50 sm:px-6">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link
              href="/"
              className="text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              ← Trang chủ
            </Link>
            <h1 className="mt-2 text-2xl font-bold tracking-tight">
              Lịch sử & Tiến bộ
            </h1>
          </div>

          <Link
            href="/interview"
            className="inline-flex h-10 items-center justify-center rounded-lg bg-zinc-900 px-5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
          >
            + Buổi phỏng vấn mới
          </Link>
        </div>

        {/* Thống kê tổng quan */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Số buổi đã hoàn thành
            </div>
            <div className="mt-1 text-2xl font-bold">{stats.count}</div>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Điểm trung bình
            </div>
            <div className="mt-1 text-2xl font-bold">
              {stats.avgScore}
              <span className="text-sm font-normal text-zinc-500">/100</span>
            </div>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Số buổi đạt mức Pass
            </div>
            <div className="mt-1 text-2xl font-bold">{stats.passCount}</div>
          </div>
        </div>

        {errorMessage && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
            {errorMessage}
          </div>
        )}

        <ProgressCharts trendData={trendData} criteriaData={criteriaData} />

        {/* Danh sách các buổi phỏng vấn */}
        <section className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="text-lg font-semibold">Danh sách buổi phỏng vấn</h2>

          {isLoading ? (
            <p className="mt-4 text-sm text-zinc-500">Đang tải lịch sử...</p>
          ) : interviews.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-zinc-300 p-8 text-center dark:border-zinc-700">
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Bạn chưa có buổi phỏng vấn nào được lưu.
              </p>
              <Link
                href="/interview"
                className="mt-4 inline-flex h-10 items-center justify-center rounded-lg bg-zinc-900 px-5 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900"
              >
                Bắt đầu buổi đầu tiên
              </Link>
            </div>
          ) : (
            <div className="mt-4 flex flex-col gap-3">
              {interviews.map((item) => {
                const isDone = item.status === "completed" && item.report;
                const formattedDate = new Date(item.startedAt).toLocaleString(
                  "vi-VN"
                );

                return (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold">
                          {item.role} · {item.level}
                        </span>
                        <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                          {item.mode === "practice"
                            ? "Luyện tập"
                            : "Mock Interview"}
                        </span>
                        {!isDone && (
                          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                            Đang làm dở (Vòng {item.currentRound}/5)
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                        {formattedDate} · {item._count.messages} lượt tin nhắn
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {isDone && item.report && (
                        <>
                          <span className="mr-1 text-sm font-bold">
                            {item.report.totalScore}/100
                          </span>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${READINESS_BADGE[item.report.readiness]}`}
                          >
                            {item.report.readiness}
                          </span>
                          <Link
                            href={`/history/${item.id}`}
                            className="inline-flex h-9 items-center justify-center rounded-lg border border-zinc-300 px-3 text-xs font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
                          >
                            Ôn tập
                          </Link>
                          <Link
                            href={`/interview?retryFrom=${item.id}`}
                            className="inline-flex h-9 items-center justify-center rounded-lg bg-zinc-900 px-3 text-xs font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900"
                          >
                            Luyện lại điểm yếu
                          </Link>
                        </>
                      )}

                      {!isDone && (
                        <Link
                          href={`/interview?resume=${item.id}`}
                          className="inline-flex h-9 items-center justify-center rounded-lg bg-zinc-900 px-3 text-xs font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900"
                        >
                          Tiếp tục
                        </Link>
                      )}

                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        className="inline-flex h-9 items-center justify-center rounded-lg border border-red-200 px-3 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/40"
                      >
                        Xóa
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
