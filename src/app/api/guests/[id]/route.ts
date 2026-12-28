import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, jsonError, logActivity } from "@/lib/api";
import { guestSchema } from "@/lib/validators";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  return withAuth(async () => {
    const { id } = await params;
    const guest = await prisma.guest.findUnique({ where: { id } });
    if (!guest) return jsonError("Guest not found", 404);
    return NextResponse.json({ guest });
  });
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return withAuth(async (user) => {
    const { id } = await params;
    const body = await request.json();
    const parsed = guestSchema.safeParse(body);
    if (!parsed.success) return jsonError(parsed.error.errors[0].message, 400);
    const existing = await prisma.guest.findUnique({ where: { id } });
    if (!existing) return jsonError("Guest not found", 404);
    const guest = await prisma.guest.update({ where: { id }, data: parsed.data });
    await logActivity(user.id, "UPDATE", "Guest", `Updated guest ${guest.fullName}`);
    return NextResponse.json({ guest });
  });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  return withAuth(async (user) => {
    const { id } = await params;
    const existing = await prisma.guest.findUnique({ where: { id } });
    if (!existing) return jsonError("Guest not found", 404);
    await prisma.guest.delete({ where: { id } });
    await logActivity(user.id, "DELETE", "Guest", `Deleted guest ${existing.fullName}`);
    return NextResponse.json({ ok: true });
  });
}