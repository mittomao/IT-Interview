import type { Prisma } from "@prisma/client";
import { getPrisma } from "@/lib/prisma";
import type {
  DifficultyLevel,
  EvaluationReport,
  InterviewConfig,
  InterviewRound,
  LeaderTurnResponse,
} from "@/types/interview";

export async function createInterviewSession(
  userId: string,
  config: InterviewConfig,
  focusWeaknesses?: string[]
) {
  const prisma = getPrisma();
  return prisma.interview.create({
    data: {
      userId,
      mode: config.mode,
      role: config.role,
      level: config.level,
      currentRound: 1,
      difficulty: "medium",
      status: "in_progress",
      jobDescription: config.jobDescription || null,
      cvSummary: config.cvSummary || null,
      focusWeaknesses:
        focusWeaknesses && focusWeaknesses.length > 0
          ? (focusWeaknesses as Prisma.InputJsonValue)
          : undefined,
    },
  });
}

export async function getInterviewDetailForUser(
  interviewId: string,
  userId: string
) {
  const prisma = getPrisma();
  return prisma.interview.findFirst({
    where: {
      id: interviewId,
      userId,
    },
    include: {
      messages: {
        orderBy: { createdAt: "asc" },
      },
      questionResults: {
        orderBy: [{ round: "asc" }, { createdAt: "asc" }],
      },
      report: true,
    },
  });
}

export async function listUserInterviews(userId: string) {
  const prisma = getPrisma();
  return prisma.interview.findMany({
    where: { userId },
    orderBy: { startedAt: "desc" },
    include: {
      report: true,
      _count: {
        select: { messages: true },
      },
    },
  });
}

export async function appendTurnMessages(params: {
  interviewId: string;
  userId: string;
  candidateMessage?: {
    round: InterviewRound;
    content: string;
    codeSnippet?: string | null;
    codeLanguage?: string | null;
  };
  leaderTurn: LeaderTurnResponse;
}) {
  const prisma = getPrisma();
  const { interviewId, userId, candidateMessage, leaderTurn } = params;

  const existing = await prisma.interview.findFirst({
    where: { id: interviewId, userId },
    select: { id: true },
  });
  if (!existing) {
    throw new Error("Không tìm thấy buổi phỏng vấn hợp lệ.");
  }

  return prisma.$transaction(async (tx) => {
    if (candidateMessage) {
      await tx.message.create({
        data: {
          interviewId,
          sender: "candidate",
          round: candidateMessage.round,
          content: candidateMessage.content,
          codeSnippet: candidateMessage.codeSnippet ?? null,
          codeLanguage: candidateMessage.codeLanguage ?? null,
        },
      });
    }

    await tx.message.create({
      data: {
        interviewId,
        sender: "leader",
        round: leaderTurn.currentRound,
        content: leaderTurn.message,
        answerAssessment: leaderTurn.answerAssessment,
        hint: leaderTurn.hint,
        turnFeedback: leaderTurn.turnFeedback,
        sampleAnswer: leaderTurn.sampleAnswer,
      },
    });

    return tx.interview.update({
      where: { id: interviewId },
      data: {
        currentRound: leaderTurn.currentRound,
        difficulty: leaderTurn.difficulty as DifficultyLevel,
      },
    });
  });
}

export async function saveEvaluationResult(params: {
  interviewId: string;
  userId: string;
  report: EvaluationReport;
}) {
  const prisma = getPrisma();
  const { interviewId, userId, report } = params;

  const existing = await prisma.interview.findFirst({
    where: { id: interviewId, userId },
    select: { id: true },
  });
  if (!existing) {
    throw new Error("Không tìm thấy buổi phỏng vấn hợp lệ để lưu báo cáo.");
  }

  return prisma.$transaction(async (tx) => {
    // Xóa báo cáo/kết quả cũ nếu người dùng chấm lại từ phiên in_progress
    await tx.questionResult.deleteMany({ where: { interviewId } });
    await tx.report.deleteMany({ where: { interviewId } });

    if (report.questionResults.length > 0) {
      await tx.questionResult.createMany({
        data: report.questionResults.map((item) => ({
          interviewId,
          round: item.round,
          questionSummary: item.questionSummary,
          candidateAnswerSummary: item.candidateAnswerSummary,
          score: Math.round(item.score),
          feedback: item.feedback,
          sampleAnswer: item.sampleAnswer,
        })),
      });
    }

    await tx.report.create({
      data: {
        interviewId,
        totalScore: report.totalScore,
        readiness: report.readiness,
        summary: report.summary,
        criteriaScores: report.criteria as unknown as Prisma.InputJsonValue,
        strengths: report.strengths as Prisma.InputJsonValue,
        weaknesses: report.weaknesses as Prisma.InputJsonValue,
        recommendations: report.recommendations as Prisma.InputJsonValue,
      },
    });

    return tx.interview.update({
      where: { id: interviewId },
      data: {
        status: "completed",
        endedAt: new Date(),
      },
    });
  });
}

export async function deleteInterviewForUser(
  interviewId: string,
  userId: string
) {
  const prisma = getPrisma();
  const result = await prisma.interview.deleteMany({
    where: {
      id: interviewId,
      userId,
    },
  });
  return result.count > 0;
}
