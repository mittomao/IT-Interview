export const GEMINI_KEY_HEADER = "x-gemini-api-key";

/**
 * Đọc Gemini API Key do người dùng gửi từ header request (nếu có).
 * Không bao giờ log giá trị trả về của hàm này.
 */
export function extractUserGeminiKey(request: Request): string | undefined {
  const raw = request.headers.get(GEMINI_KEY_HEADER)?.trim();
  if (!raw || raw.length < 10 || raw.length > 256) {
    return undefined;
  }
  return raw;
}
