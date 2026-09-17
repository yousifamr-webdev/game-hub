"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  LoginSchema,
  type LoginSchemaInput,
} from "@/features/auth/schemas/auth.schema";
import { AuthService } from "@/features/auth/services/auth.service";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { AuthCard } from "./AuthCard";
import { GoogleButton } from "./GoogleButton";

export function LoginForm() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginSchemaInput>({
    resolver: zodResolver(LoginSchema),
  });

  const onSubmit = async (values: LoginSchemaInput) => {
    try {
      await AuthService.login(values);
      router.push("/");
      router.refresh();
    } catch (error) {
      setError("root", {
        message: error instanceof Error ? error.message : "Unable to login",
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
      badgeText="Ready Player One!"
      badgeBgColor="bg-sky-400"
      badgeTextColor="text-slate-950"
      title="Player Login"
      subtitle="Welcome back! Pick up right where you left off."
      footerPrompt="New here?"
      footerLinkText="Create an Account"
      footerHref="/signup"
      footerLinkColor="text-rose-600"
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
          actionSlot={
            <Link
              href="/forgot-password"
              className="text-xs font-bold text-slate-500 hover:text-slate-900 hover:underline"
            >
              Forgot?
            </Link>
          }
          {...register("password")}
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
          loadingText="Logging In..."
        >
          Enter GameHub
        </Button>
      </form>
    </AuthCard>
  );
}
