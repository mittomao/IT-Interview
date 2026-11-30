import { NextResponse } from "next/server";
import {
  evaluateRequestSchema,
  evaluatorAiOutputSchema,
} from "@/lib/validators/interview";
import { generateStructuredJson } from "@/lib/ai/gemini";
import {
  buildEvaluatorSystemPrompt,
  buildEvaluatorUserPrompt,
} from "@/lib/ai/prompts";
import { buildEvaluationReport } from "@/lib/scoring/rubric";

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = evaluateRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dữ liệu transcript không hợp lệ để chấm điểm." },
        { status: 400 }
      );
    }

    const { config, messages, endedEarly } = parsed.data;

    const systemInstruction = buildEvaluatorSystemPrompt(config, endedEarly);
    const userPrompt = buildEvaluatorUserPrompt(messages);

    const aiOutput = await generateStructuredJson({
      systemInstruction,
      userPrompt,
      schema: evaluatorAiOutputSchema,
      temperature: 0.2,
    });

    const report = buildEvaluationReport(config.level, aiOutput);

    return NextResponse.json(report);
  } catch (error) {
    console.error("[POST /api/interview/evaluate] Lỗi chấm điểm:", error);
    const message =
      error instanceof Error
        ? error.message
        : "Không thể hoàn tất chấm điểm buổi phỏng vấn.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
