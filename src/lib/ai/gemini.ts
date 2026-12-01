import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { getEnv } from "@/lib/env";

// Danh sách model ưu tiên theo độ ổn định và tốc độ; tự động fallback nếu model bị quá tải (503/429/504)
const MODEL_CANDIDATES = [
  "gemini-3.5-flash",
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
] as const;

const REQUEST_TIMEOUT_MS = 45000;

function createGeminiClient(): GoogleGenAI {
  const { GEMINI_API_KEY } = getEnv();
  return new GoogleGenAI({
    apiKey: GEMINI_API_KEY,
    httpOptions: { timeout: REQUEST_TIMEOUT_MS },
  });
}

function isRetryableModelError(error: unknown): boolean {
  const text = error instanceof Error ? error.message : String(error);
  return (
    text.includes("503") ||
    text.includes("UNAVAILABLE") ||
    text.includes("504") ||
    text.includes("DEADLINE_EXCEEDED") ||
    text.includes("429") ||
    text.includes("RESOURCE_EXHAUSTED") ||
    text.includes("404") ||
    text.includes("NOT_FOUND") ||
    text.toLowerCase().includes("timeout") ||
    text.toLowerCase().includes("aborted")
  );
}

/**
 * Loại bỏ cặp ```json ... ``` nếu model trả về kèm markdown code fence.
 */
function stripCodeFence(rawText: string): string {
  const trimmed = rawText.trim();
  const match = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return match ? match[1].trim() : trimmed;
}

interface GenerateJsonOptions<T extends z.ZodTypeAny> {
  systemInstruction: string;
  userPrompt: string;
  schema: T;
  temperature?: number;
}

/**
 * Gọi Gemini API phía server ở chế độ JSON và validate kết quả bằng Zod.
 * Tự động chuyển sang model dự phòng nếu model hiện tại quá tải hoặc timeout.
 */
export async function generateStructuredJson<T extends z.ZodTypeAny>({
  systemInstruction,
  userPrompt,
  schema,
  temperature = 0.4,
}: GenerateJsonOptions<T>): Promise<z.infer<T>> {
  const ai = createGeminiClient();

  let responseText: string | undefined;
  let lastError: unknown;

  for (let i = 0; i < MODEL_CANDIDATES.length; i++) {
    const model = MODEL_CANDIDATES[i];
    try {
      const response = await ai.models.generateContent({
        model,
        contents: userPrompt,
        config: {
          systemInstruction,
          temperature,
          responseMimeType: "application/json",
        },
      });
      responseText = response.text;
      break;
    } catch (error) {
      lastError = error;
      const hasFallback = i < MODEL_CANDIDATES.length - 1;
      if (isRetryableModelError(error) && hasFallback) {
        console.warn(
          `[Gemini] Model ${model} gặp lỗi tạm thời, chuyển sang model dự phòng...`
        );
        continue;
      }

      if (isRetryableModelError(error)) {
        throw new Error(
          "Hệ thống AI phản hồi chậm hoặc đang quá tải tạm thời. Vui lòng thử lại sau vài giây."
        );
      }
      throw error;
    }
  }

  if (!responseText) {
    if (lastError) throw lastError;
    throw new Error("AI không trả về nội dung.");
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(stripCodeFence(responseText));
  } catch {
    throw new Error("AI trả về chuỗi không phải JSON hợp lệ.");
  }

  const validated = schema.safeParse(parsedJson);
  if (!validated.success) {
    const details = validated.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(`Dữ liệu JSON từ AI không đúng cấu trúc: ${details}`);
  }

  return validated.data;
}
