import { NextResponse } from "next/server";
import {
  evaluateRequestSchema,
  evaluatorAiOutputSchema,
} from "@/lib/validators/interview";
import { generateStructuredJson } from "@/lib/ai/gemini";
import { extractUserGeminiKey } from "@/lib/ai/request-key";
import {
  buildEvaluatorSystemPrompt,
  buildEvaluatorUserPrompt,
} from "@/lib/ai/prompts";
import { buildEvaluationReport } from "@/lib/scoring/rubric";
import { attachGuestCookie, getOrCreateGuestUser } from "@/lib/db/session";
import { saveEvaluationResult } from "@/lib/db/interview";
import { checkRateLimit } from "@/lib/rate-limit";

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const rateLimitResponse = checkRateLimit(request, {
      keyPrefix: "interview-evaluate",
      limit: 10,
      windowMs: 60_000,
    });
    if (rateLimitResponse) return rateLimitResponse;

    const body: unknown = await request.json();
    const parsed = evaluateRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dữ liệu transcript không hợp lệ để chấm điểm." },
        { status: 400 }
      );
    }

    const { interviewId, config, messages, endedEarly } = parsed.data;

    const systemInstruction = buildEvaluatorSystemPrompt(config, endedEarly);
    const userPrompt = buildEvaluatorUserPrompt(messages);

    const userApiKey = extractUserGeminiKey(request);

    const aiOutput = await generateStructuredJson({
      systemInstruction,
      userPrompt,
      schema: evaluatorAiOutputSchema,
      temperature: 0.2,
      apiKey: userApiKey,
    });

    const report = buildEvaluationReport(config.level, aiOutput);

    let guestTokenToSet: string | null = null;
    if (interviewId) {
      const session = await getOrCreateGuestUser();
      guestTokenToSet = session.guestTokenToSet;

      await saveEvaluationResult({
        interviewId,
        userId: session.user.id,
        report,
      });
    }

    const response = NextResponse.json({
      ...report,
      interviewId: interviewId ?? null,
    });
    return attachGuestCookie(response, guestTokenToSet);
  } catch (error) {
    console.error("[POST /api/interview/evaluate] Lỗi chấm điểm:", error);
    const message =
      error instanceof Error
        ? error.message
        : "Không thể hoàn tất chấm điểm buổi phỏng vấn.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
