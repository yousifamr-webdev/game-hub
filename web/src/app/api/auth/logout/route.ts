import { NextRequest, NextResponse } from "next/server";
import {
  ACCESS_TOKEN_KEY,
  REFRESH_TOKEN_KEY,
  clearAuthCookies,
} from "@/features/auth/utils/cookies";

export async function POST(request: NextRequest) {
  const backendBase = (
    process.env.BACKEND_API_URL || "http://localhost:3000"
  ).replace(/\/+$/, "");
  const accessToken = request.cookies.get(ACCESS_TOKEN_KEY)?.value;
  const refreshToken = request.cookies.get(REFRESH_TOKEN_KEY)?.value;

  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (accessToken) headers["Authorization"] = `Bearer ${accessToken}`;

    await fetch(`${backendBase}/auth/logout`, {
      method: "POST",
      headers,
      body: JSON.stringify({ refreshToken }),
    });
  } catch (error) {
    console.error("Backend logout error:", error);
  }

  const response = NextResponse.json({ success: true }, { status: 200 });
  return clearAuthCookies(response);
}
