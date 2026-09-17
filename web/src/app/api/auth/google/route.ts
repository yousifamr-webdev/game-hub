import { NextRequest, NextResponse } from "next/server";
import { setAuthCookies } from "@/features/auth/utils/cookies";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const backendBase = (
      process.env.BACKEND_API_URL || "http://localhost:3000"
    ).replace(/\/+$/, "");
    const idToken = body.idToken || body.credential;

    if (!idToken) {
      return NextResponse.json(
        { success: false, message: "Missing idToken" },
        { status: 400 },
      );
    }

    const upstream = await fetch(`${backendBase}/auth/google`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
    });

    const payload = await upstream.json();
    if (!upstream.ok) {
      return NextResponse.json(
        { success: false, message: payload.message || "Google auth failed" },
        { status: upstream.status },
      );
    }

    const response = NextResponse.json(
      { success: true, user: payload.user ?? payload },
      { status: 200 },
    );

    return setAuthCookies(response, payload);
  } catch {
    return NextResponse.json(
      { success: false, message: "Unable to authenticate with Google" },
      { status: 500 },
    );
  }
}
