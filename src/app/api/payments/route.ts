import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, jsonError, logActivity } from "@/lib/api";
import { paymentSchema } from "@/lib/validators";

export async function GET(request: Request) {
  return withAuth(async () => {
    const { searchParams } = new URL(request.url);
    const q = (searchParams.get("q") || "").trim();
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const pageSize = Math.min(50, Math.max(1, parseInt(searchParams.get("pageSize") || "10", 10)));

    const where: any = {};
    if (q) {
      where.OR = [
        { reservation: { guest: { fullName: { contains: q } } } },
        { reservation: { room: { roomNumber: { contains: q } } } },
        { method: { contains: q } },
        { status: { contains: q } },
        { reference: { contains: q } },
      ];
    }

    const [total, payments] = await Promise.all([
      prisma.payment.count({ where }),
      prisma.payment.findMany({
        where,
        include: { reservation: { include: { guest: true, room: true } } },
        orderBy: { paidAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ]);

    return NextResponse.json({ payments, total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) });
  });
}

export async function POST(request: Request) {
  return withAuth(async (user) => {
    const body = await request.json();
    const parsed = paymentSchema.safeParse(body);
    if (!parsed.success) return jsonError(parsed.error.errors[0].message, 400);
    const data = parsed.data;

    const reservation = await prisma.reservation.findUnique({ where: { id: data.reservationId }, include: { payment: true, guest: true } });
    if (!reservation) return jsonError("Reservation not found", 404);
    if (reservation.payment) return jsonError("Payment already exists for this reservation", 409);

    const payment = await prisma.payment.create({
      data,
      include: { reservation: { include: { guest: true, room: true } } },
    });

    await logActivity(user.id, "CREATE", "Payment", `Recorded payment of ${data.amount} for ${reservation.guest.fullName}`);
    return NextResponse.json({ payment }, { status: 201 });
  });
}