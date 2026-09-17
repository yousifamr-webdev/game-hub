"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ForgotPasswordSchema,
  type ForgotPasswordSchemaInput,
} from "@/features/auth/schemas/auth.schema";
import { AuthService } from "@/features/auth/services/auth.service";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { AuthCard } from "./AuthCard";

export function ForgotPasswordForm() {
  const router = useRouter();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordSchemaInput>({
    resolver: zodResolver(ForgotPasswordSchema),
  });

  const onSubmit = async (values: ForgotPasswordSchemaInput) => {
    try {
      await AuthService.forgotPassword(values.email);
      router.push(`/reset-password?email=${encodeURIComponent(values.email)}`);
    } catch (error) {
      setError("root", {
        message:
          error instanceof Error
            ? error.message
            : "Unable to send password reset code.",
      });
    }
  };

  return (
    <AuthCard
      badgeText="Account Recovery"
      badgeBgColor="bg-amber-300"
      badgeTextColor="text-slate-950"
      title="Lost Your Key?"
      subtitle="Enter your email and we'll send a 6-digit recovery code."
      footerPrompt="Remembered your password?"
      footerLinkText="Log In"
      footerHref="/login"
      footerLinkColor="text-sky-600"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          id="email"
          label="Account Email"
          type="email"
          placeholder="player@gamehub.io"
          error={errors.email?.message}
          {...register("email")}
        />

        {errors.root && (
          <div className="rounded-xl border-2 border-rose-500 bg-rose-100 p-2.5 text-center text-xs font-black text-rose-700">
            {errors.root.message}
          </div>
        )}

        <Button
          type="submit"
          variant="sky"
          isLoading={isSubmitting}
          loadingText="Sending Code..."
        >
          Send Reset Code
        </Button>
      </form>
    </AuthCard>
  );
}
