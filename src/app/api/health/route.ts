import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";

export async function GET() {
  try {
    const prisma = getPrisma();
    // Truy vấn model tạm HealthCheck để xác minh kết nối PostgreSQL hoạt động
    await prisma.healthCheck.findFirst();

    return NextResponse.json({
      status: "ok",
      database: "connected",
    });
  } catch (error) {
    console.error("[GET /api/health] Lỗi kiểm tra sức khỏe hệ thống:", error);

    return NextResponse.json(
      {
        status: "error",
        message: "Không thể kết nối tới cơ sở dữ liệu.",
      },
      { status: 500 }
    );
  }
}
