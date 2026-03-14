"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";
import {
  LayoutDashboard,
  CalendarCheck2,
  Users,
  LandPlot,
  UserCog,
  CircleDot,
  Calendar,
  Gift,
  ShoppingBag,
  Ticket
} from "lucide-react";

const items = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/members", label: "Members", icon: Users },
  { href: "/admin/courts", label: "Courts", icon: LandPlot },
  { href: "/admin/activities", label: "Activities", icon: Calendar },
  { href: "/admin/rewards", label: "Rewards", icon: Gift },
  { href: "/admin/shop", label: "Shop", icon: ShoppingBag },
  { href: "/admin/coupons", label: "Coupons", icon: Ticket },
  { href: "/admin/coaches", label: "Coaches", icon: UserCog },
  { href: "/admin/bookings", label: "Bookings", icon: CalendarCheck2 }
];

export function AdminSidebar() {
  const pathname = usePathname();
  return (
    <aside className="hidden w-72 shrink-0 border-r border-slate-200 bg-white backdrop-blur dark:border-[#252525] dark:bg-card lg:block">
      <div className="p-6">
        <Link href="/admin/dashboard" className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-white">
            <CircleDot className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <div className="text-sm font-semibold text-slate-900 dark:text-primary">Serve & Social</div>
            <div className="text-xs text-slate-600 dark:text-secondary">Admin</div>
          </div>
        </Link>
      </div>
      <nav className="px-4 pb-6">
        {items.map((it) => {
          const active = pathname === it.href;
          const Icon = it.icon;
          return (
            <Link
              key={it.href}
              href={it.href}
              className={cn(
                "mb-1 flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold transition border-l-4",
                active
                  ? "border-[#B22222] bg-[#B22222]/10 text-[#B22222]"
                  : "border-transparent text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-hover dark:hover:text-primary"
              )}
            >
              <Icon className={cn("h-4 w-4", active ? "text-[#B22222]" : "text-slate-600 dark:text-slate-400")} />
              {it.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

