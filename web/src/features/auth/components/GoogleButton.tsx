"use client";

import Script from "next/script";
import { useEffect, useId } from "react";

interface GoogleButtonProps {
  onSuccess: (idToken: string) => Promise<void> | void;
  onError?: (error: Error) => void;
  text?: string;
}

declare global {
  interface Window {
    google?: any;
  }
}

export function GoogleButton({
  onSuccess,
  onError,
  text = "Continue with Google",
}: GoogleButtonProps) {
  const containerId = useId().replace(/:/g, "-");
  const wrapperId = `google-btn-${containerId}`;

  const initGoogle = () => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (!clientId || !window.google?.accounts?.id) return;

    // Initialize only if not already initialized on the window
    if (!window.google._isInitialized) {
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async (response: { credential?: string }) => {
          if (!response.credential) return;
          try {
            await onSuccess(response.credential);
          } catch (error) {
            onError?.(
              error instanceof Error
                ? error
                : new Error("Google authentication failed"),
            );
          }
        },
      });
      window.google._isInitialized = true;
    }

    const googleBtnWrapper = document.getElementById(wrapperId);
    if (googleBtnWrapper) {
      googleBtnWrapper.innerHTML = "";
      window.google.accounts.id.renderButton(googleBtnWrapper, {
        theme: "outline",
        size: "large",
        width: 380,
      });
    }
  };
  useEffect(() => {
    if (window.google?.accounts?.id) {
      initGoogle();
    }
  }, []);

  return (
    <>
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onLoad={initGoogle}
      />

      <div className="relative overflow-hidden rounded-2xl border-3 border-black bg-white p-3 font-black text-slate-900 shadow-[4px_4px_0px_0px_#000] transition duration-150 hover:bg-slate-50 active:translate-x-0.75 active:translate-y-0.75 active:shadow-none">
        <div className="flex items-center justify-center gap-3">
          <svg className="h-5 w-5" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.65v3.03h3.88c2.27-2.09 3.66-5.17 3.66-9.12z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.03c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.13C3.26 21.36 7.33 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.29c-.25-.72-.38-1.49-.38-2.29s.13-1.57.38-2.29V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.13z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.13c.95-2.83 3.6-4.96 6.72-4.96z"
            />
          </svg>
          <span className="text-sm font-black">{text}</span>
        </div>

        {/* Hidden GSI Iframe that captures real click */}
        <div
          id={wrapperId}
          className="absolute inset-0 z-10 cursor-pointer opacity-0 [&_iframe]:h-full! [&_iframe]:w-full! [&>div]:h-full! [&>div]:w-full!"
        />
      </div>
    </>
  );
}
