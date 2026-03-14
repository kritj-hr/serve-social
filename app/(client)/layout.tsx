import Link from "next/link";
import { CircleDot, Shield } from "lucide-react";
import { BottomNav } from "@/components/BottomNav";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-20 border-b border-slate-200/70 bg-white/70 backdrop-blur">
        <div className="mx-auto max-w-6xl container-px">
          <div className="flex h-16 items-center justify-between">
            <Link href="/courts" className="flex items-center gap-2">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-soft">
                <CircleDot className="h-5 w-5" />
              </span>
              <div className="leading-tight">
                <div className="text-sm font-semibold text-slate-900">Serve & Social</div>
                <div className="text-xs text-slate-600">Book courts & coaches</div>
              </div>
            </Link>

            <Link
              href="/admin/dashboard"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white/80 px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-white"
            >
              <Shield className="h-4 w-4" />
              Admin
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl py-6 container-px pb-28">{children}</main>
      <BottomNav />
    </div>
  );
}

