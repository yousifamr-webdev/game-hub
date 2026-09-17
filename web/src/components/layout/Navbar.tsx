"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AuthService } from "@/features/auth/services/auth.service";
import type { IUser } from "@/types/auth.types";
import { VerifiedNotification } from "@/features/auth/components/VerifiedNotification";

interface NavbarProps {
  initialAuth: boolean;
}

export function Navbar({ initialAuth }: NavbarProps) {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(initialAuth);
  const [user, setUser] = useState<IUser | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    if (initialAuth) {
      AuthService.session()
        .then((res) => {
          if (res?.user) {
            setUser(res.user);
            setIsAuthenticated(true);
          }
        })
        .catch(() => {
          // Token refresh failed or session revoked
          setIsAuthenticated(false);
          setUser(null);
        });
    }
  }, [initialAuth]);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await AuthService.logout();
      setIsAuthenticated(false);
      setUser(null);
      router.push("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <nav className="sticky top-0 z-30 px-4 pt-4">
      <div className="mx-auto flex max-w-6xl items-center justify-between rounded-2xl border-3 border-black bg-white px-5 py-3.5 shadow-[4px_4px_0px_0px_#000]">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="text-2xl font-black uppercase tracking-tight text-slate-950 transition hover:text-sky-600"
          >
            GameHub
          </Link>
          <span className="hidden -rotate-3 rounded-lg border-2 border-black bg-amber-300 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-slate-950 shadow-[2px_2px_0px_0px_#000] sm:inline-block">
            Party Mode
          </span>
        </div>

        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <>
              {user?.userName && (
                <Link
                  href={`/u/${user.userName}`}
                  className="flex items-center gap-2 rounded-xl border-3 border-black bg-slate-100 px-3 py-1.5 text-xs font-black text-slate-900 shadow-[2px_2px_0px_0px_#000] transition hover:bg-slate-200"
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-950 text-[10px] font-black text-white">
                    {user.userName.charAt(0).toUpperCase()}
                  </span>
                  <span>{user.userName}</span>
                </Link>
              )}

              <button
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="rounded-xl border-3 border-black bg-rose-400 px-4 py-2 text-xs font-black uppercase tracking-wider text-white shadow-[3px_3px_0px_0px_#000] transition duration-150 hover:bg-rose-300 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoggingOut ? "Leaving..." : "Log Out"}
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-xl border-3 border-black bg-white px-4 py-2 text-xs font-black uppercase tracking-wider text-slate-900 shadow-[3px_3px_0px_0px_#000] transition duration-150 hover:bg-slate-100 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
              >
                Log In
              </Link>
              <Link
                href="/signup"
                className="rounded-xl border-3 border-black bg-emerald-400 px-4 py-2 text-xs font-black uppercase tracking-wider text-slate-950 shadow-[3px_3px_0px_0px_#000] transition duration-150 hover:bg-emerald-300 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
      <VerifiedNotification />
    </nav>
  );
}
