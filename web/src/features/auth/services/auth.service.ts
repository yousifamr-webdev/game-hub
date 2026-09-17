import { api } from "@/lib/api/client";
import type {
  AuthResponse,
  IUser,
  LoginCredentials,
  ResetPasswordPayload,
  SignUpPayload,
  VerifyEmailPayload,
  VerifyPasswordOtpPayload,
} from "@/types/auth.types";

export class AuthService {
  static async login(credentials: LoginCredentials) {
    return api.post<AuthResponse>("/api/auth/login", { json: credentials });
  }

  static async signup(payload: SignUpPayload) {
    return api.post<AuthResponse>("/api/auth/signup", { json: payload });
  }

  static async googleAuth(idToken: string) {
    return api.post<AuthResponse>("/api/auth/google", { json: { idToken } });
  }

  static async refresh() {
    return api.post<AuthResponse>("/api/auth/refresh");
  }

  static async logout() {
    return api.post<AuthResponse>("/api/auth/logout");
  }

  static async session() {
    return api.get<{ user: IUser }>("/api/auth/session");
  }

  // --- Email Verification ---
  static async verifyEmail(payload: VerifyEmailPayload) {
    return api.post<{ msg: string }>("/api/auth/verify-email", {
      json: payload,
    });
  }

  static async resendEmailOtp(email?: string) {
    return api.post<{ msg: string; email?: string }>(
      "/api/auth/resend-email-otp",
      { json: email ? { email } : {} },
    );
  }

  // --- Password Recovery ---
  static async forgotPassword(email: string) {
    return api.post<{ msg: string }>("/api/auth/forgot-password", {
      json: { email },
    });
  }

  static async verifyPasswordOtp(payload: VerifyPasswordOtpPayload) {
    return api.post<{ msg: string }>("/api/auth/verify-password-otp", {
      json: payload,
    });
  }

  static async resendPasswordOtp(email: string) {
    return api.post<{ msg: string }>("/api/auth/resend-password-otp", {
      json: { email },
    });
  }

  static async resetPassword(payload: ResetPasswordPayload) {
    return api.post<{ msg: string }>("/api/auth/reset-password", {
      json: payload,
    });
  }
}
