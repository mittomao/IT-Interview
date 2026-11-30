import type {
  CriteriaKey,
  CriterionEvaluation,
  EvaluationReport,
  InterviewLevel,
  ReadinessLevel,
} from "@/types/interview";
import type { EvaluatorAiOutput } from "@/lib/validators/interview";

export const CRITERIA_LABELS: Record<CriteriaKey, string> = {
  technical: "Kiến thức chuyên môn",
  problemSolving: "Giải quyết vấn đề",
  practicalExperience: "Kinh nghiệm thực tế",
  communication: "Giao tiếp",
  attitude: "Thái độ",
};

/**
 * Bảng trọng số 5 tiêu chí (%) theo từng cấp độ ứng viên.
 * Tổng trọng số mỗi cấp độ luôn bằng 100.
 */
export const LEVEL_WEIGHTS: Record<
  InterviewLevel,
  Record<CriteriaKey, number>
> = {
  "Intern / Fresher": {
    technical: 40,
    problemSolving: 20,
    practicalExperience: 5,
    communication: 15,
    attitude: 20,
  },
  Junior: {
    technical: 35,
    problemSolving: 25,
    practicalExperience: 15,
    communication: 15,
    attitude: 10,
  },
  Middle: {
    technical: 35,
    problemSolving: 25,
    practicalExperience: 20,
    communication: 15,
    attitude: 5,
  },
  Senior: {
    technical: 30,
    problemSolving: 30,
    practicalExperience: 25,
    communication: 10,
    attitude: 5,
  },
};

export function getReadinessLevel(totalScore: number): ReadinessLevel {
  if (totalScore >= 70) return "Pass";
  if (totalScore >= 55) return "Borderline";
  return "Fail";
}

/**
 * Tính điểm tổng hợp theo trọng số level và chuẩn hóa báo cáo cuối buổi.
 * Luôn tính lại tổng điểm bằng code để tránh sai số cộng trừ từ LLM.
 */
export function buildEvaluationReport(
  level: InterviewLevel,
  aiOutput: EvaluatorAiOutput
): EvaluationReport {
  const weights = LEVEL_WEIGHTS[level];
  const keys: CriteriaKey[] = [
    "technical",
    "problemSolving",
    "practicalExperience",
    "communication",
    "attitude",
  ];

  const criteria: CriterionEvaluation[] = keys.map((key) => {
    const item = aiOutput.criteriaScores[key];
    return {
      key,
      label: CRITERIA_LABELS[key],
      weight: weights[key],
      score: Math.round(item.score),
      comment: item.comment,
    };
  });

  const weightedSum = criteria.reduce(
    (sum, item) => sum + (item.score * item.weight) / 100,
    0
  );
  const totalScore = Math.round(weightedSum);

  return {
    totalScore,
    readiness: getReadinessLevel(totalScore),
    summary: aiOutput.summary,
    criteria,
    strengths: aiOutput.strengths,
    weaknesses: aiOutput.weaknesses,
    recommendations: aiOutput.recommendations,
    questionResults: aiOutput.questionResults,
  };
}
