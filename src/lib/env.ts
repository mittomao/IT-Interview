import { z } from "zod";

// Schema kiểm tra các biến môi trường bắt buộc ở phía server
const databaseUrlSchema = z
  .string()
  .trim()
  .min(1, "Thiếu biến môi trường DATABASE_URL (chuỗi kết nối PostgreSQL).");

const envSchema = z.object({
  DATABASE_URL: databaseUrlSchema,
  GEMINI_API_KEY: z
    .string()
    .trim()
    .min(1, "Thiếu biến môi trường GEMINI_API_KEY (API key của Google Gemini)."),
});

export type ServerEnv = z.infer<typeof envSchema>;

/**
 * Đọc và validate riêng DATABASE_URL bằng Zod.
 * Tách riêng để DB vẫn hoạt động khi deploy chế độ chỉ dùng BYOK (không đặt GEMINI_API_KEY ở server).
 */
export function getDatabaseUrl(): string {
  const parsed = databaseUrlSchema.safeParse(process.env.DATABASE_URL);
  if (!parsed.success) {
    throw new Error(
      `Cấu hình biến môi trường chưa hợp lệ:\n- DATABASE_URL: ${parsed.error.issues[0]?.message ?? "Không hợp lệ."}`
    );
  }
  return parsed.data;
}

/**
 * Đọc và validate biến môi trường từ process.env bằng Zod.
 * Gọi hàm này ở runtime phía server để tránh lỗi khi build khi chưa điền .env.local.
 */
export function getEnv(): ServerEnv {
  const parsed = envSchema.safeParse({
    DATABASE_URL: process.env.DATABASE_URL,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  });

  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `- ${issue.path.join(".")}: ${issue.message}`)
      .join("\n");
    throw new Error(`Cấu hình biến môi trường chưa hợp lệ:\n${details}`);
  }

  return parsed.data;
}

/**
 * Kiểm tra server có cho phép dùng GEMINI_API_KEY mặc định hay bắt buộc BYOK.
 * Mặc định trả về true nếu chưa cấu hình biến ALLOW_DEFAULT_GEMINI_KEY.
 */
export function isDefaultGeminiKeyAllowed(): boolean {
  const raw = process.env.ALLOW_DEFAULT_GEMINI_KEY?.trim().toLowerCase();
  return raw !== "false";
}

/**
 * Đọc GEMINI_API_KEY tùy chọn ở server cho chế độ BYOK linh hoạt.
 * Trả về null nếu server tắt key mặc định hoặc không cấu hình key.
 */
export function getOptionalGeminiApiKey(): string | null {
  if (!isDefaultGeminiKeyAllowed()) {
    return null;
  }
  const value = process.env.GEMINI_API_KEY?.trim();
  return value && value.length > 0 ? value : null;
}
