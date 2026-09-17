"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  SignupSchema,
  type SignupSchemaInput,
} from "@/features/auth/schemas/auth.schema";
import { AuthService } from "@/features/auth/services/auth.service";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { AuthCard } from "./AuthCard";
import { GoogleButton } from "./GoogleButton";

export function SignupForm() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignupSchemaInput>({
    resolver: zodResolver(SignupSchema),
  });



  const onSubmit = async (values: SignupSchemaInput) => {
    try {
      await AuthService.signup(values);
      router.push("/");
      router.refresh();
    } catch (error) {
      setError("root", {
        message:
          error instanceof Error ? error.message : "Unable to create account",
      });
    }
  };
  const handleGoogleSuccess = async (idToken: string) => {
    try {
      await AuthService.googleAuth(idToken);
      router.push("/");
      router.refresh();
    } catch (error) {
      setError("root", {
        message:
          error instanceof Error
            ? error.message
            : "Google authentication failed",
      });
    }
  };

  return (
    <AuthCard
      badgeText="Party Starts Here!"
      badgeBgColor="bg-rose-400"
      badgeTextColor="text-white"
      title="Create Player"
      subtitle="Grab a nickname and jump into game night."
      footerPrompt="Already have an account?"
      footerLinkText="Log In"
      footerHref="/login"
      footerLinkColor="text-sky-600"
    >
      <GoogleButton onSuccess={handleGoogleSuccess} />

      <div className="my-5 flex items-center gap-3">
        <div className="h-0.5 flex-1 bg-black" />
        <span className="text-xs font-black uppercase tracking-wider text-slate-500">
          or
        </span>
        <div className="h-0.5 flex-1 bg-black" />
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          id="email"
          label="Email Address"
          type="email"
          placeholder="player@gamehub.io"
          error={errors.email?.message}
          {...register("email")}
        />

        <Input
          id="password"
          label="Password"
          type="password"
          placeholder="••••••••"
          error={errors.password?.message}
          {...register("password")}
        />

        <Input
          id="confirmPassword"
          label="Confirm Password"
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

        <Button
          type="submit"
          variant="emerald"
          isLoading={isSubmitting}
          loadingText="Creating Account..."
        >
          Join GameHub
        </Button>
      </form>
    </AuthCard>
  );
}
