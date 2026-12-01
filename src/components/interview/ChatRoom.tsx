"use client";

import { useEffect, useRef, useState } from "react";
import type {
  AnswerAssessment,
  ChatMessage,
  DifficultyLevel,
  InterviewConfig,
  InterviewRound,
} from "@/types/interview";
import { RoundStepper } from "./RoundStepper";

const ASSESSMENT_STYLES: Record<
  AnswerAssessment,
  { container: string; badge: string; label: string }
> = {
  correct: {
    container:
      "border-emerald-200 bg-emerald-50 text-emerald-950 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-100",
    badge:
      "bg-emerald-200/80 text-emerald-900 dark:bg-emerald-900/80 dark:text-emerald-200",
    label: "Chính xác",
  },
  partial: {
    container:
      "border-amber-200 bg-amber-50 text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-100",
    badge:
      "bg-amber-200/80 text-amber-900 dark:bg-amber-900/80 dark:text-amber-200",
    label: "Cần bổ sung",
  },
  incorrect: {
    container:
      "border-red-200 bg-red-50 text-red-950 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-100",
    badge:
      "bg-red-200/80 text-red-900 dark:bg-red-900/80 dark:text-red-200",
    label: "Chưa đúng",
  },
};

interface ChatRoomProps {
  config: InterviewConfig;
  currentRound: InterviewRound;
  difficulty: DifficultyLevel;
  messages: ChatMessage[];
  isCompleted: boolean;
  isSending: boolean;
  isEvaluating: boolean;
  errorMessage: string | null;
  onSendAnswer: (answer: string) => void;
  onFinishInterview: () => void;
}

