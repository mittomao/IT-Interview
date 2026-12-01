import { NextResponse } from "next/server";
import { attachGuestCookie, getOrCreateGuestUser } from "@/lib/db/session";

export async function GET() {
  try {
    const { user, guestTokenToSet } = await getOrCreateGuestUser();
    const response = NextResponse.json({
      recoveryCode: user.guestToken,
    });
    return attachGuestCookie(response, guestTokenToSet);
  } catch (error) {
    console.error("[GET /api/session] Lỗi lấy mã phiên:", error);
    return NextResponse.json(
      { error: "Không thể lấy mã khôi phục phiên." },
      { status: 500 }
    );
  }
}
