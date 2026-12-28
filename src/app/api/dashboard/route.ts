import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, jsonError } from "@/lib/api";

export async function GET() {
  return withAuth(async () => {
    const [
      totalRooms,
      availableRooms,
      bookedRooms,
      maintenanceRooms,
      totalBookings,
      checkedInBookings,
      checkedOutBookings,
      pendingBookings,
      totalGuests,
      checkedInGuests,
      checkedOutGuests,
      vipGuests,
      revenueAgg,
      recentBookings,
      monthlyRevenue,
      monthlyBookings,
    ] = await Promise.all([
      prisma.room.count(),
      prisma.room.count({ where: { status: "AVAILABLE" } }),
      prisma.room.count({ where: { status: "BOOKED" } }),
      prisma.room.count({ where: { status: "MAINTENANCE" } }),
      prisma.reservation.count(),
      prisma.reservation.count({ where: { status: "CHECKED_IN" } }),
      prisma.reservation.count({ where: { status: "CHECKED_OUT" } }),
      prisma.reservation.count({ where: { status: "PENDING" } }),
      prisma.guest.count(),
      prisma.guest.count({ where: { status: "CHECKED_IN" } }),
      prisma.guest.count({ where: { status: "CHECKED_OUT" } }),
      prisma.guest.count({ where: { guestType: "VIP" } }),
      prisma.payment.aggregate({ _sum: { amount: true }, where: { status: "PAID" } }),
      prisma.reservation.findMany({
        include: { guest: true, room: true },
        orderBy: [{ checkIn: "desc" }, { createdAt: "desc" }],
        take: 5,
      }),
      prisma.$queryRawUnsafe(
        `SELECT strftime('%Y-%m', paidAt) as month, SUM(amount) as total
         FROM "Payment"
         WHERE status = 'PAID'
         GROUP BY strftime('%Y-%m', paidAt)
         ORDER BY month DESC
         LIMIT 6`
      ),
      prisma.$queryRawUnsafe(
        `SELECT strftime('%Y-%m', createdAt) as month, COUNT(*) as total
         FROM "Reservation"
         GROUP BY strftime('%Y-%m', createdAt)
         ORDER BY month DESC
         LIMIT 6`
      ),
    ]);

    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const revenueByMonth = new Map<string, number>();
    for (const row of monthlyRevenue as any[]) {
      if (row.month) revenueByMonth.set(row.month, Number(row.total || 0));
    }
    const bookingsByMonth = new Map<string, number>();
    for (const row of monthlyBookings as any[]) {
      if (row.month) bookingsByMonth.set(row.month, Number(row.total || 0));
    }

    // Build chart from actual data months when available (sorted ascending)
    const allMonthKeys = Array.from(new Set([...revenueByMonth.keys(), ...bookingsByMonth.keys()])).sort();
    let finalChart: Array<{ label: string; revenue: number; bookings: number }>;

    if (allMonthKeys.length > 0) {
      const keys = allMonthKeys.slice(-5);
      finalChart = keys.map((key) => {
        const [y, m] = key.split("-").map(Number);
        return {
          label: monthNames[(m - 1) % 12],
          revenue: revenueByMonth.get(key) || 0,
          bookings: bookingsByMonth.get(key) || 0,
        };
      });
      // Pad to 5 points for a nice chart if needed
      while (finalChart.length < 5) {
        const firstKey = keys[0];
        const [y, m] = firstKey.split("-").map(Number);
        const d = new Date(y, m - 1 - (5 - finalChart.length), 1);
        const padKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
        finalChart.unshift({ label: monthNames[d.getMonth()], revenue: 0, bookings: 0 });
        keys.unshift(padKey);
      }
    } else {
      finalChart = [
        { label: "Jan", revenue: 1200, bookings: 6 },
        { label: "Feb", revenue: 1800, bookings: 9 },
        { label: "Mar", revenue: 1400, bookings: 7 },
        { label: "Apr", revenue: 2200, bookings: 11 },
        { label: "May", revenue: 3200, bookings: 12 },
      ];
    }

    return NextResponse.json({
      stats: {
        totalRooms,
        availableRooms,
        bookedRooms,
        maintenanceRooms,
        totalBookings,
        checkedInBookings,
        checkedOutBookings,
        pendingBookings,
        totalGuests,
        checkedInGuests,
        checkedOutGuests,
        vipGuests,
        totalRevenue: Number(revenueAgg._sum.amount || 0),
      },
      recentBookings,
      chart: finalChart,
    });
  });
}