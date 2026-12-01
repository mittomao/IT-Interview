import { z } from "zod";

export const interviewModeSchema = z.enum(["mock", "practice"]);

export const interviewRoleSchema = z.enum([
  "Frontend",
  "Backend",
  "Fullstack",
  "Mobile",
  "QA / Tester",
  "DevOps",
]);

export const interviewLevelSchema = z.enum([
  "Intern / Fresher",
  "Junior",
  "Middle",
  "Senior",
]);

export const interviewRoundSchema = z.union([
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
  z.literal(5),
]);

export const difficultyLevelSchema = z.enum(["easy", "medium", "hard"]);

export const difficultyActionSchema = z.enum([
  "increase",
  "decrease",
  "probe",
  "maintain",
]);

export const codeLanguageSchema = z.enum([
  "typescript",
  "javascript",
  "python",
  "java",
  "sql",
  "go",
]);

export const interviewConfigSchema = z.object({
  mode: interviewModeSchema,
  role: interviewRoleSchema,
  level: interviewLevelSchema,
  jobDescription: z.string().trim().max(8000).optional(),
  cvSummary: z.string().trim().max(8000).optional(),
});

export const transcriptItemSchema = z.object({
  sender: z.enum(["leader", "candidate"]),
  round: interviewRoundSchema,
  content: z.string().trim().min(1),
  codeSnippet: z.string().max(15000).nullable().optional(),
  codeLanguage: codeLanguageSchema.nullable().optional(),
});

export const createInterviewSchema = z.object({
  config: interviewConfigSchema,
  focusWeaknesses: z.array(z.string().trim().min(1)).max(10).optional(),
});

export const chatRequestSchema = z.object({
  interviewId: z.string().trim().min(1).optional(),
  config: interviewConfigSchema,
  currentRound: interviewRoundSchema,
  currentDifficulty: difficultyLevelSchema,
  focusWeaknesses: z.array(z.string().trim().min(1)).max(10).optional(),
  messages: z.array(transcriptItemSchema).max(60),
});

export const answerAssessmentSchema = z.enum([
  "correct",
  "partial",
  "incorrect",
]);

export const leaderTurnResponseSchema = z.object({
  message: z.string().trim().min(1),
  currentRound: interviewRoundSchema,
  difficulty: difficultyLevelSchema,
  difficultyAction: difficultyActionSchema,
  answerAssessment: answerAssessmentSchema.nullable(),
  hint: z.string().nullable(),
  turnFeedback: z.string().nullable(),
  sampleAnswer: z.string().nullable(),
  isCompleted: z.boolean(),
});

export const evaluateRequestSchema = z.object({
  interviewId: z.string().trim().min(1).optional(),
  config: interviewConfigSchema,
  messages: z
    .array(transcriptItemSchema)
    .min(1, "Cần ít nhất một lượt hội thoại để đánh giá."),
  endedEarly: z.boolean().optional().default(false),
});

export const evaluatorAiOutputSchema = z.object({
  summary: z.string().trim().min(1),
  criteriaScores: z.object({
    technical: z.object({
      score: z.number().min(0).max(100),
      comment: z.string().trim().min(1),
    }),
    problemSolving: z.object({
      score: z.number().min(0).max(100),
      comment: z.string().trim().min(1),
    }),
    practicalExperience: z.object({
      score: z.number().min(0).max(100),
      comment: z.string().trim().min(1),
    }),
    communication: z.object({
      score: z.number().min(0).max(100),
      comment: z.string().trim().min(1),
    }),
    attitude: z.object({
      score: z.number().min(0).max(100),
      comment: z.string().trim().min(1),
    }),
  }),
  strengths: z.array(z.string().trim().min(1)).min(1),
  weaknesses: z.array(z.string().trim().min(1)).min(1),
  recommendations: z.array(z.string().trim().min(1)).min(1),
  questionResults: z.array(
    z.object({
      round: interviewRoundSchema,
      questionSummary: z.string().trim().min(1),
      candidateAnswerSummary: z.string().trim().min(1),
      score: z.number().min(0).max(100),
      feedback: z.string().trim().min(1),
      sampleAnswer: z.string().trim().min(1),
    })
  ),
});

export type EvaluatorAiOutput = z.infer<typeof evaluatorAiOutputSchema>;
