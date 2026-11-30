import { config } from "dotenv";
import { GoogleGenAI } from "@google/genai";

// Nạp biến môi trường từ .env.local khi chạy script độc lập ngoài Next.js
config({ path: ".env.local" });

async function main() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      "Thiếu biến môi trường GEMINI_API_KEY trong file .env.local."
    );
  }

  const ai = new GoogleGenAI({ apiKey });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: "Xin chào, trả lời trong 1 câu",
    });

    console.log("Phản hồi từ Gemini:");
    console.log(response.text);
  } catch (error) {
    console.error("Lỗi khi gọi Gemini API:", error);
    process.exitCode = 1;
  }
}

main();
