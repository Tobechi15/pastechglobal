import { headers } from "next/headers";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

type LogInput = {
  userId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  summary: string;
  changes?: Prisma.InputJsonValue | null;
};

/** Records an audit entry; never breaks the caller if logging fails. */
export async function logActivity(input: LogInput) {
  try {
    let ipAddress: string | null = null;
    let userAgent: string | null = null;
    try {
      const h = await headers();
      ipAddress = h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
      userAgent = h.get("user-agent");
    } catch {
      // headers() is unavailable in some background contexts
    }

    await prisma.activityLog.create({
      data: {
        userId: input.userId ?? null,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId ?? null,
        summary: input.summary,
        changes: input.changes ?? undefined,
        ipAddress,
        userAgent,
      },
    });
  } catch (error) {
    console.error("[activity] failed to write log", error);
  }
}