export function ChatRoom({
  config,
  currentRound,
  difficulty,
  messages,
  isCompleted,
  isSending,
  isEvaluating,
  errorMessage,
  onSendAnswer,
  onFinishInterview,
}: ChatRoomProps) {
  const [input, setInput] = useState("");
  const [visibleHints, setVisibleHints] = useState<Record<string, boolean>>({});
  const [visibleSamples, setVisibleSamples] = useState<Record<string, boolean>>(
    {}
  );
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const candidateAnswerCount = messages.filter(
    (m) => m.sender === "candidate"
  ).length;
  const isPractice = config.mode === "practice";
  const isBusy = isSending || isEvaluating;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, isSending]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isBusy || isCompleted) return;
    setInput("");
    onSendAnswer(trimmed);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      const trimmed = input.trim();
      if (!trimmed || isBusy || isCompleted) return;
      setInput("");
      onSendAnswer(trimmed);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-4">
      {/* Header thông tin phiên */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-semibold text-zinc-900 dark:text-zinc-50">
            {config.role} · {config.level}
          </span>
          <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
            {isPractice ? "Chế độ Luyện tập" : "Mock Interview"}
          </span>
        </div>

        <button
          type="button"
          onClick={onFinishInterview}
          disabled={candidateAnswerCount === 0 || isBusy}
          className="inline-flex h-9 items-center justify-center rounded-lg border border-zinc-300 bg-white px-3.5 text-xs font-medium text-zinc-800 transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          {isEvaluating
            ? "Đang chấm điểm..."
            : isCompleted
              ? "Xem báo cáo chấm điểm"
              : "Kết thúc & Chấm điểm"}
        </button>
      </div>

      <RoundStepper currentRound={currentRound} difficulty={difficulty} />

      {/* Khung hội thoại */}
      <div className="flex h-[52vh] min-h-[360px] flex-col gap-4 overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900 sm:p-6">
        {messages.map((msg) => {
          const isLeader = msg.sender === "leader";
          const showHint = Boolean(visibleHints[msg.id]);
          const showSample = Boolean(visibleSamples[msg.id]);

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isLeader ? "items-start" : "items-end"}`}
            >
              <span className="mb-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                {isLeader ? `Tech Leader · Vòng ${msg.round}` : "Bạn"}
              </span>

              {/* Phản hồi ngắn & đáp án mẫu cho câu trả lời trước (chế độ Luyện tập) */}
              {isLeader && isPractice && msg.turnFeedback && (
                <div
                  className={`mb-2 w-full max-w-[88%] rounded-xl border p-3 text-xs leading-5 ${
                    msg.answerAssessment
                      ? ASSESSMENT_STYLES[msg.answerAssessment].container
                      : "border-sky-200 bg-sky-50 text-sky-900 dark:border-sky-900/60 dark:bg-sky-950/40 dark:text-sky-200"
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">
                      Nhận xét câu trả lời vừa rồi:
                    </span>
                    {msg.answerAssessment && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${ASSESSMENT_STYLES[msg.answerAssessment].badge}`}
                      >
                        {ASSESSMENT_STYLES[msg.answerAssessment].label}
                      </span>
                    )}
                  </div>
                  <p className="mt-1">{msg.turnFeedback}</p>

                  {msg.sampleAnswer && (
                    <div className="mt-2">
                      <button
                        type="button"
                        onClick={() =>
                          setVisibleSamples((prev) => ({
                            ...prev,
                            [msg.id]: !prev[msg.id],
                          }))
                        }
                        className="font-medium underline underline-offset-2"
                      >
                        {showSample ? "Ẩn đáp án mẫu" : "Xem đáp án mẫu"}
                      </button>
                      {showSample && (
                        <p className="mt-1.5 rounded-lg bg-white/80 p-2 text-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-200">
                          {msg.sampleAnswer}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              <div
                className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-6 ${
                  isLeader
                    ? "bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100"
                    : "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                }`}
              >
                {msg.content}
              </div>

              {/* Gợi ý cho câu hỏi hiện tại (chế độ Luyện tập) */}
              {isLeader && isPractice && msg.hint && (
                <div className="mt-1.5 max-w-[88%]">
                  <button
                    type="button"
                    onClick={() =>
                      setVisibleHints((prev) => ({
                        ...prev,
                        [msg.id]: !prev[msg.id],
                      }))
                    }
                    className="text-xs font-medium text-amber-700 hover:underline dark:text-amber-400"
                  >
                    {showHint ? "Ẩn gợi ý" : "Xem gợi ý"}
                  </button>
                  {showHint && (
                    <div className="mt-1 rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-xs leading-5 text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200">
                      {msg.hint}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {isSending && (
          <div className="flex items-start">
            <div className="rounded-2xl bg-zinc-100 px-4 py-3 text-sm text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
              Tech Leader đang suy nghĩ câu hỏi...
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {errorMessage && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
          {errorMessage}
        </div>
      )}

      {/* Ô nhập câu trả lời hoặc nút chuyển sang báo cáo khi hoàn thành */}
      {isCompleted ? (
        <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/30 sm:flex-row">
          <p className="text-sm font-medium text-emerald-900 dark:text-emerald-200">
            Bạn đã hoàn thành 5 vòng phỏng vấn! Hãy xem báo cáo đánh giá chi
            tiết từ AI Người chấm.
          </p>
          <button
            type="button"
            onClick={onFinishInterview}
            disabled={isEvaluating}
            className="inline-flex h-10 shrink-0 items-center justify-center rounded-lg bg-emerald-700 px-5 text-sm font-medium text-white transition-colors hover:bg-emerald-800 disabled:opacity-60"
          >
            {isEvaluating ? "Đang chấm điểm..." : "Xem báo cáo ngay"}
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-2 rounded-2xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900 sm:flex-row sm:items-end"
        >
          <textarea
            rows={3}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isBusy}
            placeholder="Nhập câu trả lời của bạn... (Enter để gửi, Shift + Enter để xuống dòng)"
            className="w-full resize-none rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-zinc-400 disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          />
          <button
            type="submit"
            disabled={!input.trim() || isBusy}
            className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl bg-zinc-900 px-5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
          >
            Gửi trả lời
          </button>
        </form>
      )}
    </div>
  );
}
