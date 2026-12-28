import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, jsonError, logActivity } from "@/lib/api";
import { reservationSchema } from "@/lib/validators";
import { nightsBetween } from "@/lib/utils";

function deriveTotal(checkIn: string, checkOut: string, price: number) {
  const nights = nightsBetween(checkIn, checkOut);
  return Math.max(1, nights) * price;
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  return withAuth(async () => {
    const { id } = await params;
    const reservation = await prisma.reservation.findUnique({ where: { id }, include: { guest: true, room: true, payment: true } });
    if (!reservation) return jsonError("Reservation not found", 404);
    return NextResponse.json({ reservation });
  });
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return withAuth(async (user) => {
    const { id } = await params;
    const body = await request.json();
    const parsed = reservationSchema.safeParse(body);
    if (!parsed.success) return jsonError(parsed.error.errors[0].message, 400);
    const data = parsed.data;
    if (new Date(data.checkOut) <= new Date(data.checkIn)) return jsonError("Check-out must be after check-in", 400);

    const existing = await prisma.reservation.findUnique({ where: { id } });
    if (!existing) return jsonError("Reservation not found", 404);

    const [guest, room] = await Promise.all([
      prisma.guest.findUnique({ where: { id: data.guestId } }),
      prisma.room.findUnique({ where: { id: data.roomId } }),
    ]);
    if (!guest) return jsonError("Guest not found", 404);
    if (!room) return jsonError("Room not found", 404);

    const total = deriveTotal(data.checkIn, data.checkOut, room.price);
    const reservation = await prisma.reservation.update({
      where: { id },
      data: { ...data, total },
      include: { guest: true, room: true },
    });

    if (["CONFIRMED", "CHECKED_IN", "PENDING"].includes(data.status)) {
      await prisma.room.update({ where: { id: room.id }, data: { status: "BOOKED" } });
    }
    if (data.status === "CHECKED_OUT" || data.status === "CANCELLED") {
      await prisma.room.update({ where: { id: room.id }, data: { status: "AVAILABLE" } });
    }
    if (data.status === "CHECKED_IN") await prisma.guest.update({ where: { id: guest.id }, data: { status: "CHECKED_IN" } });
    if (data.status === "CHECKED_OUT") await prisma.guest.update({ where: { id: guest.id }, data: { status: "CHECKED_OUT" } });

    await logActivity(user.id, "UPDATE", "Reservation", `Updated reservation for ${guest.fullName}`);
    return NextResponse.json({ reservation });
  });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  return withAuth(async (user) => {
    const { id } = await params;
    const existing = await prisma.reservation.findUnique({ where: { id }, include: { guest: true, room: true } });
    if (!existing) return jsonError("Reservation not found", 404);
    await prisma.reservation.delete({ where: { id } });
    await logActivity(user.id, "DELETE", "Reservation", `Deleted reservation for ${existing.guest.fullName}`);
    return NextResponse.json({ ok: true });
  });
}