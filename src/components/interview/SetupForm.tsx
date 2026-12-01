"use client";

import { useState } from "react";
import type {
  InterviewConfig,
  InterviewLevel,
  InterviewMode,
  InterviewRole,
} from "@/types/interview";
import { buildAiHeaders, getStoredGeminiKey } from "@/lib/client/api-key";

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
  isMissingApiKey?: boolean;
  onStart: (config: InterviewConfig) => void;
}

export function SetupForm({
  initialConfig,
  isSubmitting,
  isMissingApiKey = false,
  onStart,
}: SetupFormProps) {
  const [mode, setMode] = useState<InterviewMode>(initialConfig.mode);
  const [role, setRole] = useState<InterviewRole>(initialConfig.role);
  const [level, setLevel] = useState<InterviewLevel>(initialConfig.level);
  const [showContext, setShowContext] = useState(
    Boolean(initialConfig.jobDescription || initialConfig.cvSummary)
  );
  const [jobDescription, setJobDescription] = useState(
    initialConfig.jobDescription ?? ""
  );
  const [cvSummary, setCvSummary] = useState(initialConfig.cvSummary ?? "");
  const [parsingTarget, setParsingTarget] = useState<"jd" | "cv" | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);

  async function handleFileUpload(
    event: React.ChangeEvent<HTMLInputElement>,
    docType: "jd" | "cv"
  ) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setParsingTarget(docType);
    setParseError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("docType", docType);

      const res = await fetch("/api/interview/parse-document", {
        method: "POST",
        headers: buildAiHeaders(),
        body: formData,
      });
      const data = (await res.json()) as { text?: string; error?: string };

      if (!res.ok || !data.text) {
        const missingKeyHint =
          !getStoredGeminiKey() && data.error?.includes("API Key")
            ? " Hãy nhập Gemini API Key cá nhân ở nút góc trên bên phải."
            : "";
        throw new Error(
          `${data.error ?? "Không thể đọc nội dung file."}${missingKeyHint}`
        );
      }

      if (docType === "jd") {
        setJobDescription(data.text);
      } else {
        setCvSummary(data.text);
      }
    } catch (err) {
      setParseError(
        err instanceof Error ? err.message : "Lỗi khi xử lý file tải lên."
      );
    } finally {
      setParsingTarget(null);
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onStart({
      mode,
      role,
      level,
      jobDescription: jobDescription.trim() || undefined,
      cvSummary: cvSummary.trim() || undefined,
    });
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
      <div className="mb-6">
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

      {/* Cá nhân hóa theo JD / CV (tùy chọn) */}
      <div className="mb-8 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950">
        <button
          type="button"
          onClick={() => setShowContext((prev) => !prev)}
          className="flex w-full items-center justify-between text-left text-sm font-medium text-zinc-900 dark:text-zinc-100"
        >
          <span>Cá nhân hóa theo JD & CV (Tùy chọn)</span>
          <span className="text-xs text-zinc-500">
            {showContext ? "Thu gọn" : "Mở rộng"}
          </span>
        </button>

        {showContext && (
          <div className="mt-4 flex flex-col gap-4">
            {parseError && (
              <p className="text-xs text-red-600 dark:text-red-400">
                {parseError}
              </p>
            )}

            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Mô tả công việc (JD)
                </label>
                <label
                  className={`text-xs font-medium underline underline-offset-2 ${
                    isMissingApiKey || parsingTarget !== null
                      ? "cursor-not-allowed text-zinc-400 dark:text-zinc-600"
                      : "cursor-pointer text-zinc-900 dark:text-zinc-200"
                  }`}
                >
                  {parsingTarget === "jd"
                    ? "Đang đọc file..."
                    : "Tải file (.pdf, .txt, .md)"}
                  <input
                    type="file"
                    accept=".pdf,.txt,.md,text/plain,application/pdf"
                    disabled={isMissingApiKey || parsingTarget !== null}
                    onChange={(e) => handleFileUpload(e, "jd")}
                    className="hidden"
                  />
                </label>
              </div>
              <textarea
                rows={3}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Dán nội dung JD hoặc tải file lên để AI đặt câu hỏi sát yêu cầu tuyển dụng..."
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Hồ sơ ứng viên (CV)
                </label>
                <label
                  className={`text-xs font-medium underline underline-offset-2 ${
                    isMissingApiKey || parsingTarget !== null
                      ? "cursor-not-allowed text-zinc-400 dark:text-zinc-600"
                      : "cursor-pointer text-zinc-900 dark:text-zinc-200"
                  }`}
                >
                  {parsingTarget === "cv"
                    ? "Đang đọc file..."
                    : "Tải file (.pdf, .txt, .md)"}
                  <input
                    type="file"
                    accept=".pdf,.txt,.md,text/plain,application/pdf"
                    disabled={isMissingApiKey || parsingTarget !== null}
                    onChange={(e) => handleFileUpload(e, "cv")}
                    className="hidden"
                  />
                </label>
              </div>
              <textarea
                rows={3}
                value={cvSummary}
                onChange={(e) => setCvSummary(e.target.value)}
                placeholder="Dán tóm tắt CV / dự án của bạn hoặc tải file PDF lên..."
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              />
            </div>
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={isMissingApiKey || isSubmitting || parsingTarget !== null}
        className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-zinc-900 px-6 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
      >
        {isMissingApiKey
          ? "Vui lòng nhập API Key để bắt đầu"
          : isSubmitting
            ? "Đang khởi tạo phòng phỏng vấn..."
            : "Bắt đầu phỏng vấn"}
      </button>
    </form>
  );
}
