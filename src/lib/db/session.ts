import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import type { User } from "@prisma/client";
import { getPrisma } from "@/lib/prisma";

export const GUEST_COOKIE_NAME = "it_interview_guest";
const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

/**
 * Tìm User hiện có theo guest cookie (không tự tạo mới).
 */
export async function getExistingGuestUser(): Promise<User | null> {
  const cookieStore = await cookies();
  const guestToken = cookieStore.get(GUEST_COOKIE_NAME)?.value?.trim();
  if (!guestToken) return null;

  const prisma = getPrisma();
  return prisma.user.findUnique({
    where: { guestToken },
  });
}

/**
 * Lấy User theo guest cookie hoặc tự động tạo bản ghi User mới nếu chưa có.
 * Trả về guestTokenToSet khi cần gắn cookie mới vào NextResponse.
 */
export async function getOrCreateGuestUser(): Promise<{
  user: User;
  guestTokenToSet: string | null;
}> {
  const prisma = getPrisma();
  const cookieStore = await cookies();
  const existingToken = cookieStore.get(GUEST_COOKIE_NAME)?.value?.trim();

  if (existingToken) {
    const existingUser = await prisma.user.findUnique({
      where: { guestToken: existingToken },
    });
    if (existingUser) {
      return { user: existingUser, guestTokenToSet: null };
    }
  }

  const newToken = crypto.randomUUID();
  const user = await prisma.user.create({
    data: { guestToken: newToken },
  });

  return { user, guestTokenToSet: newToken };
}

export function attachGuestCookie(
  response: NextResponse,
  guestToken: string | null
): NextResponse {
  if (!guestToken) return response;

  response.cookies.set(GUEST_COOKIE_NAME, guestToken, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: ONE_YEAR_SECONDS,
    secure: process.env.NODE_ENV === "production",
  });

  return response;
}
