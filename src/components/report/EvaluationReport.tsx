"use client";

import type {
  EvaluationReport,
  InterviewConfig,
  ReadinessLevel,
} from "@/types/interview";

const READINESS_STYLES: Record<
  ReadinessLevel,
  { badge: string; title: string }
> = {
  Pass: {
    badge:
      "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300",
    title: "Sẵn sàng phỏng vấn (Pass)",
  },
  Borderline: {
    badge:
      "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300",
    title: "Cần củng cố thêm (Borderline)",
  },
  Fail: {
    badge:
      "border-red-300 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300",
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
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      {/* Tổng quan điểm số & mức sẵn sàng */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900 sm:p-8">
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
            <div className="text-right">
              <div className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
                {report.totalScore}
                <span className="text-base font-normal text-zinc-500">/100</span>
              </div>
            </div>
            <span
              className={`rounded-full border px-3.5 py-1 text-sm font-semibold ${readinessStyle.badge}`}
            >
              {report.readiness}
            </span>
          </div>
        </div>

        <p className="mt-4 text-sm leading-6 text-zinc-700 dark:text-zinc-300">
          {report.summary}
        </p>

        <div className="mt-5 flex flex-wrap gap-2 print:hidden">
          <button
            type="button"
            onClick={handleDownloadMarkdown}
            className="inline-flex h-9 items-center justify-center rounded-lg border border-zinc-300 bg-white px-3.5 text-xs font-medium text-zinc-800 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            Tải báo cáo (.md)
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-9 items-center justify-center rounded-lg border border-zinc-300 bg-white px-3.5 text-xs font-medium text-zinc-800 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            In / Lưu PDF
          </button>
        </div>
      </section>

      {/* Bảng 5 tiêu chí */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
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
                <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  {item.score}/100
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                <div
                  className="h-full rounded-full bg-zinc-900 dark:bg-zinc-100"
                  style={{ width: `${Math.min(100, Math.max(0, item.score))}%` }}
                />
              </div>
              <p className="mt-2 text-xs leading-5 text-zinc-600 dark:text-zinc-400">
                {item.comment}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Điểm mạnh, Điểm yếu, Khuyến nghị */}
      <div className="grid gap-4 md:grid-cols-3">
        <section className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <h3 className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
            Điểm mạnh
          </h3>
          <ul className="mt-3 list-disc space-y-2 pl-4 text-xs leading-5 text-zinc-700 dark:text-zinc-300">
            {report.strengths.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <h3 className="text-sm font-semibold text-amber-700 dark:text-amber-400">
            Điểm cần cải thiện
          </h3>
          <ul className="mt-3 list-disc space-y-2 pl-4 text-xs leading-5 text-zinc-700 dark:text-zinc-300">
            {report.weaknesses.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <h3 className="text-sm font-semibold text-sky-700 dark:text-sky-400">
            Gợi ý ôn tập
          </h3>
          <ul className="mt-3 list-disc space-y-2 pl-4 text-xs leading-5 text-zinc-700 dark:text-zinc-300">
            {report.recommendations.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </section>
      </div>

      {/* Ôn tập từng câu hỏi */}
      {report.questionResults.length > 0 && (
        <section className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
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
                  <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-semibold text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
                    {q.score}/100
                  </span>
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
        </section>
      )}

      <div className="flex justify-center print:hidden">
        <button
          type="button"
          onClick={onRestart}
          className="inline-flex h-11 items-center justify-center rounded-lg bg-zinc-900 px-6 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          Luyện lại buổi mới
        </button>
      </div>
    </div>
  );
}
