"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { History, MessageSquareCode, Moon, Sparkles, Sun } from "lucide-react";
import { ApiKeyModal } from "@/components/interview/ApiKeyModal";

const THEME_STORAGE_KEY = "it_interview_theme";
const subscribeNoop = () => () => {};

function getSystemOrStoredDark(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "dark") return true;
    if (saved === "light") return false;
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  } catch {
    return false;
  }
}

interface NavbarProps {
  onKeyStateChange?: (state: {
    defaultKeyEnabled: boolean;
    hasUserKey: boolean;
  }) => void;
}

export function Navbar({ onKeyStateChange }: NavbarProps) {
  const pathname = usePathname();
  const storedDark = useSyncExternalStore(
    subscribeNoop,
    getSystemOrStoredDark,
    () => false
  );
  const [overrideDark, setOverrideDark] = useState<boolean | undefined>(
    undefined
  );
  const isDark = overrideDark !== undefined ? overrideDark : storedDark;

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    document.documentElement.classList.toggle("light", !isDark);
  }, [isDark]);

  function toggleTheme() {
    const nextDark = !isDark;
    setOverrideDark(nextDark);
    try {
      window.localStorage.setItem(
        THEME_STORAGE_KEY,
        nextDark ? "dark" : "light"
      );
    } catch {
      // Bỏ qua lỗi storage
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/80 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/80 print:hidden">
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 font-semibold tracking-tight text-zinc-900 dark:text-zinc-50"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm">
            <Sparkles className="h-4 w-4" />
          </span>
          <span className="hidden text-sm sm:inline">IT Interview AI</span>
        </Link>

        <nav className="flex items-center gap-1.5 sm:gap-2">
          <Link
            href="/interview"
            className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors sm:px-3 ${
              pathname?.startsWith("/interview")
                ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            }`}
          >
            <MessageSquareCode className="h-3.5 w-3.5" />
            <span>Phỏng vấn</span>
          </Link>

          <Link
            href="/history"
            className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors sm:px-3 ${
              pathname?.startsWith("/history")
                ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            }`}
          >
            <History className="h-3.5 w-3.5" />
            <span>Lịch sử</span>
          </Link>

          <ApiKeyModal onKeyStateChange={onKeyStateChange} />

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Chuyển giao diện sáng" : "Chuyển giao diện tối"}
            title={isDark ? "Giao diện sáng" : "Giao diện tối"}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            {isDark ? (
              <Sun className="h-3.5 w-3.5" />
            ) : (
              <Moon className="h-3.5 w-3.5" />
            )}
          </button>
        </nav>
      </div>
    </header>
  );
}
