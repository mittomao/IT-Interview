"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface ScoreTrendPoint {
  label: string;
  score: number;
  role: string;
}

export interface CriteriaAveragePoint {
  criterion: string;
  averageScore: number;
}

interface ProgressChartsProps {
  trendData: ScoreTrendPoint[];
  criteriaData: CriteriaAveragePoint[];
}

export function ProgressCharts({
  trendData,
  criteriaData,
}: ProgressChartsProps) {
  if (trendData.length === 0) {
    return null;
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {/* Biểu đồ xu hướng điểm tổng */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
          Tiến bộ điểm số qua các buổi
        </h2>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          Theo dõi điểm tổng (thang 0–100) theo thứ tự thời gian.
        </p>

        <div className="mt-4 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
              <XAxis dataKey="label" tick={{ fontSize: 12 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="score"
                name="Điểm tổng"
                stroke="#4f46e5"
                strokeWidth={2.5}
                dot={{ r: 4, fill: "#4f46e5" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Biểu đồ điểm trung bình 5 tiêu chí */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
          Điểm trung bình theo 5 tiêu chí
        </h2>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          Nhận diện nhanh nhóm kỹ năng mạnh và nhóm cần cải thiện.
        </p>

        <div className="mt-4 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={criteriaData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
              <XAxis dataKey="criterion" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar
                dataKey="averageScore"
                name="Điểm TB"
                fill="#6366f1"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
