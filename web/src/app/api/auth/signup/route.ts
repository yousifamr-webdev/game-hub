import { NextRequest, NextResponse } from "next/server";
import { setAuthCookies } from "@/features/auth/utils/cookies";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const backendBase = (
      process.env.BACKEND_API_URL || "http://localhost:3000"
    ).replace(/\/+$/, "");

    const upstream = await fetch(`${backendBase}/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const payload = await upstream.json();
    if (!upstream.ok) {
      return NextResponse.json(
        { success: false, message: payload.message || "Signup failed" },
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
      { success: false, message: "Unable to create account" },
      { status: 500 },
    );
  }
}
