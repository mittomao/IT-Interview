import { NextResponse } from "next/server";
import { createInterviewSchema } from "@/lib/validators/interview";
import {
  attachGuestCookie,
  getExistingGuestUser,
  getOrCreateGuestUser,
} from "@/lib/db/session";
import {
  createInterviewSession,
  listUserInterviews,
} from "@/lib/db/interview";

export async function GET() {
  try {
    const user = await getExistingGuestUser();
    if (!user) {
      return NextResponse.json({ interviews: [] });
    }

    const interviews = await listUserInterviews(user.id);
    return NextResponse.json({ interviews });
  } catch (error) {
    console.error("[GET /api/interviews] Lỗi tải lịch sử:", error);
    return NextResponse.json(
      { error: "Không thể tải danh sách lịch sử phỏng vấn." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = createInterviewSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Thông tin tạo buổi phỏng vấn không hợp lệ." },
        { status: 400 }
      );
    }

    const { user, guestTokenToSet } = await getOrCreateGuestUser();
    const interview = await createInterviewSession(
      user.id,
      parsed.data.config,
      parsed.data.focusWeaknesses
    );

    const response = NextResponse.json({ interview }, { status: 201 });
    return attachGuestCookie(response, guestTokenToSet);
  } catch (error) {
    console.error("[POST /api/interviews] Lỗi tạo buổi phỏng vấn:", error);
    return NextResponse.json(
      { error: "Không thể tạo buổi phỏng vấn mới." },
      { status: 500 }
    );
  }
}
