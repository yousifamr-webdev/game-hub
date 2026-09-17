import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  REFRESH_TOKEN_KEY,
  setAuthCookies,
  clearAuthCookies,
} from "@/features/auth/utils/cookies";

export async function POST() {
  const cookieStore = await cookies();
  const refresh = cookieStore.get(REFRESH_TOKEN_KEY)?.value;

  if (!refresh) {
    const errorResponse = NextResponse.json(
      { success: false, message: "Missing refresh token" },
      { status: 401 },
    );
    return clearAuthCookies(errorResponse);
  }

  try {
    const backendBase = (
      process.env.BACKEND_API_URL || "http://localhost:3000"
    ).replace(/\/+$/, "");

    const upstream = await fetch(`${backendBase}/auth/refresh-token`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken: refresh }),
    });

    const payload = await upstream.json();

    if (!upstream.ok) {
      const errorResponse = NextResponse.json(
        { success: false, message: payload.message || "Refresh failed" },
        { status: 401 },
      );
      return clearAuthCookies(errorResponse);
    }

    const response = NextResponse.json({ success: true }, { status: 200 });
    return setAuthCookies(response, payload);
  } catch {
    const errorResponse = NextResponse.json(
      { success: false, message: "Refresh failed" },
      { status: 401 },
    );
    return clearAuthCookies(errorResponse);
  }
}
