import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-slate-100 dark:bg-dark">
      <div className="flex min-h-dvh">
        <AdminSidebar />
        <div className="flex-1">
          <header className="sticky top-0 z-20 border-b border-slate-200 bg-white backdrop-blur dark:border-[#252525] dark:bg-dark">
            <div className="mx-auto max-w-7xl container-px">
              <div className="flex h-16 items-center justify-between">
                <div className="text-sm font-semibold text-slate-900 dark:text-primary">Admin Dashboard</div>
                <div className="flex items-center gap-3">
                  <Link
                    href="/home"
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:border-[#252525] dark:bg-card dark:text-secondary dark:hover:bg-[#252525] dark:hover:text-primary"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Back to client
                  </Link>
                  <ThemeToggle />
                </div>
              </div>
            </div>
          </header>
          <main className="mx-auto max-w-7xl py-6 container-px">{children}</main>
        </div>
      </div>
    </div>
  );
}

