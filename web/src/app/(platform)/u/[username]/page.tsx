"use client";

import { use } from "react";

export default function ProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const resolvedParams = use(params);

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <section className="mx-auto max-w-3xl rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-slate-950 text-3xl font-black text-white">
            {resolvedParams.username.slice(0, 1).toUpperCase()}
          </div>
          <div>
            <div className="text-xs font-black uppercase tracking-[0.22em] text-slate-500">
              Profile
            </div>
            <h1 className="text-3xl font-black text-slate-950">
              {resolvedParams.username}
            </h1>
          </div>
        </div>
      </section>
    </main>
  );
}
