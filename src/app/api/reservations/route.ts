import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, jsonError, logActivity } from "@/lib/api";
import { reservationSchema } from "@/lib/validators";
import { nightsBetween } from "@/lib/utils";

function deriveTotal(checkIn: string, checkOut: string, price: number) {
  const nights = nightsBetween(checkIn, checkOut);
  return Math.max(1, nights) * price;
}

export async function GET(request: Request) {
  return withAuth(async () => {
    const { searchParams } = new URL(request.url);
    const q = (searchParams.get("q") || "").trim();
    const status = searchParams.get("status") || "";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const pageSize = Math.min(50, Math.max(1, parseInt(searchParams.get("pageSize") || "10", 10)));

    const where: any = {};
    if (q) {
      where.OR = [
        { guest: { fullName: { contains: q } } },
        { room: { roomNumber: { contains: q } } },
        { status: { contains: q } },
      ];
    }
    if (status) where.status = status;

    const [total, reservations] = await Promise.all([
      prisma.reservation.count({ where }),
      prisma.reservation.findMany({
        where,
        include: { guest: true, room: true, payment: true },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ]);

    return NextResponse.json({ reservations, total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) });
  });
}

export async function POST(request: Request) {
  return withAuth(async (user) => {
    const body = await request.json();
    const parsed = reservationSchema.safeParse(body);
    if (!parsed.success) return jsonError(parsed.error.errors[0].message, 400);
    const data = parsed.data;

    if (new Date(data.checkOut) <= new Date(data.checkIn)) {
      return jsonError("Check-out must be after check-in", 400);
    }

    const [guest, room] = await Promise.all([
      prisma.guest.findUnique({ where: { id: data.guestId } }),
      prisma.room.findUnique({ where: { id: data.roomId } }),
    ]);
    if (!guest) return jsonError("Guest not found", 404);
    if (!room) return jsonError("Room not found", 404);

    const total = deriveTotal(data.checkIn, data.checkOut, room.price);
    const reservation = await prisma.reservation.create({
      data: { ...data, total },
      include: { guest: true, room: true },
    });

    // keep room status in sync for active bookings
    if (["CONFIRMED", "CHECKED_IN", "PENDING"].includes(data.status)) {
      await prisma.room.update({ where: { id: room.id }, data: { status: "BOOKED" } });
    }
    if (data.status === "CHECKED_OUT" || data.status === "CANCELLED") {
      await prisma.room.update({ where: { id: room.id }, data: { status: "AVAILABLE" } });
    }
    // keep guest status in sync
    if (data.status === "CHECKED_IN") await prisma.guest.update({ where: { id: guest.id }, data: { status: "CHECKED_IN" } });
    if (data.status === "CHECKED_OUT") await prisma.guest.update({ where: { id: guest.id }, data: { status: "CHECKED_OUT" } });

    await logActivity(user.id, "CREATE", "Reservation", `Created reservation for ${guest.fullName} (Room ${room.roomNumber})`);
    return NextResponse.json({ reservation }, { status: 201 });
  });
}