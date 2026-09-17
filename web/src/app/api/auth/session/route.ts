import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ACCESS_TOKEN_KEY } from "@/features/auth/utils/cookies";

export async function GET() {
  const cookieStore = await cookies();
  const access = cookieStore.get(ACCESS_TOKEN_KEY)?.value;

  if (!access) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 },
    );
  }

  try {
    const backendBase = (
      process.env.BACKEND_API_URL || "http://localhost:3000"
    ).replace(/\/+$/, "");

    const upstream = await fetch(`${backendBase}/auth/me`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${access}`,
      },
      cache: "no-store",
    });

    const payload = await upstream.json();

    if (!upstream.ok) {
      return NextResponse.json(
        { success: false, message: payload.message || "Session expired" },
        { status: upstream.status },
      );
    }

    return NextResponse.json({
      success: true,
      user: payload.user ?? payload,
    });
  } catch (error) {
    console.error("Session route handler error:", error);
    return NextResponse.json(
      { success: false, message: "Authentication service unavailable" },
      { status: 500 },
    );
  }
}
