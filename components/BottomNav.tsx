"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Users, CircleDot, Gift, Calendar } from "lucide-react";
import { cn } from "@/lib/utils/cn";

const items = [
  { href: "/home", label: "Home", Icon: Home },
  { href: "/activities", label: "Activities", Icon: Users },
  { href: "/courts", label: "Book Court", Icon: CircleDot },
  { href: "/my-bookings", label: "My Bookings", Icon: Calendar }
] as const;

export function BottomNav() {
  const pathname = usePathname();

  if (pathname.startsWith("/login") || pathname.startsWith("/register") || pathname.startsWith("/signup")) {
    return null;
  }

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-[1000] h-[72px] border-t border-slate-200 bg-white lg:hidden dark:border-[#252525] dark:bg-[#1A1A1A]">
      <div className="mx-auto h-full w-full max-w-md px-5">
        <div className="grid h-full grid-cols-4 items-center pb-safe-area-inset-bottom">
          {items.map(({ href, label, Icon }) => {
            const active = pathname === href || (href !== "/home" && pathname.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex h-full flex-col items-center justify-center gap-1.5 transition-colors",
                  active ? "text-[#B22222]" : "text-slate-500 hover:text-slate-900 dark:text-[#A0A0A0] dark:hover:text-[#F5F5F5]"
                )}
              >
                <span
                  className={cn(
                    "inline-flex h-10 w-10 items-center justify-center rounded-lg transition-colors",
                    active
                      ? "bg-[#B22222]/10 text-[#B22222]"
                      : "bg-transparent text-slate-500 dark:text-[#A0A0A0]"
                  )}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <span className="text-xs font-medium">{label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}

