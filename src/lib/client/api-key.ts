const STORAGE_KEY = "it_interview_gemini_key";
const HEADER_NAME = "x-gemini-api-key";

export function getStoredGeminiKey(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const val = window.localStorage.getItem(STORAGE_KEY)?.trim();
    return val && val.length > 0 ? val : null;
  } catch {
    return null;
  }
}

export function setStoredGeminiKey(apiKey: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, apiKey.trim());
  } catch {
    // Bỏ qua nếu localStorage bị chặn
  }
}

export function clearStoredGeminiKey(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Bỏ qua lỗi storage
  }
}

export function maskGeminiKey(apiKey: string): string {
  if (apiKey.length <= 10) return "****";
  return `${apiKey.slice(0, 6)}...${apiKey.slice(-4)}`;
}

/**
 * Tạo headers bổ sung gửi kèm các request AI nếu người dùng đã lưu API key cá nhân.
 */
export function buildAiHeaders(): Record<string, string> {
  const key = getStoredGeminiKey();
  if (!key) return {};
  return { [HEADER_NAME]: key };
}
