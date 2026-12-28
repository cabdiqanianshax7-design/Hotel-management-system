import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, jsonError, logActivity } from "@/lib/api";
import { settingsSchema } from "@/lib/validators";

export async function GET() {
  return withAuth(async () => {
    const settings = await prisma.settings.upsert({
      where: { id: 1 },
      update: {},
      create: { id: 1 },
    });
    return NextResponse.json({ settings });
  });
}

export async function PUT(request: Request) {
  return withAuth(async (user) => {
    const body = await request.json();
    const parsed = settingsSchema.safeParse(body);
    if (!parsed.success) return jsonError(parsed.error.errors[0].message, 400);
    const settings = await prisma.settings.upsert({
      where: { id: 1 },
      update: parsed.data,
      create: { id: 1, ...parsed.data },
    });
    await logActivity(user.id, "UPDATE", "Settings", "Updated hotel settings");
    return NextResponse.json({ settings });
  });
}