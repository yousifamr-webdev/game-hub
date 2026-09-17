"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export function VerifiedNotification() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (searchParams.get("verified") === "true") {
      setShow(true);
      // Clean query param from URL without refreshing
      router.replace("/", { scroll: false });
    }
  }, [searchParams, router]);

  if (!show) return null;

  return (
    <div className="mx-auto mb-6 flex max-w-xl items-center justify-between rounded-2xl border-3 border-black bg-emerald-400 px-5 py-3.5 font-black text-slate-950 shadow-[4px_4px_0px_0px_#000]">
      <div className="flex items-center gap-2">
        <span className="text-lg">🎉</span>
        <span className="text-sm uppercase tracking-wide">
          Account Verified! You're all set to play.
        </span>
      </div>
      <button
        onClick={() => setShow(false)}
        className="rounded-lg border-2 border-black bg-white px-2 py-0.5 text-xs font-black hover:bg-slate-100"
      >
        ✕
      </button>
    </div>
  );
}
