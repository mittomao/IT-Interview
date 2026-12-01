"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import type {
  CriterionEvaluation,
  EvaluationReport,
  InterviewConfig,
  InterviewLevel,
  InterviewMode,
  InterviewRole,
  InterviewRound,
  QuestionEvaluation,
  ReadinessLevel,
} from "@/types/interview";
import { EvaluationReportView } from "@/components/report/EvaluationReport";

interface StoredMessage {
  id: string;
  sender: "leader" | "candidate";
  round: number;
  content: string;
  codeSnippet: string | null;
  codeLanguage: string | null;
  hint: string | null;
  turnFeedback: string | null;
  sampleAnswer: string | null;
}

interface StoredInterviewDetail {
  id: string;
  mode: InterviewMode;
  role: InterviewRole;
  level: InterviewLevel;
  status: string;
  startedAt: string;
  messages: StoredMessage[];
  questionResults: Array<{
    round: number;
    questionSummary: string;
    candidateAnswerSummary: string;
    score: number;
    feedback: string;
    sampleAnswer: string;
  }>;
  report: {
    totalScore: number;
    readiness: ReadinessLevel;
    summary: string;
    criteriaScores: CriterionEvaluation[];
    strengths: string[];
    weaknesses: string[];
    recommendations: string[];
  } | null;
}

function InterviewReviewContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [detail, setDetail] = useState<StoredInterviewDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadDetail() {
      try {
        const res = await fetch(`/api/interviews/${params.id}`);
        const data = (await res.json()) as {
          interview?: StoredInterviewDetail;
          error?: string;
        };
        if (!res.ok || !data.interview) {
          throw new Error(data.error ?? "Không tìm thấy buổi phỏng vấn.");
        }
        if (!cancelled) {
          setDetail(data.interview);
        }
      } catch (err) {
        if (!cancelled) {
          setErrorMessage(
            err instanceof Error
              ? err.message
              : "Không thể tải dữ liệu ôn tập."
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    if (params.id) {
      loadDetail();
    }
    return () => {
      cancelled = true;
    };
  }, [params.id]);

  if (isLoading) {
    return (
      <main className="flex flex-1 items-center justify-center bg-zinc-50 px-6 py-16 text-sm text-zinc-500 dark:bg-zinc-950">
        Đang tải nội dung ôn tập...
      </main>
    );
  }

  if (errorMessage || !detail) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-4 bg-zinc-50 px-6 py-16 dark:bg-zinc-950">
        <p className="text-sm text-red-600 dark:text-red-400">
          {errorMessage ?? "Không tìm thấy dữ liệu."}
        </p>
        <Link
          href="/history"
          className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium dark:border-zinc-700"
        >
          Quay lại lịch sử
        </Link>
      </main>
    );
  }

  const config: InterviewConfig = {
    mode: detail.mode,
    role: detail.role,
    level: detail.level,
  };

  const reportData: EvaluationReport | null = detail.report
    ? {
        totalScore: detail.report.totalScore,
        readiness: detail.report.readiness,
        summary: detail.report.summary,
        criteria: detail.report.criteriaScores,
        strengths: detail.report.strengths,
        weaknesses: detail.report.weaknesses,
        recommendations: detail.report.recommendations,
        questionResults: detail.questionResults.map(
          (q): QuestionEvaluation => ({
            round: q.round as InterviewRound,
            questionSummary: q.questionSummary,
            candidateAnswerSummary: q.candidateAnswerSummary,
            score: q.score,
            feedback: q.feedback,
            sampleAnswer: q.sampleAnswer,
          })
        ),
      }
    : null;

  return (
    <main className="flex flex-1 flex-col bg-zinc-50 px-4 py-8 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50 sm:px-6">
      <div className="mx-auto mb-6 flex w-full max-w-4xl flex-wrap items-center justify-between gap-3">
        <Link
          href="/history"
          className="text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          ← Quay lại Lịch sử
        </Link>
        <button
          type="button"
          onClick={() => router.push(`/interview?retryFrom=${detail.id}`)}
          className="inline-flex h-9 items-center justify-center rounded-lg bg-zinc-900 px-4 text-xs font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900"
        >
          Luyện lại cải thiện điểm yếu
        </button>
      </div>

      <div className="mx-auto flex w-full max-w-4xl flex-col gap-8">
        {reportData && (
          <EvaluationReportView
            config={config}
            report={reportData}
            onRestart={() => router.push(`/interview?retryFrom=${detail.id}`)}
          />
        )}

        {/* Toàn bộ transcript hội thoại */}
        <section className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="text-lg font-semibold">
            Transcript chi tiết buổi phỏng vấn
          </h2>
          <div className="mt-4 flex flex-col gap-3">
            {detail.messages.map((msg) => {
              const isLeader = msg.sender === "leader";
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isLeader ? "items-start" : "items-end"}`}
                >
                  <span className="mb-1 text-xs font-medium text-zinc-500">
                    {isLeader ? `Tech Leader · Vòng ${msg.round}` : "Bạn"}
                  </span>
                  <div
                    className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-6 ${
                      isLeader
                        ? "bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100"
                        : "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                    }`}
                  >
                    {msg.content}
                    {msg.codeSnippet && (
                      <pre className="mt-3 overflow-x-auto rounded-lg bg-zinc-950 p-3 font-mono text-xs text-zinc-100">
                        <code>{msg.codeSnippet}</code>
                      </pre>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}

export default function InterviewReviewPage() {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 items-center justify-center bg-zinc-50 px-6 py-16 text-sm text-zinc-500 dark:bg-zinc-950">
          Đang tải nội dung ôn tập...
        </main>
      }
    >
      <InterviewReviewContent />
    </Suspense>
  );
}
