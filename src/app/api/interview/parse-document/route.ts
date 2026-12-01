import { NextResponse } from "next/server";
import { extractDocumentSummaryFromPdf } from "@/lib/ai/gemini";
import { extractUserGeminiKey } from "@/lib/ai/request-key";
import { checkRateLimit } from "@/lib/rate-limit";

const MAX_FILE_SIZE_BYTES = 4 * 1024 * 1024;
const MAX_TEXT_LENGTH = 8000;

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const rateLimitResponse = checkRateLimit(request, {
      keyPrefix: "parse-document",
      limit: 8,
      windowMs: 60_000,
    });
    if (rateLimitResponse) return rateLimitResponse;

    const formData = await request.formData();
    const file = formData.get("file");
    const docTypeRaw = formData.get("docType");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Vui lòng chọn một file hợp lệ." },
        { status: 400 }
      );
    }

    const docType = docTypeRaw === "cv" ? "cv" : "jd";

    if (file.size === 0 || file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: "Dung lượng file phải lớn hơn 0 và không vượt quá 4MB." },
        { status: 400 }
      );
    }

    const lowerName = file.name.toLowerCase();
    const isPdf =
      file.type === "application/pdf" || lowerName.endsWith(".pdf");
    const isText =
      file.type.startsWith("text/") ||
      lowerName.endsWith(".txt") ||
      lowerName.endsWith(".md");

    if (!isPdf && !isText) {
      return NextResponse.json(
        { error: "Chỉ hỗ trợ định dạng .pdf, .txt hoặc .md." },
        { status: 400 }
      );
    }

    if (isText) {
      const rawText = (await file.text()).trim().slice(0, MAX_TEXT_LENGTH);
      if (!rawText) {
        return NextResponse.json(
          { error: "File văn bản không có nội dung." },
          { status: 400 }
        );
      }
      return NextResponse.json({ text: rawText });
    }

    const arrayBuffer = await file.arrayBuffer();
    const base64Data = Buffer.from(arrayBuffer).toString("base64");
    const summary = await extractDocumentSummaryFromPdf({
      base64Data,
      docType,
      apiKey: extractUserGeminiKey(request),
    });

    return NextResponse.json({ text: summary.slice(0, MAX_TEXT_LENGTH) });
  } catch (error) {
    console.error("[POST /api/interview/parse-document] Lỗi đọc file:", error);
    const message =
      error instanceof Error
        ? error.message
        : "Không thể trích xuất nội dung từ file.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
