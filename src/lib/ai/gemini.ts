import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import {
  getOptionalGeminiApiKey,
  isDefaultGeminiKeyAllowed,
} from "@/lib/env";

// Danh sách model ưu tiên theo độ ổn định và tốc độ; tự động fallback nếu model bị quá tải (503/429/504)
const MODEL_CANDIDATES = [
  "gemini-3.5-flash",
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
] as const;

const REQUEST_TIMEOUT_MS = 45000;

function resolveApiKey(customApiKey?: string): string {
  const trimmedCustom = customApiKey?.trim();
  if (trimmedCustom) return trimmedCustom;

  if (!isDefaultGeminiKeyAllowed()) {
    throw new Error(
      "Hệ thống hiện yêu cầu bạn nhập Gemini API Key cá nhân trong phần cài đặt để sử dụng."
    );
  }

  const serverKey = getOptionalGeminiApiKey();
  if (!serverKey) {
    throw new Error(
      "Chưa có Gemini API Key. Vui lòng nhập API Key cá nhân trong phần cài đặt hoặc cấu hình ở server."
    );
  }
  return serverKey;
}

function createGeminiClient(customApiKey?: string): GoogleGenAI {
  const apiKey = resolveApiKey(customApiKey);
  return new GoogleGenAI({
    apiKey,
    httpOptions: { timeout: REQUEST_TIMEOUT_MS },
  });
}

function isInvalidApiKeyError(error: unknown): boolean {
  const text = error instanceof Error ? error.message : String(error);
  return (
    text.includes("API_KEY_INVALID") ||
    text.includes("API key not valid") ||
    text.includes("PERMISSION_DENIED") ||
    text.includes("UNAUTHENTICATED") ||
    text.includes('"code":401') ||
    text.includes('"code":403')
  );
}

function isRetryableModelError(error: unknown): boolean {
  if (isInvalidApiKeyError(error)) return false;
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
  apiKey?: string;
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
  apiKey,
}: GenerateJsonOptions<T>): Promise<z.infer<T>> {
  const ai = createGeminiClient(apiKey);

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
      if (isInvalidApiKeyError(error)) {
        throw new Error(
          "Gemini API Key không hợp lệ hoặc đã hết quyền truy cập. Vui lòng kiểm tra lại."
        );
      }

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

/**
 * Trích xuất và tóm tắt nội dung JD hoặc CV từ file PDF bằng Gemini multimodal.
 */
export async function extractDocumentSummaryFromPdf(params: {
  base64Data: string;
  docType: "jd" | "cv";
  apiKey?: string;
}): Promise<string> {
  const ai = createGeminiClient(params.apiKey);
  const prompt =
    params.docType === "jd"
      ? "Hãy trích xuất và tóm tắt ngắn gọn các thông tin quan trọng từ bản Mô tả công việc (JD) này bằng tiếng Việt: vị trí, tech stack bắt buộc, kỹ năng ưu tiên, yêu cầu kinh nghiệm và trách nhiệm chính (tối đa 400 từ)."
      : "Hãy trích xuất và tóm tắt ngắn gọn hồ sơ ứng viên (CV) này bằng tiếng Việt: số năm kinh nghiệm, kỹ năng/công nghệ chính, các dự án tiêu biểu và vai trò đã đảm nhiệm (tối đa 400 từ).";

  for (let i = 0; i < MODEL_CANDIDATES.length; i++) {
    const model = MODEL_CANDIDATES[i];
    try {
      const response = await ai.models.generateContent({
        model,
        contents: [
          {
            role: "user",
            parts: [
              { text: prompt },
              {
                inlineData: {
                  mimeType: "application/pdf",
                  data: params.base64Data,
                },
              },
            ],
          },
        ],
        config: { temperature: 0.2 },
      });

      const text = response.text?.trim();
      if (!text) {
        throw new Error("AI không trích xuất được nội dung từ file PDF.");
      }
      return text;
    } catch (error) {
      if (isInvalidApiKeyError(error)) {
        throw new Error(
          "Gemini API Key không hợp lệ hoặc đã hết quyền truy cập. Vui lòng kiểm tra lại."
        );
      }

      const hasFallback = i < MODEL_CANDIDATES.length - 1;
      if (isRetryableModelError(error) && hasFallback) {
        continue;
      }
      if (isRetryableModelError(error)) {
        throw new Error(
          "Hệ thống AI đang quá tải tạm thời khi đọc file PDF. Vui lòng thử lại sau vài giây."
        );
      }
      throw error;
    }
  }

  throw new Error("Không thể xử lý file PDF.");
}

/**
 * Kiểm tra nhanh tính hợp lệ của Gemini API Key người dùng nhập.
 */
export async function verifyGeminiApiKey(apiKey: string): Promise<void> {
  const trimmed = apiKey.trim();
  if (!trimmed) {
    throw new Error("Vui lòng nhập Gemini API Key.");
  }

  const ai = new GoogleGenAI({
    apiKey: trimmed,
    httpOptions: { timeout: 15000 },
  });

  for (let i = 0; i < MODEL_CANDIDATES.length; i++) {
    const model = MODEL_CANDIDATES[i];
    try {
      await ai.models.generateContent({
        model,
        contents: "OK",
      });
      return;
    } catch (error) {
      if (isInvalidApiKeyError(error)) {
        throw new Error(
          "API Key không hợp lệ hoặc không có quyền truy cập Gemini API."
        );
      }
      const hasFallback = i < MODEL_CANDIDATES.length - 1;
      if (isRetryableModelError(error) && hasFallback) {
        continue;
      }
      if (isRetryableModelError(error)) {
        throw new Error(
          "Không thể kết nối kiểm tra key do hệ thống AI đang quá tải tạm thời."
        );
      }
      throw error;
    }
  }
}
