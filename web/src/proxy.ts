// src/proxy.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  ACCESS_TOKEN_KEY,
  REFRESH_TOKEN_KEY,
} from "@/features/auth/utils/cookies";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const accessToken = request.cookies.get(ACCESS_TOKEN_KEY)?.value;
  const refreshToken = request.cookies.get(REFRESH_TOKEN_KEY)?.value;
  const hasSession = Boolean(accessToken || refreshToken);

  // Authenticated users trying to access guest routes -> home
  if (
    pathname.startsWith("/login") ||
    pathname.startsWith("/signup") ||
    pathname.startsWith("/forgot-password")
  ) {
    if (hasSession) {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  // Unauthenticated users trying to access protected routes -> login
  if (pathname.startsWith("/u/")) {
    if (!hasSession) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  return NextResponse.next();
}
