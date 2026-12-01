import { NextResponse } from "next/server";
import {
  chatRequestSchema,
  leaderTurnResponseSchema,
} from "@/lib/validators/interview";
import { generateStructuredJson } from "@/lib/ai/gemini";
import { extractUserGeminiKey } from "@/lib/ai/request-key";
import {
  buildLeaderSystemPrompt,
  buildLeaderUserPrompt,
} from "@/lib/ai/prompts";
import { attachGuestCookie, getOrCreateGuestUser } from "@/lib/db/session";
import { appendTurnMessages } from "@/lib/db/interview";
import { checkRateLimit } from "@/lib/rate-limit";

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const rateLimitResponse = checkRateLimit(request, {
      keyPrefix: "interview-chat",
      limit: 20,
      windowMs: 60_000,
    });
    if (rateLimitResponse) return rateLimitResponse;

    const body: unknown = await request.json();
    const parsed = chatRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dữ liệu yêu cầu không hợp lệ." },
        { status: 400 }
      );
    }

    const {
      interviewId,
      config,
      currentRound,
      currentDifficulty,
      focusWeaknesses,
      messages,
    } = parsed.data;

    const systemInstruction = buildLeaderSystemPrompt(
      config,
      currentRound,
      currentDifficulty,
      focusWeaknesses
    );
    const userPrompt = buildLeaderUserPrompt(messages);

    const userApiKey = extractUserGeminiKey(request);

    const aiResult = await generateStructuredJson({
      systemInstruction,
      userPrompt,
      schema: leaderTurnResponseSchema,
      temperature: 0.5,
      apiKey: userApiKey,
    });

    // Bảo đảm chế độ Mock Interview không bao giờ trả đánh giá, gợi ý hay đáp án mẫu về client
    const sanitizedResult =
      config.mode === "mock"
        ? {
            ...aiResult,
            answerAssessment: null,
            hint: null,
            turnFeedback: null,
            sampleAnswer: null,
          }
        : aiResult;

    let guestTokenToSet: string | null = null;
    if (interviewId) {
      const session = await getOrCreateGuestUser();
      guestTokenToSet = session.guestTokenToSet;

      const lastMessage = messages[messages.length - 1];
      const candidateMessage =
        lastMessage && lastMessage.sender === "candidate"
          ? {
              round: lastMessage.round,
              content: lastMessage.content,
              codeSnippet: lastMessage.codeSnippet ?? null,
              codeLanguage: lastMessage.codeLanguage ?? null,
            }
          : undefined;

      await appendTurnMessages({
        interviewId,
        userId: session.user.id,
        candidateMessage,
        leaderTurn: sanitizedResult,
      });
    }

    const response = NextResponse.json(sanitizedResult);
    return attachGuestCookie(response, guestTokenToSet);
  } catch (error) {
    console.error("[POST /api/interview/chat] Lỗi xử lý lượt phỏng vấn:", error);
    const message =
      error instanceof Error
        ? error.message
        : "Không thể kết nối tới AI Tech Leader.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
