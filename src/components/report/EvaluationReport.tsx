"use client";

import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Lightbulb,
  Printer,
  RotateCcw,
} from "lucide-react";
import type {
  EvaluationReport,
  InterviewConfig,
  ReadinessLevel,
} from "@/types/interview";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";

const READINESS_STYLES: Record<
  ReadinessLevel,
  { variant: "success" | "warning" | "danger"; title: string }
> = {
  Pass: {
    variant: "success",
    title: "Sẵn sàng phỏng vấn (Pass)",
  },
  Borderline: {
    variant: "warning",
    title: "Cần củng cố thêm (Borderline)",
  },
  Fail: {
    variant: "danger",
    title: "Chưa sẵn sàng (Fail)",
  },
};

function buildMarkdownReport(
  config: InterviewConfig,
  report: EvaluationReport
): string {
  const criteriaLines = report.criteria
    .map(
      (c) =>
        `- **${c.label} (${c.weight}%):** ${c.score}/100 — ${c.comment}`
    )
    .join("\n");

  const questionLines = report.questionResults
    .map(
      (q, i) =>
        `### Câu ${i + 1} (Vòng ${q.round}) — ${q.score}/100\n- **Câu hỏi:** ${q.questionSummary}\n- **Câu trả lời:** ${q.candidateAnswerSummary}\n- **Nhận xét:** ${q.feedback}\n- **Đáp án mẫu:** ${q.sampleAnswer}`
    )
    .join("\n\n");

  return `# Báo cáo Phỏng vấn IT — ${config.role} (${config.level})

- **Chế độ:** ${config.mode === "mock" ? "Mock Interview" : "Luyện tập"}
- **Điểm tổng:** ${report.totalScore}/100
- **Mức sẵn sàng:** ${report.readiness}

## Tóm tắt
${report.summary}

## Điểm chi tiết 5 tiêu chí
${criteriaLines}

## Điểm mạnh
${report.strengths.map((s) => `- ${s}`).join("\n")}

## Điểm cần cải thiện
${report.weaknesses.map((w) => `- ${w}`).join("\n")}

## Gợi ý ôn tập
${report.recommendations.map((r) => `- ${r}`).join("\n")}

## Ôn tập từng câu hỏi
${questionLines}
`;
}

interface EvaluationReportProps {
  config: InterviewConfig;
  report: EvaluationReport;
  onRestart: () => void;
}

