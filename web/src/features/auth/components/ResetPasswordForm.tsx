"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ResetPasswordSchema,
  type ResetPasswordSchemaInput,
} from "@/features/auth/schemas/auth.schema";
import { AuthService } from "@/features/auth/services/auth.service";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { AuthCard } from "./AuthCard";

export function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const emailParam = searchParams.get("email") || "";

  const [resendCooldown, setResendCooldown] = useState(0);
  const [infoMessage, setInfoMessage] = useState("");

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordSchemaInput>({
    resolver: zodResolver(ResetPasswordSchema),
    defaultValues: { email: emailParam },
  });

  useEffect(() => {
    if (emailParam) setValue("email", emailParam);
  }, [emailParam, setValue]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(
      () => setResendCooldown((prev) => prev - 1),
      1000,
    );
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const onSubmit = async (values: ResetPasswordSchemaInput) => {
    try {
      // Strip confirmPassword before sending to NestJS to prevent non-whitelisted DTO rejection
      const { confirmPassword: _, ...payload } = values;
      await AuthService.resetPassword(payload);
      router.push("/login?reset=success");
    } catch (error) {
      setError("root", {
        message:
          error instanceof Error
            ? error.message
            : "Failed to reset password. Check your code.",
      });
    }
  };

  const handleResend = async () => {
    if (!emailParam || resendCooldown > 0) return;
    try {
      await AuthService.resendPasswordOtp(emailParam);
      setInfoMessage("A new 6-digit recovery code has been sent.");
      setResendCooldown(60);
    } catch (error) {
      setError("root", {
        message:
          error instanceof Error ? error.message : "Unable to resend OTP.",
      });
    }
  };

  return (
    <AuthCard
      badgeText="New Credentials"
      badgeBgColor="bg-rose-400"
      badgeTextColor="text-white"
      title="Reset Password"
      subtitle="Enter the code sent to your email and pick a new password."
      footerPrompt="Never mind?"
      footerLinkText="Back to Login"
      footerHref="/login"
      footerLinkColor="text-sky-600"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {!emailParam && (
          <Input
            id="email"
            label="Email Address"
            type="email"
            placeholder="player@gamehub.io"
            error={errors.email?.message}
            {...register("email")}
          />
        )}

        <Input
          id="otp"
          label="6-Digit Reset Code"
          type="text"
          maxLength={6}
          placeholder="123456"
          className="text-center text-xl font-black tracking-[0.5em]"
          error={errors.otp?.message}
          {...register("otp")}
        />

        <Input
          id="password"
          label="New Password"
          type="password"
          placeholder="••••••••"
          error={errors.password?.message}
          {...register("password")}
        />

        <Input
          id="confirmPassword"
          label="Confirm New Password"
          type="password"
          placeholder="••••••••"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />

        {errors.root && (
          <div className="rounded-xl border-2 border-rose-500 bg-rose-100 p-2.5 text-center text-xs font-black text-rose-700">
            {errors.root.message}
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
          isLoading={isSubmitting}
          loadingText="Updating Password..."
        >
          Update Password
        </Button>

        <div className="text-center">
          <button
            type="button"
            onClick={handleResend}
            disabled={resendCooldown > 0}
            className="text-xs font-black uppercase tracking-wider text-slate-700 hover:text-slate-950 disabled:opacity-50"
          >
            {resendCooldown > 0
              ? `Resend Code in ${resendCooldown}s`
              : "Didn't receive a code? Resend"}
          </button>
        </div>
      </form>
    </AuthCard>
  );
}
