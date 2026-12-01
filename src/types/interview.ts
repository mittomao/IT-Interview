export type InterviewMode = "mock" | "practice";

export type InterviewRole =
  | "Frontend"
  | "Backend"
  | "Fullstack"
  | "Mobile"
  | "QA / Tester"
  | "DevOps";

export type InterviewLevel =
  | "Intern / Fresher"
  | "Junior"
  | "Middle"
  | "Senior";

export type InterviewRound = 1 | 2 | 3 | 4 | 5;

export type DifficultyAction =
  | "increase"
  | "decrease"
  | "probe"
  | "maintain";

export type DifficultyLevel = "easy" | "medium" | "hard";

export type AnswerAssessment = "correct" | "partial" | "incorrect";

export type CodeLanguage =
  | "typescript"
  | "javascript"
  | "python"
  | "java"
  | "sql"
  | "go";

export type ReadinessLevel = "Pass" | "Borderline" | "Fail";

export type CriteriaKey =
  | "technical"
  | "problemSolving"
  | "practicalExperience"
  | "communication"
  | "attitude";

export interface InterviewConfig {
  mode: InterviewMode;
  role: InterviewRole;
  level: InterviewLevel;
  jobDescription?: string;
  cvSummary?: string;
}

export interface ChatMessage {
  id: string;
  sender: "leader" | "candidate";
  round: InterviewRound;
  content: string;
  codeSnippet?: string | null;
  codeLanguage?: CodeLanguage | null;
  /** Gợi ý cho câu hỏi của Tech Leader (chỉ dùng ở chế độ Luyện tập) */
  hint?: string | null;
  /** Mức độ chính xác của câu trả lời trước đó (chỉ hiển thị ở chế độ Luyện tập) */
  answerAssessment?: AnswerAssessment | null;
  /** Phản hồi ngắn cho câu trả lời trước đó (chỉ dùng ở chế độ Luyện tập) */
  turnFeedback?: string | null;
  /** Đáp án mẫu tham khảo cho câu trả lời trước đó (chỉ dùng ở chế độ Luyện tập) */
  sampleAnswer?: string | null;
  difficulty?: DifficultyLevel;
}

export interface LeaderTurnResponse {
  message: string;
  currentRound: InterviewRound;
  difficulty: DifficultyLevel;
  difficultyAction: DifficultyAction;
  answerAssessment: AnswerAssessment | null;
  hint: string | null;
  turnFeedback: string | null;
  sampleAnswer: string | null;
  isCompleted: boolean;
}

export interface CriterionEvaluation {
  key: CriteriaKey;
  label: string;
  weight: number;
  score: number;
  comment: string;
}

export interface QuestionEvaluation {
  round: InterviewRound;
  questionSummary: string;
  candidateAnswerSummary: string;
  score: number;
  feedback: string;
  sampleAnswer: string;
}

export interface EvaluationReport {
  totalScore: number;
  readiness: ReadinessLevel;
  summary: string;
  criteria: CriterionEvaluation[];
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  questionResults: QuestionEvaluation[];
}

export const INTERVIEW_ROUNDS: ReadonlyArray<{
  round: InterviewRound;
  title: string;
  description: string;
}> = [
  {
    round: 1,
    title: "Warm-up",
    description: "Giới thiệu bản thân, bối cảnh và dự án tiêu biểu",
  },
  {
    round: 2,
    title: "Kiến thức nền",
    description: "Nền tảng cốt lõi về ngôn ngữ, CTDL, mạng và CSDL",
  },
  {
    round: 3,
    title: "Chuyên sâu",
    description: "Kiến trúc, hiệu năng, bảo mật và quyết định kỹ thuật",
  },
  {
    round: 4,
    title: "Problem Solving",
    description: "Phân tích bài toán, debug và đánh giá trade-off",
  },
  {
    round: 5,
    title: "Soft Skill",
    description: "Giao tiếp, làm việc nhóm và thái độ nghề nghiệp",
  },
];
