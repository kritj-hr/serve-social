import * as React from "react";
import { cn } from "@/lib/utils/cn";

export function Input({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "h-11 w-full rounded-xl border border-slate-300 bg-white px-4 text-sm text-slate-900 shadow-sm outline-none transition focus:border-[#B22222] focus:ring-2 focus:ring-[#B22222]/20 placeholder:text-slate-400 dark:border-slate-700 dark:bg-card dark:text-primary",
        className
      )}
      {...props}
    />
  );
}

