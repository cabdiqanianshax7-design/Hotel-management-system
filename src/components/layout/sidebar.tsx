"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  BedDouble,
  CalendarDays,
  Users,
  CreditCard,
  BarChart3,
  Settings,
  LogOut,
  Hotel,
} from "lucide-react";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/rooms", label: "Manage Rooms", icon: BedDouble },
  { href: "/reservations", label: "Reservations", icon: CalendarDays },
  { href: "/guests", label: "Manage Guests", icon: Users },
  { href: "/payments", label: "Payments", icon: CreditCard },
  { href: "/reports", label: "Reports", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <aside className="fixed inset-y-0 left-0 z-40 flex w-[228px] flex-col bg-[#080808] text-white">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5">
        <div className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#e3b629] text-[#f3c347]">
          <Hotel size={22} strokeWidth={1.8} />
        </div>
        <div className="leading-tight">
          <div className="text-[15px] font-semibold tracking-wide text-[#f3c347]">Hotel</div>
          <div className="text-[15px] font-semibold tracking-wide text-[#f3c347]">Management</div>
          <div className="text-[15px] font-semibold tracking-wide text-[#f3c347]">System</div>
        </div>
      </div>

      <div className="mx-5 mb-2 h-px bg-white/10" />

      {/* Nav */}
      <nav className="flex-1 space-y-1 px-3 py-4">
        {nav.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-[14px] font-medium transition-colors",
                active
                  ? "bg-gold-gradient text-[#1a1400] shadow-gold"
                  : "text-slate-200 hover:bg-white/5 hover:text-white"
              )}
            >
              <Icon size={18} className={active ? "text-[#1a1400]" : "text-[#f3c347]"} />
              <span>{item.label}</span>
            </Link>
          );
        })}

        <button
          onClick={logout}
          className="mt-2 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[14px] font-medium text-slate-200 transition-colors hover:bg-white/5 hover:text-white"
        >
          <LogOut size={18} className="text-[#f3c347]" />
          <span>Logout</span>
        </button>
      </nav>

      <div className="px-5 pb-6 pt-4">
        <p className="text-center font-display text-sm italic text-[#f3c347]/90">"Your Comfort, Our Priority"</p>
      </div>
    </aside>
  );
}