"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { History, MessageSquareCode, Sparkles } from "lucide-react";
import { ApiKeyModal } from "@/components/interview/ApiKeyModal";

interface NavbarProps {
  onKeyStateChange?: (state: {
    defaultKeyEnabled: boolean;
    hasUserKey: boolean;
  }) => void;
}

export function Navbar({ onKeyStateChange }: NavbarProps) {
  const pathname = usePathname();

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
            className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-colors ${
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
            className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-colors ${
              pathname?.startsWith("/history")
                ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            }`}
          >
            <History className="h-3.5 w-3.5" />
            <span>Lịch sử</span>
          </Link>

          <ApiKeyModal onKeyStateChange={onKeyStateChange} />
        </nav>
      </div>
    </header>
  );
}
