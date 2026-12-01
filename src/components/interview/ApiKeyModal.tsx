"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Trash2,
} from "lucide-react";
import {
  clearStoredGeminiKey,
  getStoredGeminiKey,
  maskGeminiKey,
  setStoredGeminiKey,
} from "@/lib/client/api-key";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";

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
  const { showToast } = useToast();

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
      showToast("Đã xác minh và lưu Gemini API Key cá nhân.", "success");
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
    showToast("Đã xóa API Key cá nhân.", "info");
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
        <KeyRound className="h-3.5 w-3.5" />
        <span>
          {activeKey
            ? `Key cá nhân (${maskGeminiKey(activeKey)})`
            : defaultKeyEnabled
              ? "API Key: Mặc định"
              : "Cần nhập API Key"}
        </span>
      </button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogTitle>Cài đặt Gemini API Key</DialogTitle>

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
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowKey((prev) => !prev)}
                  className="h-9 px-2.5"
                >
                  {showKey ? (
                    <EyeOff className="h-3.5 w-3.5" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" />
                  )}
                </Button>
              </div>
            </div>

            {statusMessage && (
              <div
                className={`flex items-start gap-1.5 text-xs ${
                  statusMessage.type === "success"
                    ? "text-emerald-700 dark:text-emerald-400"
                    : "text-red-600 dark:text-red-400"
                }`}
              >
                {statusMessage.type === "success" ? (
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                ) : (
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                )}
                <span>{statusMessage.text}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              {activeKey ? (
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={handleClearKey}
                  className="h-9"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Xóa key</span>
                </Button>
              ) : (
                <span />
              )}

              <Button type="submit" size="sm" isLoading={isVerifying} className="h-9 px-4">
                {isVerifying ? "Đang kiểm tra..." : "Kiểm tra & Lưu key"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
