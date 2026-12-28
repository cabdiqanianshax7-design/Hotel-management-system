import { NextResponse } from "next/server";
import { getSessionUser, type SessionUser } from "./auth";
import { prisma } from "./prisma";

export function jsonError(message: string, status = 400, extra?: Record<string, unknown>) {
  return NextResponse.json({ error: message, ...extra }, { status });
}

export async function withAuth(
  handler: (user: SessionUser) => Promise<NextResponse>,
  allowedRoles?: string[]
) {
  const user = await getSessionUser();
  if (!user || !user.active) return jsonError("Unauthorized", 401);
  if (allowedRoles && !allowedRoles.includes(user.role)) return jsonError("Forbidden", 403);
  return handler(user);
}

export async function logActivity(
  userId: string | null | undefined,
  action: string,
  entity: string,
  description: string
) {
  try {
    await prisma.activityLog.create({
      data: { userId: userId || null, action, entity, description },
    });
  } catch {
    // never block main action on logging
  }
}

export function parseId(id: string) {
  if (!id || typeof id !== "string") return null;
  return id;
}
