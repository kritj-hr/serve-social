import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils/cn";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center rounded-xl font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B22222]/40 disabled:opacity-50 disabled:pointer-events-none active:translate-y-px";

const variants: Record<Variant, string> = {
  primary:
    "bg-[#B22222] text-white shadow-sm hover:bg-[#8B1A1A] focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#0A0A0A]",
  secondary:
    "border border-slate-300 bg-white text-slate-900 hover:bg-slate-50 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:border-slate-700 dark:bg-card dark:text-primary dark:hover:bg-hover/60 dark:focus-visible:ring-offset-[#0A0A0A]",
  ghost:
    "bg-transparent text-slate-700 hover:bg-slate-100 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:text-primary dark:hover:bg-hover/60 dark:focus-visible:ring-offset-[#0A0A0A]",
  danger:
    "bg-red-600 text-white shadow-sm hover:bg-red-700 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#0A0A0A]"
};

const sizes: Record<Size, string> = {
  sm: "h-10 px-4 text-sm",
  md: "h-12 px-5 text-sm",
  lg: "h-14 px-6 text-base"
};

export function Button({
  className,
  variant = "primary",
  size = "md",
  asChild,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  asChild?: boolean;
}) {
  if (asChild) {
    const { href, ...rest } = props as unknown as React.ComponentProps<typeof Link>;
    if (typeof href === "string" || (href && typeof href === "object")) {
      return (
        <Link
          href={href as any}
          className={cn(base, variants[variant], sizes[size], className)}
          {...(rest as any)}
        />
      );
    }
    // Fallback: render as a regular button if href is missing/invalid
    // to avoid runtime Link prop-type errors.
  }

  return (
    <button className={cn(base, variants[variant], sizes[size], className)} {...props} />
  );
}

