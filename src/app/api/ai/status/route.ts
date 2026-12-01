import { NextResponse, connection } from "next/server";
import {
  getOptionalGeminiApiKey,
  isDefaultGeminiKeyAllowed,
} from "@/lib/env";

export async function GET() {
  await connection();
  const defaultKeyEnabled =
    isDefaultGeminiKeyAllowed() && getOptionalGeminiApiKey() !== null;

  return NextResponse.json({
    defaultKeyEnabled,
  });
}
