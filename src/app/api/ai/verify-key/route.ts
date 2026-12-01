import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyGeminiApiKey } from "@/lib/ai/gemini";
import { checkRateLimit } from "@/lib/rate-limit";

const verifyKeySchema = z.object({
  apiKey: z
    .string()
    .trim()
    .min(10, "API Key quá ngắn hoặc không hợp lệ.")
    .max(256, "API Key vượt quá độ dài cho phép."),
});

export async function POST(request: Request) {
  try {
    const rateLimitResponse = checkRateLimit(request, {
      keyPrefix: "verify-gemini-key",
      limit: 10,
      windowMs: 60_000,
    });
    if (rateLimitResponse) return rateLimitResponse;

    const body: unknown = await request.json();
    const parsed = verifyKeySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "API Key không hợp lệ." },
        { status: 400 }
      );
    }

    await verifyGeminiApiKey(parsed.data.apiKey);

    return NextResponse.json({ valid: true });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Không thể xác minh Gemini API Key.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
