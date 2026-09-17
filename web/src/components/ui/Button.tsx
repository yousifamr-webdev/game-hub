import { type ButtonHTMLAttributes } from "react";

type ButtonVariant = "sky" | "emerald" | "rose" | "white";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  isLoading?: boolean;
  loadingText?: string;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  sky: "bg-sky-400 hover:bg-sky-300 text-slate-950",
  emerald: "bg-emerald-400 hover:bg-emerald-300 text-slate-950",
  rose: "bg-rose-400 hover:bg-rose-300 text-white",
  white: "bg-white hover:bg-slate-50 text-slate-950",
};

export function Button({
  variant = "sky",
  isLoading = false,
  loadingText,
  children,
  className = "",
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || isLoading}
      className={`min-h-12 w-full rounded-2xl border-3 border-black px-4 py-3 text-base font-black tracking-wide shadow-[4px_4px_0px_0px_#000] transition duration-150 active:translate-x-0.75 active:translate-y-0.75 active:shadow-none disabled:cursor-not-allowed disabled:opacity-60 ${VARIANT_CLASSES[variant]} ${className}`}
      {...props}
    >
      {isLoading ? loadingText || "Please wait..." : children}
    </button>
  );
}
