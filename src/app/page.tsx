import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  History,
  RefreshCw,
  Sparkles,
  Target,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Navbar } from "@/components/ui/Navbar";

const HIGHLIGHTS = [
  {
    icon: Target,
    accent: "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400",
    title: "5 vòng thích ứng",
    description:
      "AI Tech Leader tăng, hạ độ khó hoặc hỏi đào sâu dựa trên chất lượng từng câu trả lời.",
  },
  {
    icon: BarChart3,
    accent: "bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400",
    title: "Chấm điểm 5 tiêu chí",
    description:
      "Đánh giá khách quan theo trọng số từng level và kết luận Pass, Borderline hoặc Fail.",
  },
  {
    icon: RefreshCw,
    accent: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400",
    title: "Ôn tập & Luyện lại",
    description:
      "Lưu lịch sử hội thoại, biểu đồ tiến bộ và tập trung xoáy sâu vào điểm yếu buổi trước.",
  },
] as const;

const ROUNDS_PREVIEW = [
  "1. Warm-up",
  "2. Kiến thức nền",
  "3. Chuyên sâu",
  "4. Problem Solving",
  "5. Soft Skill",
];

export default function Home() {
  return (
    <div className="flex min-h-full flex-col bg-zinc-50 dark:bg-zinc-950">
      <Navbar />

      <main className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-6 py-14 text-zinc-900 dark:text-zinc-50">
        {/* Hiệu ứng ánh sáng nền hiện đại */}
        <div className="pointer-events-none absolute -top-24 left-1/2 h-96 w-[42rem] -translate-x-1/2 rounded-full bg-gradient-to-tr from-indigo-500/15 via-violet-500/15 to-sky-400/10 blur-3xl dark:from-indigo-500/20 dark:via-violet-500/15" />

        <div className="relative flex w-full max-w-4xl flex-col items-center text-center">
          <Badge variant="info" className="mb-5 px-3.5 py-1">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Phỏng vấn IT thích ứng với AI Tech Leader</span>
          </Badge>

          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Luyện Phỏng Vấn IT{" "}
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent dark:from-indigo-400 dark:to-violet-400">
              Chuẩn Thực Chiến
            </span>
          </h1>

          <p className="mt-4 max-w-xl text-base leading-7 text-zinc-600 dark:text-zinc-400 sm:text-lg">
            Thực hành đối đáp kỹ thuật, viết code trực tiếp, nhận phản hồi
            thẳng thắn và theo dõi sự tiến bộ qua từng buổi.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/interview"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 text-sm font-medium text-white shadow-md shadow-indigo-500/20 transition-all hover:from-indigo-500 hover:to-violet-500"
            >
              <span>Bắt đầu luyện tập</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/history"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-6 text-sm font-medium text-zinc-800 shadow-xs transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              <History className="h-4 w-4" />
              <span>Lịch sử & Tiến bộ</span>
            </Link>
          </div>

          {/* Thanh 5 vòng phỏng vấn */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
            {ROUNDS_PREVIEW.map((label) => (
              <span
                key={label}
                className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200/80 bg-white/80 px-3 py-1 text-xs font-medium text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-300"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-indigo-500" />
                {label}
              </span>
            ))}
          </div>

          <div className="mt-10 grid w-full gap-4 text-left sm:grid-cols-3">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <Card
                  key={item.title}
                  className="p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div
                    className={`mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl ${item.accent}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="text-sm font-semibold">{item.title}</h2>
                  <p className="mt-1.5 text-xs leading-5 text-zinc-600 dark:text-zinc-400">
                    {item.description}
                  </p>
                </Card>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
