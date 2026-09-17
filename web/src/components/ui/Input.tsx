import { forwardRef, type InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  actionSlot?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, actionSlot, id, className = "", ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1">
        {(label || actionSlot) && (
          <div className="flex items-center justify-between">
            {label && (
              <label
                htmlFor={id}
                className="text-xs font-black uppercase tracking-wider text-slate-700"
              >
                {label}
              </label>
            )}
            {actionSlot}
          </div>
        )}
        <input
          id={id}
          ref={ref}
          className={`w-full rounded-xl border-3 border-black bg-slate-50 px-4 py-2.5 text-sm font-bold text-slate-900 outline-none transition placeholder:text-slate-400 focus:bg-white focus:shadow-[3px_3px_0px_0px_#000] ${className}`}
          {...props}
        />
        {error && (
          <span className="text-xs font-black text-rose-600">{error}</span>
        )}
      </div>
    );
  },
);

Input.displayName = "Input";
