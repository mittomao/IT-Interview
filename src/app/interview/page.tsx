"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import type {
  AnswerAssessment,
  ChatMessage,
  CodeLanguage,
  DifficultyLevel,
  EvaluationReport,
  InterviewConfig,
  InterviewLevel,
  InterviewMode,
  InterviewRound,
  InterviewRole,
  LeaderTurnResponse,
} from "@/types/interview";
import { SetupForm } from "@/components/interview/SetupForm";
import {
  ChatRoom,
  type CandidateAnswerPayload,
} from "@/components/interview/ChatRoom";
import { EvaluationReportView } from "@/components/report/EvaluationReport";
import { ApiKeyModal } from "@/components/interview/ApiKeyModal";
import { buildAiHeaders, getStoredGeminiKey } from "@/lib/client/api-key";

type PageStep = "setup" | "interview" | "report";

const DEFAULT_CONFIG: InterviewConfig = {
  mode: "practice",
  role: "Frontend",
  level: "Junior",
};

async function postJson<T>(
  url: string,
  payload: unknown,
  fallbackError: string
): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...buildAiHeaders(),
    },
    body: JSON.stringify(payload),
  });

  const data = (await response.json()) as T & { error?: string };

  if (!response.ok || typeof data.error === "string") {
    throw new Error(data.error ?? fallbackError);
  }

  return data;
}

interface StoredInterviewResponse {
  interview: {
    id: string;
    mode: InterviewMode;
    role: InterviewRole;
    level: InterviewLevel;
    currentRound: number;
    difficulty: DifficultyLevel;
    jobDescription: string | null;
    cvSummary: string | null;
    focusWeaknesses: string[] | null;
    messages: Array<{
      id: string;
      sender: "leader" | "candidate";
      round: number;
      content: string;
      codeSnippet: string | null;
      codeLanguage: CodeLanguage | null;
      answerAssessment: AnswerAssessment | null;
      hint: string | null;
      turnFeedback: string | null;
      sampleAnswer: string | null;
    }>;
    report: {
      weaknesses: string[];
    } | null;
  };
}

