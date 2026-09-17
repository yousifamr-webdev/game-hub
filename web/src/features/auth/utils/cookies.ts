import { NextResponse } from "next/server";
import { ResponseCookie } from "next/dist/compiled/@edge-runtime/cookies";

export const ACCESS_TOKEN_KEY = "access_token";
export const REFRESH_TOKEN_KEY = "refresh_token";

const IS_PRODUCTION = process.env.NODE_ENV === "production";

export const TOKEN_EXPIRIES = {
  ACCESS: 15 * 60, // 15 minutes
  REFRESH: 7 * 24 * 60 * 60, // 7 days
} as const;

const BASE_COOKIE_OPTIONS: Partial<ResponseCookie> = {
  httpOnly: true,
  sameSite: "lax",
  secure: IS_PRODUCTION,
  path: "/",
};

export function setAuthCookies(
  response: NextResponse,
  tokens: { access_token?: string; refresh_token?: string },
) {
  if (tokens.access_token) {
    response.cookies.set(ACCESS_TOKEN_KEY, tokens.access_token, {
      ...BASE_COOKIE_OPTIONS,
      maxAge: TOKEN_EXPIRIES.ACCESS,
    });
  }

  if (tokens.refresh_token) {
    response.cookies.set(REFRESH_TOKEN_KEY, tokens.refresh_token, {
      ...BASE_COOKIE_OPTIONS,
      maxAge: TOKEN_EXPIRIES.REFRESH,
    });
  }

  return response;
}

export function clearAuthCookies(response: NextResponse) {
  response.cookies.set(ACCESS_TOKEN_KEY, "", {
    ...BASE_COOKIE_OPTIONS,
    maxAge: 0,
  });

  response.cookies.set(REFRESH_TOKEN_KEY, "", {
    ...BASE_COOKIE_OPTIONS,
    maxAge: 0,
  });

  return response;
}
