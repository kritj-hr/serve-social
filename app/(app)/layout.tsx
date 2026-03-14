"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CircleDot, Shield, LogOut } from "lucide-react";
import { BottomNav } from "@/components/BottomNav";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      window.location.href = "/login";
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const isAuthPage =
    pathname.startsWith("/login") ||
    pathname.startsWith("/register") ||
    pathname.startsWith("/signup");

  return (
    <div className="min-h-screen bg-dark flex justify-center">
      <div className="w-full max-w-md px-5 pb-24">
        {!isAuthPage && (
          <header className="fixed top-0 left-0 right-0 z-[1000] h-16 border-b border-slate-200 bg-white dark:border-[#252525] dark:bg-card">
            <div className="mx-auto flex h-full w-full max-w-md items-center justify-between px-5">
              <Link href="/home" className="flex items-center gap-3">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-white">
                  <CircleDot className="h-4 w-4" />
                </span>
                <div className="leading-tight">
                  <div className="text-xs font-semibold text-slate-900 dark:text-primary">Serve & Social</div>
                  <div className="text-[10px] text-slate-600 dark:text-secondary">Tennis Club</div>
                </div>
              </Link>

              <div className="flex items-center gap-2">
                <ThemeToggle />
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:border-[#252525] dark:bg-card dark:text-secondary dark:hover:bg-[#252525] dark:hover:text-primary"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Logout
                </button>
                <Link
                  href="/admin/dashboard"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:border-[#252525] dark:bg-card dark:text-secondary dark:hover:bg-[#252525] dark:hover:text-primary"
                >
                  <Shield className="h-3.5 w-3.5" />
                  Admin
                </Link>
              </div>
            </div>
          </header>
        )}

        <main className={isAuthPage ? "pt-6 bg-dark" : "pt-16 bg-dark"}>{children}</main>

        {!isAuthPage && <BottomNav />}
      </div>
    </div>
  );
}

