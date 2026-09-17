import Link from "next/link";
import { type ReactNode } from "react";

interface AuthCardProps {
  badgeText: string;
  badgeBgColor?: string;
  badgeTextColor?: string;
  title: string;
  subtitle: string;
  children: ReactNode;
  footerPrompt: string;
  footerLinkText: string;
  footerHref: string;
  footerLinkColor?: string;
}

export function AuthCard({
  badgeText,
  badgeBgColor = "bg-sky-400",
  badgeTextColor = "text-slate-950",
  title,
  subtitle,
  children,
  footerPrompt,
  footerLinkText,
  footerHref,
  footerLinkColor = "text-sky-600",
}: AuthCardProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-amber-100 p-4 font-sans text-slate-900 selection:bg-amber-300">
      <div className="w-full max-w-md">
        {/* Floating Cartoon Badge */}
        <div
          className={`-mb-3.5 ml-6 flex w-fit -rotate-3 items-center gap-1.5 rounded-xl border-3 border-black ${badgeBgColor} px-3 py-1 text-xs font-black uppercase tracking-wider ${badgeTextColor} shadow-[3px_3px_0px_0px_#000]`}
        >
          {badgeText}
        </div>

        {/* Card Container */}
        <div className="rounded-3xl border-4 border-black bg-white p-7 shadow-[8px_8px_0px_0px_#000]">
          <div className="mb-6 text-center">
            <h1 className="text-3xl font-black uppercase tracking-tight text-slate-900 sm:text-4xl">
              {title}
            </h1>
            <p className="mt-1 text-xs font-bold text-slate-600">{subtitle}</p>
          </div>

          {children}

          {/* Footer Link */}
          <div className="mt-6 border-t-2 border-dashed border-slate-300 pt-4 text-center">
            <p className="text-xs font-bold text-slate-600">
              {footerPrompt}{" "}
              <Link
                href={footerHref}
                className={`font-black underline decoration-2 underline-offset-2 hover:opacity-80 ${footerLinkColor}`}
              >
                {footerLinkText}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
