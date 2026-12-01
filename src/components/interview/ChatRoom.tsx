"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowDown,
  Bot,
  Clock,
  Code2,
  Flag,
  Lightbulb,
  RotateCcw,
  Send,
  User as UserIcon,
} from "lucide-react";
import {
  INTERVIEW_ROUNDS,
  type AnswerAssessment,
  type ChatMessage,
  type CodeLanguage,
  type DifficultyLevel,
  type InterviewConfig,
  type InterviewRound,
} from "@/types/interview";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { RoundStepper } from "./RoundStepper";
import { CodeEditorPanel } from "./CodeEditorPanel";
import { VoiceControls } from "./VoiceControls";

const ASSESSMENT_STYLES: Record<
  AnswerAssessment,
  { container: string; badge: string; label: string }
> = {
  correct: {
    container:
      "border-emerald-200 bg-emerald-50/90 text-emerald-950 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-100",
    badge:
      "bg-emerald-200/80 text-emerald-900 dark:bg-emerald-900/80 dark:text-emerald-200",
    label: "Chính xác",
  },
  partial: {
    container:
      "border-amber-200 bg-amber-50/90 text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-100",
    badge:
      "bg-amber-200/80 text-amber-900 dark:bg-amber-900/80 dark:text-amber-200",
    label: "Cần bổ sung",
  },
  incorrect: {
    container:
      "border-red-200 bg-red-50/90 text-red-950 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-100",
    badge:
      "bg-red-200/80 text-red-900 dark:bg-red-900/80 dark:text-red-200",
    label: "Chưa đúng",
  },
};

export interface CandidateAnswerPayload {
  content: string;
  codeSnippet?: string;
  codeLanguage?: CodeLanguage;
}

interface DraftPayload {
  input: string;
  codeSnippet: string;
  codeLanguage: CodeLanguage;
}

function getDraftKey(interviewId: string | null): string | null {
  return interviewId ? `it_interview_draft_${interviewId}` : null;
}

function readDraft(interviewId: string | null): DraftPayload {
  const fallback: DraftPayload = {
    input: "",
    codeSnippet: "",
    codeLanguage: "typescript",
  };
  if (typeof window === "undefined") return fallback;
  const key = getDraftKey(interviewId);
  if (!key) return fallback;

  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<DraftPayload>;
    return {
      input: typeof parsed.input === "string" ? parsed.input : "",
      codeSnippet:
        typeof parsed.codeSnippet === "string" ? parsed.codeSnippet : "",
      codeLanguage: parsed.codeLanguage ?? "typescript",
    };
  } catch {
    return fallback;
  }
}

interface ChatRoomProps {
  interviewId: string | null;
  config: InterviewConfig;
  currentRound: InterviewRound;
  difficulty: DifficultyLevel;
  messages: ChatMessage[];
  isCompleted: boolean;
  isSending: boolean;
  isEvaluating: boolean;
  isMissingApiKey?: boolean;
  errorMessage: string | null;
  canRetryLastTurn?: boolean;
  onRetryLastTurn?: () => void;
  onSendAnswer: (payload: CandidateAnswerPayload) => void;
  onFinishInterview: () => void;
}

