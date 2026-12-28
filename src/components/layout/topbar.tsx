"use client";

import { Bell, Search } from "lucide-react";

export function Topbar({
  userName = "Admin",
  onSearch,
  searchPlaceholder = "Search...",
  searchValue = "",
}: {
  userName?: string;
  onSearch?: (v: string) => void;
  searchPlaceholder?: string;
  searchValue?: string;
}) {
  return (
    <header className="sticky top-0 z-30 bg-[#080808] text-white">
      <div className="flex h-[64px] items-center justify-between px-6">
        <div className="flex items-center gap-4">
          {onSearch ? (
            <div className="relative hidden md:block">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={searchValue}
                onChange={(e) => onSearch(e.target.value)}
                placeholder={searchPlaceholder}
                className="h-9 w-72 rounded-md border border-white/10 bg-white/5 pl-9 pr-3 text-sm text-white placeholder:text-slate-400 focus:border-[#e3b629] focus:outline-none focus:ring-1 focus:ring-[#e3b629]/40"
              />
            </div>
          ) : (
            <div />
          )}
        </div>
        <div className="flex items-center gap-4">
          <button className="relative rounded-md p-2 text-slate-300 hover:bg-white/5 hover:text-white" aria-label="Notifications">
            <Bell size={18} />
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#e3b629]" />
          </button>
          <div className="flex items-center gap-3">
            <div className="text-right leading-tight">
              <div className="text-sm font-medium text-white">{userName}</div>
              <div className="text-[11px] text-slate-400">Administrator</div>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gold-gradient text-sm font-bold text-[#1a1400]">
              {userName.charAt(0).toUpperCase()}
            </div>
          </div>
        </div>
      </div>
      <div className="h-[3px] w-full bg-gradient-to-r from-[#e3b629] via-[#f3c347] to-[#c77900]" />
    </header>
  );
}