export function EvaluationReportView({
  config,
  report,
  onRestart,
}: EvaluationReportProps) {
  const readinessStyle = READINESS_STYLES[report.readiness];
  const { showToast } = useToast();

  function handleDownloadMarkdown() {
    const md = buildMarkdownReport(config, report);
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `bao-cao-phong-van-${config.role.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.md`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast("Đã tải xuống báo cáo Markdown.", "success");
  }

  return (
    <div className="animate-fade-in-up mx-auto flex w-full max-w-4xl flex-col gap-6">
      {/* Tổng quan điểm số & mức sẵn sàng */}
      <Card className="p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Báo cáo đánh giá · {config.role} ({config.level})
            </p>
            <h1 className="mt-1 text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              {readinessStyle.title}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right font-mono">
              <div className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
                {report.totalScore}
                <span className="text-base font-normal text-zinc-500">/100</span>
              </div>
            </div>
            <Badge variant={readinessStyle.variant} className="px-3.5 py-1 text-sm">
              {report.readiness}
            </Badge>
          </div>
        </div>

        <p className="mt-4 text-sm leading-6 text-zinc-700 dark:text-zinc-300">
          {report.summary}
        </p>

        <div className="mt-5 flex flex-wrap gap-2 print:hidden">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleDownloadMarkdown}
          >
            <Download className="h-3.5 w-3.5" />
            <span>Tải báo cáo (.md)</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => window.print()}
          >
            <Printer className="h-3.5 w-3.5" />
            <span>In / Lưu PDF</span>
          </Button>
        </div>
      </Card>

      {/* Bảng 5 tiêu chí */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          Điểm chi tiết theo 5 tiêu chí
        </h2>
        <div className="mt-4 flex flex-col gap-4">
          {report.criteria.map((item) => (
            <div
              key={item.key}
              className="rounded-xl border border-zinc-100 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  {item.label}{" "}
                  <span className="font-normal text-zinc-500">
                    (Trọng số {item.weight}%)
                  </span>
                </span>
                <span className="font-mono text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  {item.score}/100
                </span>
              </div>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 transition-all duration-500 dark:from-indigo-400 dark:to-violet-400"
                  style={{ width: `${Math.min(100, Math.max(0, item.score))}%` }}
                />
              </div>
              <p className="mt-2 text-xs leading-5 text-zinc-600 dark:text-zinc-400">
                {item.comment}
              </p>
            </div>
          ))}
        </div>
      </Card>

      {/* Điểm mạnh, Điểm yếu, Khuyến nghị */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="p-5">
          <h3 className="flex items-center gap-1.5 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="h-4 w-4" />
            <span>Điểm mạnh</span>
          </h3>
          {report.strengths.length > 0 ? (
            <ul className="mt-3 list-disc space-y-2 pl-4 text-xs leading-5 text-zinc-700 dark:text-zinc-300">
              {report.strengths.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-xs leading-5 text-zinc-500 dark:text-zinc-400">
              Chưa ghi nhận điểm mạnh nổi bật trong buổi phỏng vấn này.
            </p>
          )}
        </Card>

        <Card className="p-5">
          <h3 className="flex items-center gap-1.5 text-sm font-semibold text-amber-700 dark:text-amber-400">
            <AlertTriangle className="h-4 w-4" />
            <span>Điểm cần cải thiện</span>
          </h3>
          <ul className="mt-3 list-disc space-y-2 pl-4 text-xs leading-5 text-zinc-700 dark:text-zinc-300">
            {report.weaknesses.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </Card>

        <Card className="p-5">
          <h3 className="flex items-center gap-1.5 text-sm font-semibold text-sky-700 dark:text-sky-400">
            <Lightbulb className="h-4 w-4" />
            <span>Gợi ý ôn tập</span>
          </h3>
          <ul className="mt-3 list-disc space-y-2 pl-4 text-xs leading-5 text-zinc-700 dark:text-zinc-300">
            {report.recommendations.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </Card>
      </div>

      {/* Ôn tập từng câu hỏi */}
      {report.questionResults.length > 0 && (
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            Ôn tập chi tiết từng câu hỏi
          </h2>
          <div className="mt-4 flex flex-col gap-4">
            {report.questionResults.map((q, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase text-zinc-500 dark:text-zinc-400">
                    Vòng {q.round}
                  </span>
                  <Badge className="font-mono">{q.score}/100</Badge>
                </div>
                <p className="mt-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  {q.questionSummary}
                </p>
                <p className="mt-1.5 text-xs text-zinc-600 dark:text-zinc-400">
                  <span className="font-medium">Câu trả lời của bạn:</span>{" "}
                  {q.candidateAnswerSummary}
                </p>
                <p className="mt-1.5 text-xs text-zinc-700 dark:text-zinc-300">
                  <span className="font-medium">Nhận xét:</span> {q.feedback}
                </p>
                <div className="mt-2 rounded-lg bg-zinc-50 p-3 text-xs leading-5 text-zinc-700 dark:bg-zinc-950 dark:text-zinc-300">
                  <span className="font-semibold">Đáp án mẫu tham khảo:</span>{" "}
                  {q.sampleAnswer}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      <div className="flex justify-center print:hidden">
        <Button type="button" size="lg" onClick={onRestart}>
          <RotateCcw className="h-4 w-4" />
          <span>Luyện lại buổi mới</span>
        </Button>
      </div>
    </div>
  );
}
