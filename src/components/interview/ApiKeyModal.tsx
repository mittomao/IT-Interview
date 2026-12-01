"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import {
  clearStoredGeminiKey,
  getStoredGeminiKey,
  maskGeminiKey,
  setStoredGeminiKey,
} from "@/lib/client/api-key";

const subscribeNoop = () => () => {};

interface ApiKeyModalProps {
  onKeyStateChange?: (state: {
    defaultKeyEnabled: boolean;
    hasUserKey: boolean;
  }) => void;
}

export function ApiKeyModal({ onKeyStateChange }: ApiKeyModalProps) {
  const storedKeySnapshot = useSyncExternalStore(
    subscribeNoop,
    () => getStoredGeminiKey(),
    () => null
  );
  const [overrideKey, setOverrideKey] = useState<string | null | undefined>(
    undefined
  );
  const activeKey =
    overrideKey !== undefined ? overrideKey : storedKeySnapshot;

  const [isOpen, setIsOpen] = useState(false);
  const [defaultKeyEnabled, setDefaultKeyEnabled] = useState(true);
  const [inputValue, setInputValue] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/ai/status")
      .then((res) => res.json())
      .then((data: { defaultKeyEnabled?: boolean }) => {
        if (!cancelled && typeof data.defaultKeyEnabled === "boolean") {
          setDefaultKeyEnabled(data.defaultKeyEnabled);
          onKeyStateChange?.({
            defaultKeyEnabled: data.defaultKeyEnabled,
            hasUserKey: Boolean(activeKey),
          });
        }
      })
      .catch(() => {
        // Giữ mặc định nếu không kiểm tra được trạng thái server
      });
    return () => {
      cancelled = true;
    };
  }, [activeKey, onKeyStateChange]);
  const [showKey, setShowKey] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  function openModal() {
    setInputValue(activeKey ?? "");
    setStatusMessage(null);
    setShowKey(false);
    setIsOpen(true);
  }

  async function handleVerifyAndSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed) {
      setStatusMessage({
        type: "error",
        text: "Vui lòng nhập Gemini API Key.",
      });
      return;
    }

    setIsVerifying(true);
    setStatusMessage(null);

    try {
      const res = await fetch("/api/ai/verify-key", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey: trimmed }),
      });
      const data = (await res.json()) as { valid?: boolean; error?: string };

      if (!res.ok || !data.valid) {
        throw new Error(data.error ?? "API Key không hợp lệ.");
      }

      setStoredGeminiKey(trimmed);
      setOverrideKey(trimmed);
      onKeyStateChange?.({ defaultKeyEnabled, hasUserKey: true });
      setStatusMessage({
        type: "success",
        text: "API Key hợp lệ! Đã lưu vào trình duyệt của bạn.",
      });
    } catch (err) {
      setStatusMessage({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Không thể xác minh Gemini API Key.",
      });
    } finally {
      setIsVerifying(false);
    }
  }

  function handleClearKey() {
    clearStoredGeminiKey();
    setOverrideKey(null);
    onKeyStateChange?.({ defaultKeyEnabled, hasUserKey: false });
    setInputValue("");
    setStatusMessage({
      type: "success",
      text: "Đã xóa key cá nhân. Hệ thống sẽ dùng key mặc định (nếu có).",
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={openModal}
        className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors ${
          activeKey
            ? "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
            : !defaultKeyEnabled
              ? "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300"
              : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
        }`}
      >
        <span>
          {activeKey
            ? `🔑 Key cá nhân (${maskGeminiKey(activeKey)})`
            : defaultKeyEnabled
              ? "🔑 API Key: Mặc định"
              : "🔑 Cần nhập API Key"}
        </span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
                Cài đặt Gemini API Key
              </h2>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
              >
                ✕
              </button>
            </div>

            <p className="mt-2 text-xs leading-5 text-zinc-600 dark:text-zinc-400">
              {defaultKeyEnabled
                ? "Nhập Gemini API Key cá nhân để dùng quota riêng của bạn. Key chỉ lưu trên trình duyệt (localStorage) và không lưu vào cơ sở dữ liệu. Để trống nếu muốn dùng key mặc định của hệ thống."
                : "Hệ thống hiện tắt key mặc định. Vui lòng nhập Gemini API Key cá nhân để bắt đầu phỏng vấn (key chỉ lưu trên trình duyệt localStorage)."}
            </p>

            <div className="mt-3 rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-xs leading-5 text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300">
              <div className="font-semibold">Cách lấy key miễn phí (3 bước):</div>
              <ol className="mt-1 list-decimal space-y-0.5 pl-4">
                <li>
                  Mở{" "}
                  <a
                    href="https://aistudio.google.com/apikey"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium underline"
                  >
                    aistudio.google.com/apikey
                  </a>{" "}
                  và đăng nhập Google.
                </li>
                <li>Bấm &quot;Create API key&quot;.</li>
                <li>Sao chép key và dán vào ô bên dưới.</li>
              </ol>
            </div>

            <form onSubmit={handleVerifyAndSave} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Gemini API Key
                </label>
                <div className="flex gap-2">
                  <input
                    type={showKey ? "text" : "password"}
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="AIza..."
                    className="h-9 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-xs text-zinc-900 outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                  />
                  <button
                    type="button"
                    onClick={() => setShowKey((prev) => !prev)}
                    className="rounded-lg border border-zinc-200 px-2.5 text-xs text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300"
                  >
                    {showKey ? "Ẩn" : "Hiện"}
                  </button>
                </div>
              </div>

              {statusMessage && (
                <p
                  className={`text-xs ${
                    statusMessage.type === "success"
                      ? "text-emerald-700 dark:text-emerald-400"
                      : "text-red-600 dark:text-red-400"
                  }`}
                >
                  {statusMessage.text}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                {activeKey ? (
                  <button
                    type="button"
                    onClick={handleClearKey}
                    className="h-9 rounded-lg border border-red-200 px-3 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-900/50 dark:text-red-400"
                  >
                    Xóa key (Dùng mặc định)
                  </button>
                ) : (
                  <span />
                )}

                <button
                  type="submit"
                  disabled={isVerifying}
                  className="inline-flex h-9 items-center justify-center rounded-lg bg-zinc-900 px-4 text-xs font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
                >
                  {isVerifying ? "Đang kiểm tra..." : "Kiểm tra & Lưu key"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
