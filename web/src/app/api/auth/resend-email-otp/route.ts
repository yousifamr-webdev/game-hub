import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { ACCESS_TOKEN_KEY } from "@/features/auth/utils/cookies";

export async function POST(request: NextRequest) {
  const backendBase = (
    process.env.BACKEND_API_URL || "http://localhost:3000"
  ).replace(/\/+$/, "");

  let emailToVerify: string | undefined;

  try {
    const body = await request.json().catch(() => ({}));
    emailToVerify = body?.email;
  } catch {
    // Body is empty
  }

  
  if (!emailToVerify) {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get(ACCESS_TOKEN_KEY)?.value;

    if (accessToken) {
      try {
        const meRes = await fetch(`${backendBase}/auth/me`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        if (meRes.ok) {
          const meData = await meRes.json();
          emailToVerify = meData.user?.email || meData.email;
        }
      } catch (err) {
        console.error("Failed to extract session email:", err);
      }
    }
  }

  if (!emailToVerify) {
    return NextResponse.json(
      { success: false, message: "Email address is required." },
      { status: 400 },
    );
  }

  try {
    const upstream = await fetch(`${backendBase}/auth/resend-email-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: emailToVerify }),
    });

    const payload = await upstream.json();
    if (!upstream.ok) {
      return NextResponse.json(
        {
          success: false,
          message: payload.message || "Failed to send verification code.",
        },
        { status: upstream.status },
      );
    }

    return NextResponse.json(
      { success: true, message: payload.msg, email: emailToVerify },
      { status: 200 },
    );
  } catch {
    return NextResponse.json(
      { success: false, message: "Unable to process verification request." },
      { status: 500 },
    );
  }
}
