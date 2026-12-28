import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, jsonError, logActivity } from "@/lib/api";
import { roomSchema } from "@/lib/validators";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  return withAuth(async () => {
    const { id } = await params;
    const room = await prisma.room.findUnique({ where: { id }, include: { reservations: { take: 5, orderBy: { createdAt: "desc" }, include: { guest: true } } } });
    if (!room) return jsonError("Room not found", 404);
    return NextResponse.json({ room });
  });
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return withAuth(async (user) => {
    const { id } = await params;
    const body = await request.json();
    const parsed = roomSchema.safeParse(body);
    if (!parsed.success) return jsonError(parsed.error.errors[0].message, 400);

    const existing = await prisma.room.findUnique({ where: { id } });
    if (!existing) return jsonError("Room not found", 404);

    const conflict = await prisma.room.findFirst({ where: { roomNumber: parsed.data.roomNumber, NOT: { id } } });
    if (conflict) return jsonError("Room number already exists", 409);

    const room = await prisma.room.update({ where: { id }, data: parsed.data });
    await logActivity(user.id, "UPDATE", "Room", `Updated room ${room.roomNumber}`);
    return NextResponse.json({ room });
  });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  return withAuth(async (user) => {
    const { id } = await params;
    const existing = await prisma.room.findUnique({ where: { id } });
    if (!existing) return jsonError("Room not found", 404);
    await prisma.room.delete({ where: { id } });
    await logActivity(user.id, "DELETE", "Room", `Deleted room ${existing.roomNumber}`);
    return NextResponse.json({ ok: true });
  });
}