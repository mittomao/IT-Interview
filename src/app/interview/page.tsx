"use client";

import Link from "next/link";
import { useState } from "react";
import type {
  ChatMessage,
  DifficultyLevel,
  EvaluationReport,
  InterviewConfig,
  InterviewRound,
  LeaderTurnResponse,
} from "@/types/interview";
import { SetupForm } from "@/components/interview/SetupForm";
import { ChatRoom } from "@/components/interview/ChatRoom";
import { EvaluationReportView } from "@/components/report/EvaluationReport";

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
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = (await response.json()) as T & { error?: string };

  if (!response.ok || typeof data.error === "string") {
    throw new Error(data.error ?? fallbackError);
  }

  return data;
}

export default function InterviewPage() {
  const [step, setStep] = useState<PageStep>("setup");
  const [config, setConfig] = useState<InterviewConfig>(DEFAULT_CONFIG);
  const [currentRound, setCurrentRound] = useState<InterviewRound>(1);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>("medium");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [report, setReport] = useState<EvaluationReport | null>(null);

  async function requestLeaderTurn(
    targetConfig: InterviewConfig,
    round: InterviewRound,
    diff: DifficultyLevel,
    history: ChatMessage[]
  ) {
    setIsSending(true);
    setErrorMessage(null);

    try {
      const data = await postJson<LeaderTurnResponse>(
        "/api/interview/chat",
        {
          config: targetConfig,
          currentRound: round,
          currentDifficulty: diff,
          messages: history.map((m) => ({
            sender: m.sender,
            round: m.round,
            content: m.content,
          })),
        },
        "Không thể nhận câu hỏi từ Tech Leader."
      );

      const leaderMsg: ChatMessage = {
        id: crypto.randomUUID(),
        sender: "leader",
        round: data.currentRound,
        content: data.message,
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
    setConfig(newConfig);
    setCurrentRound(1);
    setDifficulty("medium");
    setMessages([]);
    setIsCompleted(false);
    setReport(null);

    const ok = await requestLeaderTurn(newConfig, 1, "medium", []);
    if (ok) {
      setStep("interview");
    }
  }

  async function handleSendAnswer(answer: string) {
    const candidateMsg: ChatMessage = {
      id: crypto.randomUUID(),
      sender: "candidate",
      round: currentRound,
      content: answer,
    };

    const nextHistory = [...messages, candidateMsg];
    setMessages(nextHistory);

    await requestLeaderTurn(config, currentRound, difficulty, nextHistory);
  }

  async function handleFinishInterview() {
    setIsEvaluating(true);
    setErrorMessage(null);

    try {
      const data = await postJson<EvaluationReport>(
        "/api/interview/evaluate",
        {
          config,
          messages: messages.map((m) => ({
            sender: m.sender,
            round: m.round,
            content: m.content,
          })),
          endedEarly: !isCompleted,
        },
        "Không thể chấm điểm buổi phỏng vấn."
      );

      setReport(data);
      setStep("report");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Đã xảy ra lỗi khi chấm điểm buổi phỏng vấn."
      );
    } finally {
      setIsEvaluating(false);
    }
  }

  function handleRestart() {
    setStep("setup");
    setMessages([]);
    setReport(null);
    setErrorMessage(null);
    setIsCompleted(false);
  }

  return (
    <main className="flex flex-1 flex-col bg-zinc-50 px-4 py-8 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50 sm:px-6">
      <div className="mx-auto mb-6 flex w-full max-w-4xl items-center justify-between">
        <Link
          href="/"
          className="text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          ← Trang chủ
        </Link>
        <span className="text-xs text-zinc-500 dark:text-zinc-400">
          Luyện Phỏng Vấn IT
        </span>
      </div>

      {step === "setup" && (
        <div className="flex flex-col gap-4">
          <SetupForm
            initialConfig={config}
            isSubmitting={isSending}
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
          config={config}
          currentRound={currentRound}
          difficulty={difficulty}
          messages={messages}
          isCompleted={isCompleted}
          isSending={isSending}
          isEvaluating={isEvaluating}
          errorMessage={errorMessage}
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
