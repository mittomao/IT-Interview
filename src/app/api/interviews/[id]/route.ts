import { NextResponse } from "next/server";
import { getExistingGuestUser } from "@/lib/db/session";
import {
  deleteInterviewForUser,
  getInterviewDetailForUser,
} from "@/lib/db/interview";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const user = await getExistingGuestUser();
    if (!user) {
      return NextResponse.json(
        { error: "Không tìm thấy phiên người dùng." },
        { status: 404 }
      );
    }

    const interview = await getInterviewDetailForUser(id, user.id);
    if (!interview) {
      return NextResponse.json(
        { error: "Không tìm thấy buổi phỏng vấn." },
        { status: 404 }
      );
    }

    return NextResponse.json({ interview });
  } catch (error) {
    console.error("[GET /api/interviews/[id]] Lỗi tải chi tiết:", error);
    return NextResponse.json(
      { error: "Không thể tải chi tiết buổi phỏng vấn." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const user = await getExistingGuestUser();
    if (!user) {
      return NextResponse.json(
        { error: "Không tìm thấy phiên người dùng." },
        { status: 404 }
      );
    }

    const deleted = await deleteInterviewForUser(id, user.id);
    if (!deleted) {
      return NextResponse.json(
        { error: "Không tìm thấy buổi phỏng vấn để xóa." },
        { status: 404 }
      );
    }

    return NextResponse.json({ status: "deleted" });
  } catch (error) {
    console.error("[DELETE /api/interviews/[id]] Lỗi xóa buổi:", error);
    return NextResponse.json(
      { error: "Không thể xóa buổi phỏng vấn." },
      { status: 500 }
    );
  }
}
