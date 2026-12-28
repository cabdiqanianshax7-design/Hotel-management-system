"use client";

import { cn } from "@/lib/utils";

export function StatCard({
  icon,
  label,
  value,
  tone = "gold",
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  tone?: "gold" | "green" | "blue" | "orange";
}) {
  const toneMap = {
    gold: "bg-amber-50 text-[#c77900] border-amber-100",
    green: "bg-emerald-50 text-emerald-600 border-emerald-100",
    blue: "bg-blue-50 text-blue-600 border-blue-100",
    orange: "bg-orange-50 text-orange-500 border-orange-100",
  } as const;
  const valueColor = {
    gold: "text-[#d39a00]",
    green: "text-emerald-600",
    blue: "text-blue-600",
    orange: "text-orange-500",
  } as const;
  return (
    <div className="stat-card">
      <div className={cn("flex h-12 w-12 items-center justify-center rounded-xl border", toneMap[tone])}>
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-sm text-slate-500">{label}</p>
        <p className={cn("mt-0.5 text-2xl font-bold tracking-tight", valueColor[tone])}>{value}</p>
      </div>
    </div>
  );
}