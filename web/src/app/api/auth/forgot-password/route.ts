import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const backendBase = (
      process.env.BACKEND_API_URL || "http://localhost:3000"
    ).replace(/\/+$/, "");

    const upstream = await fetch(`${backendBase}/auth/forgot-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const payload = await upstream.json();
    if (!upstream.ok) {
      return NextResponse.json(
        { success: false, message: payload.message || "Request failed" },
        { status: upstream.status },
      );
    }

    return NextResponse.json(
      { success: true, message: payload.msg },
      { status: 200 },
    );
  } catch {
    return NextResponse.json(
      { success: false, message: "Unable to send reset email" },
      { status: 500 },
    );
  }
}
