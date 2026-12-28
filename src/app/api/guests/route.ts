import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, jsonError, logActivity } from "@/lib/api";
import { guestSchema } from "@/lib/validators";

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
        { fullName: { contains: q } },
        { phone: { contains: q } },
        { email: { contains: q } },
        { guestType: { contains: q } },
      ];
    }
    if (status) where.status = status;

    const [total, guests] = await Promise.all([
      prisma.guest.count({ where }),
      prisma.guest.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ]);

    return NextResponse.json({ guests, total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) });
  });
}

export async function POST(request: Request) {
  return withAuth(async (user) => {
    const body = await request.json();
    const parsed = guestSchema.safeParse(body);
    if (!parsed.success) return jsonError(parsed.error.errors[0].message, 400);

    const guest = await prisma.guest.create({ data: parsed.data });
    await logActivity(user.id, "CREATE", "Guest", `Created guest ${guest.fullName}`);
    return NextResponse.json({ guest }, { status: 201 });
  });
}