"use client";

import { useEffect, useMemo, useState } from "react";
import { BarChart3, DollarSign, CalendarDays, BedDouble, TrendingUp } from "lucide-react";
import { Topbar } from "@/components/layout/topbar";
import { StatCard } from "@/components/ui/stat-card";
import { formatCurrency } from "@/lib/utils";

type DashboardData = {
  stats: {
    totalRooms: number;
    availableRooms: number;
    bookedRooms: number;
    maintenanceRooms: number;
    totalBookings: number;
    checkedInBookings: number;
    checkedOutBookings: number;
    pendingBookings: number;
    totalGuests: number;
    checkedInGuests: number;
    checkedOutGuests: number;
    vipGuests: number;
    totalRevenue: number;
  };
  chart: Array<{ label: string; revenue: number; bookings: number }>;
};

export default function ReportsPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/dashboard", { cache: "no-store" });
        setData(await res.json());
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const maxRevenue = Math.max(1, ...(data?.chart || []).map((c) => c.revenue));
  const occupancy = useMemo(() => {
    if (!data) return 0;
    const total = data.stats.totalRooms || 1;
    return Math.round((data.stats.bookedRooms / total) * 100);
  }, [data]);

  return (
    <div className="min-h-screen">
      <Topbar />
      <div className="p-8">
        <div className="mb-6">
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">Reports</h1>
          <p className="mt-1 text-sm text-slate-500">Overview of hotel performance and operations</p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard icon={<DollarSign size={22} />} label="Total Revenue" value={data ? formatCurrency(data.stats.totalRevenue) : "—"} tone="gold" />
          <StatCard icon={<CalendarDays size={22} />} label="Total Bookings" value={data?.stats.totalBookings ?? "—"} tone="green" />
          <StatCard icon={<BedDouble size={22} />} label="Occupancy Rate" value={`${occupancy}%`} tone="blue" />
          <StatCard icon={<TrendingUp size={22} />} label="Checked In Now" value={data?.stats.checkedInGuests ?? "—"} tone="orange" />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
          <div className="card xl:col-span-2">
            <div className="flex items-center justify-between border-b px-6 py-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Revenue Overview</h2>
                <p className="text-xs text-slate-500">Monthly revenue performance</p>
              </div>
              <div className="flex items-center gap-2 rounded-md bg-amber-50 px-3 py-1.5 text-xs font-medium text-[#a16207]">
                <BarChart3 size={14} /> Last 5 months
              </div>
            </div>
            <div className="px-6 py-5">
              {loading ? (
                <div className="flex h-64 items-center justify-center text-sm text-slate-400">Loading...</div>
              ) : (
                <div className="space-y-4">
                  {(data?.chart || []).map((item) => {
                    const pct = Math.max(4, Math.round((item.revenue / maxRevenue) * 100));
                    return (
                      <div key={item.label} className="flex items-center gap-4">
                        <div className="w-10 text-sm font-medium text-slate-600">{item.label}</div>
                        <div className="flex-1">
                          <div className="h-9 w-full rounded-md bg-slate-100">
                            <div className="flex h-9 items-center rounded-md bg-gradient-to-r from-[#e3b629] to-[#f3c347] px-3 text-xs font-semibold text-[#1a1400]" style={{ width: `${pct}%` }}>
                              {item.revenue > 0 ? formatCurrency(item.revenue) : ""}
                            </div>
                          </div>
                        </div>
                        <div className="w-24 text-right text-xs text-slate-500">{item.bookings} bookings</div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="card">
            <div className="border-b px-6 py-4">
              <h2 className="text-base font-semibold text-slate-900">Operations Summary</h2>
              <p className="text-xs text-slate-500">Current status snapshot</p>
            </div>
            <div className="divide-y divide-slate-100">
              {[
                { label: "Total Rooms", value: data?.stats.totalRooms, color: "text-slate-900" },
                { label: "Available Rooms", value: data?.stats.availableRooms, color: "text-emerald-600" },
                { label: "Booked Rooms", value: data?.stats.bookedRooms, color: "text-[#c77900]" },
                { label: "Maintenance Rooms", value: data?.stats.maintenanceRooms, color: "text-orange-500" },
                { label: "Total Guests", value: data?.stats.totalGuests, color: "text-slate-900" },
                { label: "Checked In Guests", value: data?.stats.checkedInGuests, color: "text-emerald-600" },
                { label: "Checked Out Guests", value: data?.stats.checkedOutGuests, color: "text-slate-500" },
                { label: "VIP Guests", value: data?.stats.vipGuests, color: "text-[#c77900]" },
                { label: "Pending Bookings", value: data?.stats.pendingBookings, color: "text-orange-500" },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between px-6 py-3.5 text-sm">
                  <span className="text-slate-600">{row.label}</span>
                  <span className={`font-semibold ${row.color}`}>{loading ? "—" : row.value ?? 0}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 card">
          <div className="border-b px-6 py-4">
            <h2 className="text-base font-semibold text-slate-900">Booking Status Breakdown</h2>
            <p className="text-xs text-slate-500">Reservation distribution by status</p>
          </div>
          <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { label: "Checked In", value: data?.stats.checkedInBookings ?? 0, bar: "bg-emerald-500", bg: "bg-emerald-50", text: "text-emerald-700" },
              { label: "Checked Out", value: data?.stats.checkedOutBookings ?? 0, bar: "bg-slate-400", bg: "bg-slate-50", text: "text-slate-700" },
              { label: "Pending", value: data?.stats.pendingBookings ?? 0, bar: "bg-amber-500", bg: "bg-amber-50", text: "text-amber-700" },
              { label: "Total", value: data?.stats.totalBookings ?? 0, bar: "bg-[#e3b629]", bg: "bg-amber-50", text: "text-[#a16207]" },
            ].map((item) => {
              const totalBookings = Math.max(1, data?.stats.totalBookings || 1);
              const pct = item.label === "Total" ? 100 : Math.round((item.value / totalBookings) * 100);
              return (
                <div key={item.label} className={`rounded-xl border border-slate-200/80 ${item.bg} p-5`}>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-600">{item.label}</span>
                    <span className={`text-2xl font-bold ${item.text}`}>{loading ? "—" : item.value}</span>
                  </div>
                  <div className="mt-4 h-2 w-full rounded-full bg-white/80">
                    <div className={`h-2 rounded-full ${item.bar}`} style={{ width: `${pct}%` }} />
                  </div>
                  <p className="mt-2 text-xs text-slate-500">{pct}% of total bookings</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}