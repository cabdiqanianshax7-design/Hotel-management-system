import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, jsonError, logActivity } from "@/lib/api";
import { roomSchema } from "@/lib/validators";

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
        { roomNumber: { contains: q } },
        { type: { contains: q } },
        { status: { contains: q } },
      ];
    }
    if (status) where.status = status;

    const [total, rooms] = await Promise.all([
      prisma.room.count({ where }),
      prisma.room.findMany({
        where,
        orderBy: { roomNumber: "asc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ]);

    return NextResponse.json({ rooms, total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) });
  });
}

export async function POST(request: Request) {
  return withAuth(async (user) => {
    const body = await request.json();
    const parsed = roomSchema.safeParse(body);
    if (!parsed.success) return jsonError(parsed.error.errors[0].message, 400);

    const existing = await prisma.room.findUnique({ where: { roomNumber: parsed.data.roomNumber } });
    if (existing) return jsonError("Room number already exists", 409);

    const room = await prisma.room.create({ data: parsed.data });
    await logActivity(user.id, "CREATE", "Room", `Created room ${room.roomNumber}`);
    return NextResponse.json({ room }, { status: 201 });
  });
}
