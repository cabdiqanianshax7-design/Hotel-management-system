"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { BedDouble, CalendarDays, Users, DollarSign, Plus, ArrowRight } from "lucide-react";
import { Topbar } from "@/components/layout/topbar";
import { StatCard } from "@/components/ui/stat-card";
import { StatusPill } from "@/components/ui/status-pill";
import { formatCurrency, formatDate, reservationStatusTone, statusLabel } from "@/lib/utils";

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
  recentBookings: Array<{
    id: string;
    checkIn: string;
    checkOut: string;
    status: string;
    guest: { fullName: string };
    room: { roomNumber: string };
  }>;
  chart: Array<{ label: string; revenue: number; bookings: number }>;
};

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/dashboard", { cache: "no-store" });
        const json = await res.json();
        setData(json);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const maxRevenue = useMemo(() => {
    const vals = (data?.chart || []).map((c) => c.revenue);
    return Math.max(1, ...vals);
  }, [data]);

  const maxBookings = useMemo(() => {
    const vals = (data?.chart || []).map((c) => c.bookings);
    return Math.max(1, ...vals);
  }, [data]);

  const today = new Date().toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric", year: "numeric" });

  return (
    <div className="min-h-screen">
      <Topbar />
      <div className="p-8">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">Dashboard</h1>
            <p className="mt-1 text-sm text-slate-500">Welcome to Hotel Management System</p>
          </div>
          <div className="text-right">
            <p className="text-sm font-medium text-slate-600">{today}</p>
          </div>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard icon={<BedDouble size={22} />} label="Total Rooms" value={data?.stats.totalRooms ?? "—"} tone="gold" />
          <StatCard icon={<CalendarDays size={22} />} label="Total Bookings" value={data?.stats.totalBookings ?? "—"} tone="green" />
          <StatCard icon={<Users size={22} />} label="Total Guests" value={data?.stats.totalGuests ?? "—"} tone="blue" />
          <StatCard icon={<DollarSign size={22} />} label="Total Revenue" value={data ? formatCurrency(data.stats.totalRevenue) : "—"} tone="orange" />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
          {/* Booking Statistics */}
          <div className="card xl:col-span-2">
            <div className="flex items-center justify-between border-b px-6 py-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Booking Statistics</h2>
                <p className="text-xs text-slate-500">Revenue and bookings overview</p>
              </div>
              <div className="flex items-center gap-4 text-xs text-slate-500">
                <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-[#e3b629]" /> Revenue</span>
                <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" /> Bookings</span>
              </div>
            </div>
            <div className="px-6 py-5">
              {loading ? (
                <div className="flex h-64 items-center justify-center text-sm text-slate-400">Loading chart...</div>
              ) : (
                <div className="flex h-64 items-end gap-6">
                  {(data?.chart || []).map((item) => {
                    const revH = Math.max(6, Math.round((item.revenue / maxRevenue) * 190));
                    const bookH = Math.max(6, Math.round((item.bookings / maxBookings) * 190));
                    return (
                      <div key={item.label} className="flex flex-1 flex-col items-center gap-2">
                        <div className="flex h-[200px] w-full items-end justify-center gap-2">
                          <div className="group relative flex w-full max-w-[28px] flex-col justify-end">
                            <div className="rounded-t-md bg-gradient-to-t from-[#d4a017] to-[#f3c347]" style={{ height: `${revH}px` }} />
                          </div>
                          <div className="group relative flex w-full max-w-[28px] flex-col justify-end">
                            <div className="rounded-t-md bg-gradient-to-t from-emerald-600 to-emerald-400" style={{ height: `${bookH}px` }} />
                          </div>
                        </div>
                        <span className="text-xs font-medium text-slate-500">{item.label}</span>
                      </div>
                    );
                  })}
                </div>
              )}
              <div className="mt-4 flex items-center justify-between border-t pt-3 text-xs text-slate-400">
                <span>Last 5 months</span>
                <span className="text-slate-500">Total revenue: <span className="font-semibold text-[#c77900]">{data ? formatCurrency(data.stats.totalRevenue) : "—"}</span></span>
              </div>
            </div>
          </div>

          {/* Room Status */}
          <div className="card">
            <div className="border-b px-6 py-4">
              <h2 className="text-base font-semibold text-slate-900">Room Status</h2>
              <p className="text-xs text-slate-500">Current room availability</p>
            </div>
            <div className="px-6 py-5">
              <div className="flex items-center justify-center py-4">
                <div className="relative flex h-40 w-40 items-center justify-center">
                  <svg viewBox="0 0 120 120" className="h-40 w-40 -rotate-90">
                    {(() => {
                      const total = data?.stats.totalRooms || 24;
                      const a = data?.stats.availableRooms ?? 16;
                      const b = data?.stats.bookedRooms ?? 6;
                      const m = data?.stats.maintenanceRooms ?? 2;
                      const circumference = 2 * Math.PI * 48;
                      const seg = (v: number) => (v / Math.max(1, total)) * circumference;
                      const aLen = seg(a);
                      const bLen = seg(b);
                      const mLen = seg(m);
                      return (
                        <>
                          <circle cx="60" cy="60" r="48" fill="none" stroke="#f1f1f1" strokeWidth="14" />
                          <circle cx="60" cy="60" r="48" fill="none" stroke="#50b044" strokeWidth="14" strokeDasharray={`${aLen} ${circumference}`} strokeLinecap="butt" />
                          <circle cx="60" cy="60" r="48" fill="none" stroke="#ef4444" strokeWidth="14" strokeDasharray={`${bLen} ${circumference}`} strokeDashoffset={`${-aLen}`} strokeLinecap="butt" />
                          <circle cx="60" cy="60" r="48" fill="none" stroke="#f59e0b" strokeWidth="14" strokeDasharray={`${mLen} ${circumference}`} strokeDashoffset={`${-(aLen + bLen)}`} strokeLinecap="butt" />
                        </>
                      );
                    })()}
                  </svg>
                  <div className="absolute text-center">
                    <p className="text-2xl font-bold text-slate-900">{data?.stats.totalRooms ?? 24}</p>
                    <p className="text-xs text-slate-500">Rooms</p>
                  </div>
                </div>
              </div>
              <div className="mt-2 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-slate-600"><span className="h-2.5 w-2.5 rounded-full bg-[#50b044]" />Available</span>
                  <span className="font-semibold text-slate-900">{data?.stats.availableRooms ?? "—"}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-slate-600"><span className="h-2.5 w-2.5 rounded-full bg-red-500" />Booked</span>
                  <span className="font-semibold text-slate-900">{data?.stats.bookedRooms ?? "—"}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-slate-600"><span className="h-2.5 w-2.5 rounded-full bg-amber-500" />Maintenance</span>
                  <span className="font-semibold text-slate-900">{data?.stats.maintenanceRooms ?? "—"}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
          {/* Recent Bookings */}
          <div className="card xl:col-span-2">
            <div className="flex items-center justify-between border-b px-6 py-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Recent Bookings</h2>
                <p className="text-xs text-slate-500">Latest reservation activity</p>
              </div>
              <Link href="/reservations" className="inline-flex items-center gap-1 text-sm font-medium text-[#c77900] hover:underline">
                View All <ArrowRight size={14} />
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50/80">
                  <tr>
                    <th className="th">Guest Name</th>
                    <th className="th">Room No</th>
                    <th className="th">Check In</th>
                    <th className="th">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr><td className="td text-slate-400" colSpan={4}>Loading...</td></tr>
                  ) : (data?.recentBookings || []).length === 0 ? (
                    <tr><td className="td text-slate-400" colSpan={4}>No bookings yet.</td></tr>
                  ) : (
                    data!.recentBookings.map((b) => (
                      <tr key={b.id} className="hover:bg-slate-50/50">
                        <td className="td font-medium text-slate-900">{b.guest.fullName}</td>
                        <td className="td">{b.room.roomNumber}</td>
                        <td className="td text-slate-500">{formatDate(b.checkIn)}</td>
                        <td className="td">
                          <StatusPill label={statusLabel(b.status)} className={reservationStatusTone(b.status)} />
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="card">
            <div className="border-b px-6 py-4">
              <h2 className="text-base font-semibold text-slate-900">Quick Actions</h2>
              <p className="text-xs text-slate-500">Common tasks</p>
            </div>
            <div className="space-y-3 p-5">
              <Link href="/rooms" className="flex items-center gap-3 rounded-lg border border-slate-200 px-4 py-3 transition hover:border-[#e3b629]/50 hover:bg-amber-50/40">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-[#c77900]"><Plus size={18} /></span>
                <div>
                  <p className="text-sm font-medium text-slate-900">Add Room</p>
                  <p className="text-xs text-slate-500">Create a new room</p>
                </div>
              </Link>
              <Link href="/reservations" className="flex items-center gap-3 rounded-lg border border-slate-200 px-4 py-3 transition hover:border-[#e3b629]/50 hover:bg-amber-50/40">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600"><CalendarDays size={18} /></span>
                <div>
                  <p className="text-sm font-medium text-slate-900">New Booking</p>
                  <p className="text-xs text-slate-500">Create a reservation</p>
                </div>
              </Link>
              <Link href="/guests" className="flex items-center gap-3 rounded-lg border border-slate-200 px-4 py-3 transition hover:border-[#e3b629]/50 hover:bg-amber-50/40">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600"><Users size={18} /></span>
                <div>
                  <p className="text-sm font-medium text-slate-900">Add Guest</p>
                  <p className="text-xs text-slate-500">Register a new guest</p>
                </div>
              </Link>
              <Link href="/reports" className="flex items-center gap-3 rounded-lg border border-slate-200 px-4 py-3 transition hover:border-[#e3b629]/50 hover:bg-amber-50/40">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-600"><ArrowRight size={18} /></span>
                <div>
                  <p className="text-sm font-medium text-slate-900">View Reports</p>
                  <p className="text-xs text-slate-500">See performance summary</p>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}