function formatElapsedTime(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function ChatRoom({
  interviewId,
  config,
  currentRound,
  difficulty,
  messages,
  isCompleted,
  isSending,
  isEvaluating,
  isMissingApiKey = false,
  errorMessage,
  canRetryLastTurn = false,
  onRetryLastTurn,
  onSendAnswer,
  onFinishInterview,
}: ChatRoomProps) {
  const [initialDraft] = useState<DraftPayload>(() => readDraft(interviewId));
  const [input, setInput] = useState(initialDraft.input);
  const [showCodeEditor, setShowCodeEditor] = useState(
    initialDraft.codeSnippet.trim().length > 0
  );
  const [codeSnippet, setCodeSnippet] = useState(initialDraft.codeSnippet);
  const [codeLanguage, setCodeLanguage] = useState<CodeLanguage>(
    initialDraft.codeLanguage
  );
  const [visibleHints, setVisibleHints] = useState<Record<string, boolean>>({});
  const [visibleSamples, setVisibleSamples] = useState<Record<string, boolean>>(
    {}
  );
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [showScrollBottom, setShowScrollBottom] = useState(false);
  const [confirmFinishOpen, setConfirmFinishOpen] = useState(false);

  const scrollAreaRef = useRef<HTMLDivElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (isCompleted) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isCompleted]);

  const candidateAnswerCount = messages.filter(
    (m) => m.sender === "candidate"
  ).length;
  const isPractice = config.mode === "practice";
  const isBusy = isSending || isEvaluating;

  const latestLeaderMessage = [...messages]
    .reverse()
    .find((m) => m.sender === "leader")?.content;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, isSending]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 136)}px`;
  }, [input]);

  useEffect(() => {
    const key = getDraftKey(interviewId);
    if (!key || typeof window === "undefined") return;
    try {
      if (!input && !codeSnippet) {
        window.localStorage.removeItem(key);
      } else {
        window.localStorage.setItem(
          key,
          JSON.stringify({ input, codeSnippet, codeLanguage })
        );
      }
    } catch {
      // Bỏ qua nếu localStorage bị đầy hoặc bị chặn
    }
  }, [interviewId, input, codeSnippet, codeLanguage]);

  function handleMessagesScroll() {
    const container = scrollAreaRef.current;
    if (!container) return;
    const distanceFromBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight;
    setShowScrollBottom(distanceFromBottom > 140);
  }

  function scrollToBottom() {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  function submitCurrentAnswer() {
    const trimmedText = input.trim();
    const trimmedCode = codeSnippet.trim();
    if ((!trimmedText && !trimmedCode) || isBusy || isCompleted) return;

    const finalContent =
      trimmedText || `Tôi gửi đoạn code (${codeLanguage}) để giải quyết bài toán.`;

    onSendAnswer({
      content: finalContent,
      codeSnippet: trimmedCode || undefined,
      codeLanguage: trimmedCode ? codeLanguage : undefined,
    });

    setInput("");
    setCodeSnippet("");
    const key = getDraftKey(interviewId);
    if (key && typeof window !== "undefined") {
      try {
        window.localStorage.removeItem(key);
      } catch {
        // Bỏ qua lỗi storage
      }
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submitCurrentAnswer();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submitCurrentAnswer();
    }
  }

  return (
    <div className="mx-auto flex h-full w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-zinc-200/90 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      {/* Messenger Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200/80 px-4 py-3 dark:border-zinc-800/80">
        <div className="flex items-center gap-3">
          <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-xs">
            <Bot className="h-4.5 w-4.5" />
            <span className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-zinc-900" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                Tech Leader · {config.role} ({config.level})
              </span>
              <Badge>{isPractice ? "Luyện tập" : "Mock Interview"}</Badge>
              {(config.jobDescription || config.cvSummary) && (
                <Badge variant="info">JD/CV</Badge>
              )}
            </div>
            <div className="mt-0.5 flex items-center gap-2 text-[11px] text-zinc-500 dark:text-zinc-400">
              <span className="text-emerald-600 dark:text-emerald-400">
                ● Đang phỏng vấn trực tiếp
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1 font-mono">
                <Clock className="h-3 w-3" />
                {formatElapsedTime(elapsedSeconds)}
              </span>
            </div>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          isLoading={isEvaluating}
          onClick={() => {
            if (isCompleted) {
              onFinishInterview();
            } else {
              setConfirmFinishOpen(true);
            }
          }}
          disabled={isMissingApiKey || candidateAnswerCount === 0 || isBusy}
          className="h-8"
        >
          {!isEvaluating && <Flag className="h-3.5 w-3.5" />}
          <span>
            {isEvaluating
              ? "Đang chấm..."
              : isCompleted
                ? "Xem báo cáo"
                : "Kết thúc & Chấm"}
          </span>
        </Button>
      </div>

      {/* Thanh 5 vòng gọn */}
      <RoundStepper currentRound={currentRound} difficulty={difficulty} />

      {/* Vùng tin nhắn kiểu Messenger */}
      <div className="relative flex-1 overflow-hidden bg-zinc-50/70 dark:bg-zinc-950/50">
        <div
          ref={scrollAreaRef}
          onScroll={handleMessagesScroll}
          className="flex h-full flex-col gap-3 overflow-y-auto px-4 py-4 sm:px-6"
        >
          {messages.map((msg, index) => {
            const isLeader = msg.sender === "leader";
            const prevMsg = index > 0 ? messages[index - 1] : null;
            const isNewRound = !prevMsg || prevMsg.round !== msg.round;
            const roundMeta = INTERVIEW_ROUNDS.find(
              (r) => r.round === msg.round
            );
            const showHint = Boolean(visibleHints[msg.id]);
            const showSample = Boolean(visibleSamples[msg.id]);

            return (
              <div key={msg.id} className="flex flex-col gap-2">
                {/* Phân cách vòng phỏng vấn */}
                {isNewRound && (
                  <div className="my-2 flex items-center gap-3">
                    <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
                    <span className="rounded-full border border-zinc-200 bg-white px-3 py-0.5 text-[11px] font-medium text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                      Vòng {msg.round}: {roundMeta?.title}
                    </span>
                    <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
                  </div>
                )}

                {/* Thẻ nhận xét câu trả lời trước (chế độ Luyện tập) */}
                {isLeader && isPractice && msg.turnFeedback && (
                  <div className="animate-fade-in-up ml-9 max-w-[82%]">
                    <div
                      className={`rounded-2xl border p-3 text-xs leading-5 ${
                        msg.answerAssessment
                          ? ASSESSMENT_STYLES[msg.answerAssessment].container
                          : "border-sky-200 bg-sky-50 text-sky-900 dark:border-sky-900/60 dark:bg-sky-950/40 dark:text-sky-200"
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold">
                          Đánh giá câu vừa rồi:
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
                            <p className="mt-1.5 rounded-xl bg-white/85 p-2.5 text-zinc-800 dark:bg-zinc-900/85 dark:text-zinc-200">
                              {msg.sampleAnswer}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Bong bóng tin nhắn Messenger kèm Avatar */}
                <div
                  className={`animate-fade-in-up flex items-end gap-2 ${
                    isLeader ? "justify-start" : "justify-end"
                  }`}
                >
                  {isLeader && (
                    <div
                      title="AI Tech Leader"
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-xs"
                    >
                      <Bot className="h-3.5 w-3.5" />
                    </div>
                  )}

                  <div
                    className={`max-w-[82%] whitespace-pre-wrap px-4 py-2.5 text-sm leading-6 shadow-2xs ${
                      isLeader
                        ? "rounded-2xl rounded-bl-sm border border-zinc-200/80 bg-white text-zinc-900 dark:border-zinc-800 dark:bg-zinc-800 dark:text-zinc-100"
                        : "rounded-2xl rounded-br-sm bg-gradient-to-br from-indigo-600 to-violet-600 text-white"
                    }`}
                  >
                    {msg.content}

                    {msg.codeSnippet && (
                      <pre className="mt-2.5 overflow-x-auto rounded-xl bg-zinc-950 p-3 font-mono text-xs text-zinc-100">
                        <code>{msg.codeSnippet}</code>
                      </pre>
                    )}
                  </div>

                  {!isLeader && (
                    <div
                      title="Ứng viên (Bạn)"
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-indigo-700 ring-1 ring-indigo-200 dark:bg-indigo-950 dark:text-indigo-300 dark:ring-indigo-800"
                    >
                      <UserIcon className="h-3.5 w-3.5" />
                    </div>
                  )}
                </div>

                {/* Gợi ý câu hỏi (chế độ Luyện tập) */}
                {isLeader && isPractice && msg.hint && (
                  <div className="ml-9 max-w-[82%]">
                    <button
                      type="button"
                      onClick={() =>
                        setVisibleHints((prev) => ({
                          ...prev,
                          [msg.id]: !prev[msg.id],
                        }))
                      }
                      className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800 transition-colors hover:bg-amber-100 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300"
                    >
                      <Lightbulb className="h-3 w-3" />
                      <span>{showHint ? "Ẩn gợi ý" : "Xem gợi ý"}</span>
                    </button>
                    {showHint && (
                      <div className="animate-fade-in-up mt-1.5 rounded-xl border border-amber-200 bg-amber-50 p-2.5 text-xs leading-5 text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200">
                        {msg.hint}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {isSending && (
            <div className="animate-fade-in-up flex items-end gap-2">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-xs">
                <Bot className="h-3.5 w-3.5" />
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-zinc-200/80 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-800">
                <span className="animate-typing-dot h-2 w-2 rounded-full bg-indigo-500 [animation-delay:0ms]" />
                <span className="animate-typing-dot h-2 w-2 rounded-full bg-indigo-500 [animation-delay:150ms]" />
                <span className="animate-typing-dot h-2 w-2 rounded-full bg-indigo-500 [animation-delay:300ms]" />
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Nút cuộn xuống tin mới nhất */}
        {showScrollBottom && (
          <button
            type="button"
            onClick={scrollToBottom}
            aria-label="Cuộn xuống tin mới nhất"
            className="animate-fade-in-up absolute right-4 bottom-3 inline-flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700 shadow-md hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
          >
            <ArrowDown className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Khu vực thông báo lỗi / thiếu API Key */}
      {errorMessage && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
          <span>{errorMessage}</span>
          {canRetryLastTurn && onRetryLastTurn && (
            <Button
              type="button"
              variant="destructive"
              size="sm"
              disabled={isBusy}
              onClick={onRetryLastTurn}
            >
              <RotateCcw className="h-3 w-3" />
              <span>Thử lại lượt này</span>
            </Button>
          )}
        </div>
      )}

      {isMissingApiKey && (
        <div className="flex items-center gap-2 border-t border-amber-300 bg-amber-50 px-4 py-2.5 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>
            Chưa có Gemini API Key. Vui lòng bấm <strong>Cần nhập API Key</strong>{" "}
            trên thanh điều hướng để tiếp tục.
          </span>
        </div>
      )}

      {/* Messenger Composer ghim đáy */}
      {isCompleted ? (
        <div className="flex flex-col items-center justify-between gap-3 border-t border-emerald-200 bg-emerald-50 px-4 py-3 dark:border-emerald-900/60 dark:bg-emerald-950/30 sm:flex-row">
          <p className="text-xs font-medium text-emerald-900 dark:text-emerald-200 sm:text-sm">
            Buổi phỏng vấn đã kết thúc! Xem báo cáo chấm điểm chi tiết ngay.
          </p>
          <Button
            type="button"
            variant="success"
            size="sm"
            isLoading={isEvaluating}
            onClick={onFinishInterview}
            disabled={isMissingApiKey}
          >
            {isEvaluating ? "Đang chấm điểm..." : "Xem báo cáo ngay"}
          </Button>
        </div>
      ) : (
        <div className="border-t border-zinc-200/80 bg-white p-3 dark:border-zinc-800/80 dark:bg-zinc-900">
          {showCodeEditor && (
            <div className="mb-3">
              <CodeEditorPanel
                code={codeSnippet}
                language={codeLanguage}
                disabled={isMissingApiKey || isBusy}
                onChangeCode={setCodeSnippet}
                onChangeLanguage={setCodeLanguage}
                onClear={() => setCodeSnippet("")}
              />
            </div>
          )}

          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <VoiceControls
              latestLeaderMessage={latestLeaderMessage}
              disabled={isMissingApiKey || isBusy}
              onTranscript={(spoken) =>
                setInput((prev) => (prev ? `${prev} ${spoken}` : spoken))
              }
            />

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isMissingApiKey}
              onClick={() => setShowCodeEditor((prev) => !prev)}
            >
              <Code2 className="h-3.5 w-3.5" />
              <span>
                {showCodeEditor
                  ? "Ẩn Code Editor"
                  : `Code Editor${currentRound === 3 || currentRound === 4 ? " (Khuyên dùng)" : ""}`}
              </span>
            </Button>
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex items-end gap-2 rounded-2xl border border-zinc-200 bg-zinc-50 px-3 py-2 transition-all focus-within:border-indigo-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:focus-within:bg-zinc-900"
          >
            <textarea
              ref={textareaRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isMissingApiKey || isBusy}
              placeholder={
                isMissingApiKey
                  ? "Vui lòng nhập Gemini API Key để tiếp tục..."
                  : "Aa — Nhập câu trả lời... (Enter để gửi, Shift + Enter xuống dòng)"
              }
              className="max-h-36 min-h-[36px] w-full resize-none bg-transparent py-1.5 text-sm text-zinc-900 outline-none placeholder:text-zinc-400 disabled:cursor-not-allowed disabled:opacity-60 dark:text-zinc-100"
            />
            <button
              type="submit"
              aria-label="Gửi trả lời"
              disabled={
                isMissingApiKey ||
                (!input.trim() && !codeSnippet.trim()) ||
                isBusy
              }
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-xs transition-all hover:from-indigo-500 hover:to-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      <Dialog open={confirmFinishOpen} onOpenChange={setConfirmFinishOpen}>
        <DialogContent>
          <DialogTitle>Kết thúc buổi phỏng vấn sớm?</DialogTitle>
          <p className="mt-2 text-xs leading-5 text-zinc-600 dark:text-zinc-400">
            Bạn hiện đang ở <strong>Vòng {currentRound}/5</strong>. Nếu kết thúc
            ngay bây giờ, AI Người chấm sẽ đánh giá dựa trên các câu bạn đã trả
            lời và ghi chú các vòng chưa hoàn thành.
          </p>
          <div className="mt-5 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setConfirmFinishOpen(false)}
            >
              Tiếp tục phỏng vấn
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => {
                setConfirmFinishOpen(false);
                onFinishInterview();
              }}
            >
              Chấm điểm ngay
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
