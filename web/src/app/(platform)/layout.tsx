import { cookies } from "next/headers";
import { Navbar } from "@/components/layout/Navbar";
import {
  ACCESS_TOKEN_KEY,
  REFRESH_TOKEN_KEY,
} from "@/features/auth/utils/cookies";

export default async function PlatformLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(ACCESS_TOKEN_KEY)?.value;
  const refreshToken = cookieStore.get(REFRESH_TOKEN_KEY)?.value;

  // If either token exists, user has an active session
  const initialAuth = Boolean(accessToken || refreshToken);

  return (
    <div className="min-h-screen bg-amber-50">
      <Navbar initialAuth={initialAuth} />
      <main>{children}</main>
    </div>
  );
}
