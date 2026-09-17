"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AuthService } from "@/features/auth/services/auth.service";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { AuthCard } from "./AuthCard";

const RequestCodeSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
});

const VerifyOtpSchema = z.object({
  otp: z
    .string()
    .length(6, "Code must be exactly 6 digits.")
    .regex(/^\d{6}$/, "Code must contain digits only."),
});

type RequestCodeInput = z.infer<typeof RequestCodeSchema>;
type VerifyOtpInput = z.infer<typeof VerifyOtpSchema>;

export function VerifyEmailForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryEmail = searchParams.get("email") || "";
  const isExpiredLink = searchParams.get("error") === "expired";
  const [activeEmail, setActiveEmail] = useState(queryEmail);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isResolvingAuth, setIsResolvingAuth] = useState(!queryEmail);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [infoMessage, setInfoMessage] = useState("");
  const autoSentRef = useRef(false);

  // Form 1: Email Lookup / Request Form (Guest flow)
  const emailForm = useForm<RequestCodeInput>({
    resolver: zodResolver(RequestCodeSchema),
    defaultValues: { email: queryEmail },
  });

  // Form 2: OTP Verification Form (Active email target)
  const otpForm = useForm<VerifyOtpInput>({
    resolver: zodResolver(VerifyOtpSchema),
  });

  // Determine auth state on mount
  useEffect(() => {
    if (queryEmail) {
      setActiveEmail(queryEmail);
      setIsResolvingAuth(false);
      return;
    }

    if (autoSentRef.current) return;
    autoSentRef.current = true;

    AuthService.session()
      .then(async (res) => {
        if (res?.user?.email) {
          setIsAuthenticated(true);

          if (res.user.confirmedEmail) {
            router.replace("/");
            return;
          }

          setActiveEmail(res.user.email);
          try {
            await AuthService.resendEmailOtp(res.user.email);
            setInfoMessage(`Verification code sent to ${res.user.email}`);
            setResendCooldown(60);
            router.replace(
              `/verify-email?email=${encodeURIComponent(res.user.email)}`,
            );
          } catch (err) {
            otpForm.setError("root", {
              message:
                err instanceof Error
                  ? err.message
                  : "Failed to dispatch verification code.",
            });
          }
        }
      })
      .catch(() => {
        // Unauthenticated guest: render Step 1
      })
      .finally(() => {
        setIsResolvingAuth(false);
      });
  }, [queryEmail, router, otpForm]);

  // Handle countdown timer for OTP resends
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  // Step 1: Send OTP to provided email
  const onSendCode = async (values: RequestCodeInput) => {
    try {
      await AuthService.resendEmailOtp(values.email);
      setActiveEmail(values.email);
      setInfoMessage(`Verification code sent to ${values.email}`);
      setResendCooldown(60);
      router.push(`/verify-email?email=${encodeURIComponent(values.email)}`);
    } catch (error) {
      emailForm.setError("root", {
        message:
          error instanceof Error
            ? error.message
            : "Failed to dispatch verification code.",
      });
    }
  };

  // Step 2: Verify submitted OTP
  const onVerifyOtp = async (values: VerifyOtpInput) => {
    try {
      await AuthService.verifyEmail({ email: activeEmail, otp: values.otp });

      if (isAuthenticated) {
        router.push("/?verified=true");
      } else {
        router.push("/login?verified=true");
      }
      router.refresh();
    } catch (error) {
      otpForm.setError("root", {
        message:
          error instanceof Error
            ? error.message
            : "Invalid or expired verification code.",
      });
    }
  };

  // Resend OTP handler
  const handleResend = async () => {
    if (!activeEmail || resendCooldown > 0) return;
    try {
      await AuthService.resendEmailOtp(activeEmail);
      setInfoMessage("A fresh 6-digit verification code has been dispatched.");
      setResendCooldown(60);
    } catch (error) {
      otpForm.setError("root", {
        message:
          error instanceof Error
            ? error.message
            : "Unable to resend code right now.",
      });
    }
  };

  // Reset to Step 1 if guest wants to change email
  const handleResetEmail = () => {
    setActiveEmail("");
    setInfoMessage("");
    router.push("/verify-email");
  };

  if (isResolvingAuth) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-amber-100 p-4 font-sans text-slate-900">
        <div className="rounded-2xl border-3 border-black bg-white px-6 py-4 font-black shadow-[4px_4px_0px_0px_#000]">
          Checking session...
        </div>
      </main>
    );
  }

  // --- Step 1: Request Email Form (Guest user without email param) ---
  if (!activeEmail) {
    return (
      <AuthCard
        badgeText="Account Check"
        badgeBgColor="bg-amber-300"
        badgeTextColor="text-slate-950"
        title="Verify Email"
        subtitle="Enter the email associated with your account to receive your code."
        footerPrompt="Need an account?"
        footerLinkText="Sign Up"
        footerHref="/signup"
        footerLinkColor="text-sky-600"
      >
        {isExpiredLink && (
          <div className="mb-4 rounded-xl border-2 border-rose-500 bg-rose-100 p-3 text-center text-xs font-black text-rose-800 shadow-[2px_2px_0px_0px_#000]">
            Your verification link has expired. Request a new code below.
          </div>
        )}
        <form
          onSubmit={emailForm.handleSubmit(onSendCode)}
          className="space-y-4"
        >
          <Input
            id="email"
            label="Account Email"
            type="email"
            placeholder="player@gamehub.io"
            error={emailForm.formState.errors.email?.message}
            {...emailForm.register("email")}
          />

          {emailForm.formState.errors.root && (
            <div className="rounded-xl border-2 border-rose-500 bg-rose-100 p-2.5 text-center text-xs font-black text-rose-700">
              {emailForm.formState.errors.root.message}
            </div>
          )}

          <Button
            type="submit"
            variant="sky"
            isLoading={emailForm.formState.isSubmitting}
            loadingText="Looking up account..."
          >
            Send Verification Code
          </Button>
        </form>
      </AuthCard>
    );
  }

  // --- Step 2: Enter 6-Digit OTP Form ---
  return (
    <AuthCard
      badgeText="Enter Code"
      badgeBgColor="bg-emerald-400"
      badgeTextColor="text-slate-950"
      title="Check Your Inbox"
      subtitle={`We sent a 6-digit confirmation code to ${activeEmail}`}
      footerPrompt={isAuthenticated ? "Back to dashboard?" : "Wrong email?"}
      footerLinkText={isAuthenticated ? "Home" : "Change Email"}
      footerHref={isAuthenticated ? "/" : "#"}
      footerLinkColor="text-sky-600"
    >
      <form onSubmit={otpForm.handleSubmit(onVerifyOtp)} className="space-y-4">
        <Input
          id="otp"
          label="6-Digit Verification Code"
          type="text"
          maxLength={6}
          placeholder="123456"
          className="text-center text-xl font-black tracking-[0.5em]"
          error={otpForm.formState.errors.otp?.message}
          {...otpForm.register("otp")}
        />

        {otpForm.formState.errors.root && (
          <div className="rounded-xl border-2 border-rose-500 bg-rose-100 p-2.5 text-center text-xs font-black text-rose-700">
            {otpForm.formState.errors.root.message}
          </div>
        )}

        {infoMessage && (
          <div className="rounded-xl border-2 border-emerald-500 bg-emerald-100 p-2.5 text-center text-xs font-black text-emerald-800">
            {infoMessage}
          </div>
        )}

        <Button
          type="submit"
          variant="emerald"
          isLoading={otpForm.formState.isSubmitting}
          loadingText="Verifying Code..."
        >
          Confirm Email
        </Button>

        <div className="flex flex-col items-center gap-2 pt-1 text-center">
          <button
            type="button"
            onClick={handleResend}
            disabled={resendCooldown > 0}
            className="text-xs font-black uppercase tracking-wider text-slate-700 transition hover:text-slate-950 disabled:opacity-50"
          >
            {resendCooldown > 0
              ? `Resend Code in ${resendCooldown}s`
              : "Didn't receive a code? Resend"}
          </button>

          {!isAuthenticated && (
            <button
              type="button"
              onClick={handleResetEmail}
              className="text-xs font-bold text-slate-500 underline decoration-1 hover:text-slate-900"
            >
              Use a different email address
            </button>
          )}
        </div>
      </form>
    </AuthCard>
  );
}
