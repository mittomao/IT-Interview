import { NextResponse } from "next/server";
import { z } from "zod";
import { getPrisma } from "@/lib/prisma";
import { attachGuestCookie } from "@/lib/db/session";
import { checkRateLimit } from "@/lib/rate-limit";

const recoverSchema = z.object({
  recoveryCode: z
    .string()
    .trim()
    .min(8, "Mã khôi phục phiên không hợp lệ.")
    .max(128),
});

export async function POST(request: Request) {
  try {
    const rateLimitResponse = checkRateLimit(request, {
      keyPrefix: "session-recover",
      limit: 10,
      windowMs: 60_000,
    });
    if (rateLimitResponse) return rateLimitResponse;

    const body: unknown = await request.json();
    const parsed = recoverSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Mã khôi phục phiên không hợp lệ." },
        { status: 400 }
      );
    }

    const prisma = getPrisma();
    const existingUser = await prisma.user.findUnique({
      where: { guestToken: parsed.data.recoveryCode },
      select: { id: true, guestToken: true },
    });

    if (!existingUser) {
      return NextResponse.json(
        { error: "Không tìm thấy dữ liệu ứng với mã khôi phục này." },
        { status: 404 }
      );
    }

    const response = NextResponse.json({
      status: "ok",
      recoveryCode: existingUser.guestToken,
    });
    return attachGuestCookie(response, existingUser.guestToken);
  } catch (error) {
    console.error("[POST /api/session/recover] Lỗi khôi phục phiên:", error);
    return NextResponse.json(
      { error: "Không thể khôi phục phiên làm việc." },
      { status: 500 }
    );
  }
}
