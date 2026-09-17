import { Suspense } from "react";
import { VerifyEmailForm } from "@/features/auth/components/VerifyEmailForm";

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-amber-100" />}>
      <VerifyEmailForm />
    </Suspense>
  );
}
