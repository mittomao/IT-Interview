import Link from "next/link";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-zinc-50 px-6 py-16 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      <div className="flex w-full max-w-xl flex-col items-center text-center">
        <span className="mb-4 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
          AI Tech Leader
        </span>

        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Luyện Phỏng Vấn IT
        </h1>

        <p className="mt-4 text-base leading-7 text-zinc-600 dark:text-zinc-400 sm:text-lg">
          Thực hành phỏng vấn kỹ thuật thích ứng theo câu trả lời của bạn để
          nhận phản hồi chi tiết và tiến bộ qua từng buổi.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/interview"
            className="inline-flex h-11 items-center justify-center rounded-lg bg-zinc-900 px-6 text-sm font-medium text-white transition-colors hover:bg-zinc-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
          >
            Bắt đầu luyện tập
          </Link>
          <Link
            href="/history"
            className="inline-flex h-11 items-center justify-center rounded-lg border border-zinc-300 bg-white px-6 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            Lịch sử & Tiến bộ
          </Link>
        </div>
      </div>
    </main>
  );
}