function InterviewContent() {
  const searchParams = useSearchParams();
  const retryFromId = searchParams.get("retryFrom");
  const resumeId = searchParams.get("resume");

  const [step, setStep] = useState<PageStep>("setup");
  const [interviewId, setInterviewId] = useState<string | null>(null);
  const [config, setConfig] = useState<InterviewConfig>(DEFAULT_CONFIG);
  const [focusWeaknesses, setFocusWeaknesses] = useState<string[]>([]);
  const [currentRound, setCurrentRound] = useState<InterviewRound>(1);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>("medium");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [failedAction, setFailedAction] = useState<"chat" | "evaluate" | null>(
    null
  );
  const [report, setReport] = useState<EvaluationReport | null>(null);
  const [aiKeyState, setAiKeyState] = useState({
    defaultKeyEnabled: true,
    hasUserKey: false,
  });

  const handleKeyStateChange = useCallback(
    (next: { defaultKeyEnabled: boolean; hasUserKey: boolean }) => {
      setAiKeyState(next);
      if (next.defaultKeyEnabled || next.hasUserKey) {
        setErrorMessage((prev) =>
          prev?.includes("Gemini API Key") ? null : prev
        );
      }
    },
    []
  );

  useEffect(() => {
    const targetId = resumeId || retryFromId;
    if (!targetId) return;

    let cancelled = false;

    async function loadSourceInterview() {
      try {
        const res = await fetch(`/api/interviews/${targetId}`);
        if (!res.ok) return;
        const data = (await res.json()) as StoredInterviewResponse;
        if (cancelled || !data.interview) return;

        const loadedConfig: InterviewConfig = {
          mode: data.interview.mode,
          role: data.interview.role,
          level: data.interview.level,
          jobDescription: data.interview.jobDescription ?? undefined,
          cvSummary: data.interview.cvSummary ?? undefined,
        };
        setConfig(loadedConfig);

        if (resumeId) {
          setInterviewId(data.interview.id);
          setCurrentRound(data.interview.currentRound as InterviewRound);
          setDifficulty(data.interview.difficulty);
          setFocusWeaknesses(data.interview.focusWeaknesses ?? []);
          setMessages(
            data.interview.messages.map((m) => ({
              id: m.id,
              sender: m.sender,
              round: m.round as InterviewRound,
              content: m.content,
              codeSnippet: m.codeSnippet,
              codeLanguage: m.codeLanguage,
              answerAssessment: m.answerAssessment,
              hint: m.hint,
              turnFeedback: m.turnFeedback,
              sampleAnswer: m.sampleAnswer,
            }))
          );
          setStep("interview");
        } else if (retryFromId) {
          setFocusWeaknesses(data.interview.report?.weaknesses ?? []);
        }
      } catch {
        // Bỏ qua lỗi nạp trước để người dùng vẫn thiết lập thủ công được
      }
    }

    loadSourceInterview();
    return () => {
      cancelled = true;
    };
  }, [resumeId, retryFromId]);

  async function requestLeaderTurn(
    activeInterviewId: string,
    targetConfig: InterviewConfig,
    round: InterviewRound,
    diff: DifficultyLevel,
    history: ChatMessage[],
    weaknesses: string[]
  ) {
    setIsSending(true);
    setErrorMessage(null);
    setFailedAction(null);

    try {
      const data = await postJson<LeaderTurnResponse>(
        "/api/interview/chat",
        {
          interviewId: activeInterviewId,
          config: targetConfig,
          currentRound: round,
          currentDifficulty: diff,
          focusWeaknesses: weaknesses,
          messages: history.map((m) => ({
            sender: m.sender,
            round: m.round,
            content: m.content,
            codeSnippet: m.codeSnippet ?? null,
            codeLanguage: m.codeLanguage ?? null,
          })),
        },
        "Không thể nhận câu hỏi từ Tech Leader."
      );

      const leaderMsg: ChatMessage = {
        id: crypto.randomUUID(),
        sender: "leader",
        round: data.currentRound,
        content: data.message,
        answerAssessment: data.answerAssessment,
        hint: data.hint,
        turnFeedback: data.turnFeedback,
        sampleAnswer: data.sampleAnswer,
        difficulty: data.difficulty,
      };

      setMessages((prev) => [...prev, leaderMsg]);
      setCurrentRound(data.currentRound);
      setDifficulty(data.difficulty);
      setIsCompleted(data.isCompleted);
      return true;
    } catch (error) {
      setFailedAction("chat");
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Đã xảy ra lỗi khi gọi AI Tech Leader."
      );
      return false;
    } finally {
      setIsSending(false);
    }
  }

  async function handleStart(newConfig: InterviewConfig) {
    if (!aiKeyState.defaultKeyEnabled && !getStoredGeminiKey()) {
      setErrorMessage(
        "Thiếu Gemini API Key: Hệ thống hiện tắt key mặc định. Vui lòng bấm nút \"🔑 Cần nhập API Key\" ở góc trên để nhập API Key cá nhân trước khi bắt đầu."
      );
      return;
    }

    setConfig(newConfig);
    setCurrentRound(1);
    setDifficulty("medium");
    setMessages([]);
    setIsCompleted(false);
    setReport(null);
    setIsSending(true);
    setErrorMessage(null);
    setFailedAction(null);

    try {
      const created = await postJson<{ interview: { id: string } }>(
        "/api/interviews",
        {
          config: newConfig,
          focusWeaknesses,
        },
        "Không thể khởi tạo phiên phỏng vấn."
      );

      const newId = created.interview.id;
      setInterviewId(newId);

      const ok = await requestLeaderTurn(
        newId,
        newConfig,
        1,
        "medium",
        [],
        focusWeaknesses
      );
      if (ok) {
        setStep("interview");
      }
    } catch (error) {
      setIsSending(false);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Không thể khởi tạo buổi phỏng vấn."
      );
    }
  }

  async function handleSendAnswer(payload: CandidateAnswerPayload) {
    if (!interviewId) return;

    const candidateMsg: ChatMessage = {
      id: crypto.randomUUID(),
      sender: "candidate",
      round: currentRound,
      content: payload.content,
      codeSnippet: payload.codeSnippet ?? null,
      codeLanguage: payload.codeLanguage ?? null,
    };

    const nextHistory = [...messages, candidateMsg];
    setMessages(nextHistory);

    await requestLeaderTurn(
      interviewId,
      config,
      currentRound,
      difficulty,
      nextHistory,
      focusWeaknesses
    );
  }

  async function handleFinishInterview() {
    setIsEvaluating(true);
    setErrorMessage(null);
    setFailedAction(null);

    try {
      const data = await postJson<EvaluationReport>(
        "/api/interview/evaluate",
        {
          interviewId: interviewId ?? undefined,
          config,
          messages: messages.map((m) => ({
            sender: m.sender,
            round: m.round,
            content: m.content,
            codeSnippet: m.codeSnippet ?? null,
            codeLanguage: m.codeLanguage ?? null,
          })),
          endedEarly: !isCompleted,
        },
        "Không thể chấm điểm buổi phỏng vấn."
      );

      setReport(data);
      setStep("report");
    } catch (error) {
      setFailedAction("evaluate");
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Đã xảy ra lỗi khi chấm điểm buổi phỏng vấn."
      );
    } finally {
      setIsEvaluating(false);
    }
  }

  async function handleRetryLastTurn() {
    if (failedAction === "evaluate") {
      await handleFinishInterview();
      return;
    }
    if (failedAction === "chat" && interviewId) {
      await requestLeaderTurn(
        interviewId,
        config,
        currentRound,
        difficulty,
        messages,
        focusWeaknesses
      );
    }
  }

  function handleRestart() {
    if (report?.weaknesses && report.weaknesses.length > 0) {
      setFocusWeaknesses(report.weaknesses);
    }
    setStep("setup");
    setInterviewId(null);
    setMessages([]);
    setReport(null);
    setErrorMessage(null);
    setIsCompleted(false);
  }

  return (
    <main className="flex flex-1 flex-col bg-zinc-50 px-4 py-8 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50 sm:px-6">
      <div className="mx-auto mb-6 flex w-full max-w-4xl flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          ← Trang chủ
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <ApiKeyModal onKeyStateChange={handleKeyStateChange} />
          <Link
            href="/history"
            className="text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            Lịch sử & Tiến bộ
          </Link>
        </div>
      </div>

      {step === "setup" && (
        <div className="flex flex-col gap-4">
          {!aiKeyState.defaultKeyEnabled && !aiKeyState.hasUserKey && (
            <div className="mx-auto w-full max-w-2xl rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
              <strong>Lưu ý:</strong> Hệ thống hiện không bật Gemini API Key mặc
              định. Vui lòng bấm nút <strong>🔑 Cần nhập API Key</strong> ở góc
              trên bên phải để nhập key cá nhân trước khi bắt đầu phỏng vấn.
            </div>
          )}

          {focusWeaknesses.length > 0 && (
            <div className="mx-auto w-full max-w-2xl rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
              <div className="font-semibold">
                Chế độ luyện lại theo điểm yếu (AI sẽ tập trung kiểm tra các
                mục sau):
              </div>
              <ul className="mt-1.5 list-disc space-y-1 pl-4">
                {focusWeaknesses.map((w, idx) => (
                  <li key={idx}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          <SetupForm
            key={`${config.mode}-${config.role}-${config.level}`}
            initialConfig={config}
            isSubmitting={isSending}
            isMissingApiKey={!aiKeyState.defaultKeyEnabled && !aiKeyState.hasUserKey}
            onStart={handleStart}
          />
          {errorMessage && (
            <div className="mx-auto w-full max-w-2xl rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
              {errorMessage}
            </div>
          )}
        </div>
      )}

      {step === "interview" && (
        <ChatRoom
          key={interviewId ?? "new"}
          interviewId={interviewId}
          config={config}
          currentRound={currentRound}
          difficulty={difficulty}
          messages={messages}
          isCompleted={isCompleted}
          isSending={isSending}
          isEvaluating={isEvaluating}
          isMissingApiKey={!aiKeyState.defaultKeyEnabled && !aiKeyState.hasUserKey}
          errorMessage={errorMessage}
          canRetryLastTurn={failedAction !== null}
          onRetryLastTurn={handleRetryLastTurn}
          onSendAnswer={handleSendAnswer}
          onFinishInterview={handleFinishInterview}
        />
      )}

      {step === "report" && report && (
        <EvaluationReportView
          config={config}
          report={report}
          onRestart={handleRestart}
        />
      )}
    </main>
  );
}

export default function InterviewPage() {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 items-center justify-center bg-zinc-50 px-6 py-16 text-sm text-zinc-500 dark:bg-zinc-950">
          Đang tải phòng phỏng vấn...
        </main>
      }
    >
      <InterviewContent />
    </Suspense>
  );
}
