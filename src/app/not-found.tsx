import Link from "next/link";

export default function NotFoundPage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-zinc-50 px-6 py-16 text-center text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      <div className="max-w-md">
        <p className="text-sm font-semibold text-zinc-500">404</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">
          Không tìm thấy trang
        </h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Đường dẫn bạn truy cập không tồn tại hoặc đã được thay đổi.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex h-10 items-center justify-center rounded-lg bg-zinc-900 px-5 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900"
        >
          Quay về trang chủ
        </Link>
      </div>
    </main>
  );
}
