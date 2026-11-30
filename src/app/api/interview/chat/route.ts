import { NextResponse } from "next/server";
import {
  chatRequestSchema,
  leaderTurnResponseSchema,
} from "@/lib/validators/interview";
import { generateStructuredJson } from "@/lib/ai/gemini";
import {
  buildLeaderSystemPrompt,
  buildLeaderUserPrompt,
} from "@/lib/ai/prompts";

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = chatRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dữ liệu yêu cầu không hợp lệ." },
        { status: 400 }
      );
    }

    const { config, currentRound, currentDifficulty, messages } = parsed.data;

    const systemInstruction = buildLeaderSystemPrompt(
      config,
      currentRound,
      currentDifficulty
    );
    const userPrompt = buildLeaderUserPrompt(messages);

    const aiResult = await generateStructuredJson({
      systemInstruction,
      userPrompt,
      schema: leaderTurnResponseSchema,
      temperature: 0.5,
    });

    // Bảo đảm chế độ Mock Interview không bao giờ trả gợi ý hay đáp án mẫu về client
    const sanitizedResult =
      config.mode === "mock"
        ? {
            ...aiResult,
            hint: null,
            turnFeedback: null,
            sampleAnswer: null,
          }
        : aiResult;

    return NextResponse.json(sanitizedResult);
  } catch (error) {
    console.error("[POST /api/interview/chat] Lỗi xử lý lượt phỏng vấn:", error);
    const message =
      error instanceof Error
        ? error.message
        : "Không thể kết nối tới AI Tech Leader.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
