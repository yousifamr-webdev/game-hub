import { Suspense } from "react";
import { ResetPasswordForm } from "@/features/auth/components/ResetPasswordForm";

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-amber-100" />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
