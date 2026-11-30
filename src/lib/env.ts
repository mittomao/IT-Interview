import { z } from "zod";

// Schema kiểm tra các biến môi trường bắt buộc ở phía server
const envSchema = z.object({
  DATABASE_URL: z
    .string()
    .trim()
    .min(1, "Thiếu biến môi trường DATABASE_URL (chuỗi kết nối PostgreSQL)."),
  GEMINI_API_KEY: z
    .string()
    .trim()
    .min(1, "Thiếu biến môi trường GEMINI_API_KEY (API key của Google Gemini)."),
});

export type ServerEnv = z.infer<typeof envSchema>;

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
