import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, jsonError, logActivity } from "@/lib/api";
import { paymentSchema } from "@/lib/validators";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return withAuth(async (user) => {
    const { id } = await params;
    const body = await request.json();
    const parsed = paymentSchema.safeParse(body);
    if (!parsed.success) return jsonError(parsed.error.errors[0].message, 400);

    const existing = await prisma.payment.findUnique({ where: { id } });
    if (!existing) return jsonError("Payment not found", 404);

    const payment = await prisma.payment.update({
      where: { id },
      data: parsed.data,
      include: { reservation: { include: { guest: true, room: true } } },
    });
    await logActivity(user.id, "UPDATE", "Payment", `Updated payment ${id}`);
    return NextResponse.json({ payment });
  });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  return withAuth(async (user) => {
    const { id } = await params;
    const existing = await prisma.payment.findUnique({ where: { id } });
    if (!existing) return jsonError("Payment not found", 404);
    await prisma.payment.delete({ where: { id } });
    await logActivity(user.id, "DELETE", "Payment", `Deleted payment ${id}`);
    return NextResponse.json({ ok: true });
  });
}