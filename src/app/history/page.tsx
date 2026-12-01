"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Check,
  Copy,
  Eye,
  KeyRound,
  Play,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import type { CriterionEvaluation, ReadinessLevel } from "@/types/interview";
import {
  ProgressCharts,
  type CriteriaAveragePoint,
  type ScoreTrendPoint,
} from "@/components/report/ProgressCharts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Navbar } from "@/components/ui/Navbar";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";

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

const READINESS_VARIANT: Record<
  ReadinessLevel,
  "success" | "warning" | "danger"
> = {
  Pass: "success",
  Borderline: "warning",
  Fail: "danger",
};

export default function HistoryPage() {
  const [interviews, setInterviews] = useState<HistoryInterviewItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [recoveryCode, setRecoveryCode] = useState<string | null>(null);
  const [recoverInput, setRecoverInput] = useState("");
  const [recoverStatus, setRecoverStatus] = useState<string | null>(null);
  const [isRecovering, setIsRecovering] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const { showToast } = useToast();

  async function fetchInterviews() {
    const res = await fetch("/api/interviews");
    const data = (await res.json()) as {
      interviews?: HistoryInterviewItem[];
      error?: string;
    };
    if (!res.ok || data.error) {
      throw new Error(data.error ?? "Không thể tải lịch sử phỏng vấn.");
    }
    return data.interviews ?? [];
  }

  useEffect(() => {
    let cancelled = false;

    async function loadHistory() {
      try {
        const [items, sessionRes] = await Promise.all([
          fetchInterviews(),
          fetch("/api/session"),
        ]);
        const sessionData = (await sessionRes.json()) as {
          recoveryCode?: string;
        };
        if (!cancelled) {
          setInterviews(items);
          setRecoveryCode(sessionData.recoveryCode ?? null);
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

  async function handleCopyRecoveryCode() {
    if (!recoveryCode) return;
    try {
      await navigator.clipboard.writeText(recoveryCode);
      setCopiedCode(true);
      showToast("Đã sao chép mã khôi phục phiên.", "success");
      window.setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      showToast("Không thể tự sao chép, vui lòng copy thủ công.", "error");
    }
  }

  async function handleRecoverSession(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = recoverInput.trim();
    if (!trimmed) return;

    setIsRecovering(true);
    setRecoverStatus(null);
    try {
      const res = await fetch("/api/session/recover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recoveryCode: trimmed }),
      });
      const data = (await res.json()) as {
        recoveryCode?: string;
        error?: string;
      };
      if (!res.ok || data.error) {
        throw new Error(data.error ?? "Không thể khôi phục phiên.");
      }

      const items = await fetchInterviews();
      setInterviews(items);
      setRecoveryCode(data.recoveryCode ?? trimmed);
      setRecoverInput("");
      setRecoverStatus(null);
      showToast("Đã khôi phục lịch sử phỏng vấn thành công.", "success");
    } catch (err) {
      setRecoverStatus(
        err instanceof Error ? err.message : "Lỗi khi khôi phục phiên."
      );
    } finally {
      setIsRecovering(false);
    }
  }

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
    <div className="flex min-h-full flex-col bg-zinc-50 dark:bg-zinc-950">
      <Navbar />

      <main className="flex flex-1 flex-col px-4 py-8 text-zinc-900 dark:text-zinc-50 sm:px-6">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                Lịch sử & Tiến bộ
              </h1>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                Theo dõi điểm số qua từng buổi và luyện lại các điểm yếu.
              </p>
            </div>

            <Link
              href="/interview"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 text-sm font-medium text-white shadow-sm transition-all hover:from-indigo-500 hover:to-violet-500"
            >
              <Plus className="h-4 w-4" />
              <span>Buổi phỏng vấn mới</span>
            </Link>
          </div>

        {/* Thống kê tổng quan */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="p-5">
            <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Số buổi đã hoàn thành
            </div>
            <div className="mt-1 font-mono text-2xl font-bold">
              {isLoading ? <Skeleton className="h-8 w-14" /> : stats.count}
            </div>
          </Card>
          <Card className="p-5">
            <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Điểm trung bình
            </div>
            <div className="mt-1 font-mono text-2xl font-bold">
              {isLoading ? (
                <Skeleton className="h-8 w-20" />
              ) : (
                <>
                  {stats.avgScore}
                  <span className="text-sm font-normal text-zinc-500">/100</span>
                </>
              )}
            </div>
          </Card>
          <Card className="p-5">
            <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Số buổi đạt mức Pass
            </div>
            <div className="mt-1 font-mono text-2xl font-bold">
              {isLoading ? <Skeleton className="h-8 w-14" /> : stats.passCount}
            </div>
          </Card>
        </div>

        {errorMessage && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
            {errorMessage}
          </div>
        )}

        {isLoading ? (
          <div className="grid gap-4 lg:grid-cols-2">
            <Skeleton className="h-72 w-full rounded-2xl" />
            <Skeleton className="h-72 w-full rounded-2xl" />
          </div>
        ) : (
          <ProgressCharts trendData={trendData} criteriaData={criteriaData} />
        )}

        {/* Mã khôi phục & đồng bộ thiết bị */}
        <Card className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-1.5 text-sm font-semibold">
                <KeyRound className="h-4 w-4 text-zinc-500" />
                <span>Mã khôi phục & Đồng bộ thiết bị</span>
              </h2>
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                Lưu mã này để lấy lại lịch sử phỏng vấn khi đổi trình duyệt hoặc
                thiết bị.
              </p>
            </div>
            {recoveryCode && (
              <div className="flex items-center gap-2">
                <code className="rounded-lg bg-zinc-100 px-2.5 py-1 font-mono text-xs text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
                  {recoveryCode}
                </code>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleCopyRecoveryCode}
                >
                  {copiedCode ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>{copiedCode ? "Đã chép" : "Sao chép"}</span>
                </Button>
              </div>
            )}
          </div>

          <form
            onSubmit={handleRecoverSession}
            className="mt-3 flex flex-col gap-2 sm:flex-row"
          >
            <input
              type="text"
              value={recoverInput}
              onChange={(e) => setRecoverInput(e.target.value)}
              placeholder="Nhập mã khôi phục từ thiết bị khác..."
              className="h-9 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-xs text-zinc-900 outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
            <Button
              type="submit"
              size="sm"
              isLoading={isRecovering}
              disabled={!recoverInput.trim()}
              className="h-9 shrink-0 px-4"
            >
              {isRecovering ? "Đang khôi phục..." : "Khôi phục phiên"}
            </Button>
          </form>

          {recoverStatus && (
            <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-300">
              {recoverStatus}
            </p>
          )}
        </Card>

        {/* Danh sách các buổi phỏng vấn */}
        <Card className="p-6">
          <h2 className="text-lg font-semibold">Danh sách buổi phỏng vấn</h2>

          {isLoading ? (
            <div className="mt-4 flex flex-col gap-3">
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
            </div>
          ) : interviews.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-zinc-300 p-8 text-center dark:border-zinc-700">
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Bạn chưa có buổi phỏng vấn nào được lưu.
              </p>
              <Link
                href="/interview"
                className="mt-4 inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-zinc-900 px-5 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900"
              >
                <Play className="h-4 w-4" />
                <span>Bắt đầu buổi đầu tiên</span>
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
                    className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-200 p-4 transition-colors hover:bg-zinc-50/70 dark:border-zinc-800 dark:hover:bg-zinc-800/30"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold">
                          {item.role} · {item.level}
                        </span>
                        <Badge>
                          {item.mode === "practice"
                            ? "Luyện tập"
                            : "Mock Interview"}
                        </Badge>
                        {!isDone && (
                          <Badge variant="warning">
                            Đang làm dở (Vòng {item.currentRound}/5)
                          </Badge>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                        {formattedDate} · {item._count.messages} lượt tin nhắn
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {isDone && item.report && (
                        <>
                          <span className="mr-1 font-mono text-sm font-bold">
                            {item.report.totalScore}/100
                          </span>
                          <Badge variant={READINESS_VARIANT[item.report.readiness]}>
                            {item.report.readiness}
                          </Badge>
                          <Link
                            href={`/history/${item.id}`}
                            className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-zinc-200 px-3 text-xs font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>Ôn tập</span>
                          </Link>
                          <Link
                            href={`/interview?retryFrom=${item.id}`}
                            className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg bg-zinc-900 px-3 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900"
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
                            <span>Luyện lại điểm yếu</span>
                          </Link>
                        </>
                      )}

                      {!isDone && (
                        <Link
                          href={`/interview?resume=${item.id}`}
                          className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg bg-zinc-900 px-3 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900"
                        >
                          <Play className="h-3.5 w-3.5" />
                          <span>Tiếp tục</span>
                        </Link>
                      )}

                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDelete(item.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Xóa</span>
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
        </div>
      </main>
    </div>
  );
}
