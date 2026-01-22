import { prisma } from "../../db/prisma.js";

export const logAuditEvent = async (input: {
  organizationId: string;
  actorUserId?: string;
  action: string;
  resourceType: string;
  resourceId?: string;
  metadata?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
}) => {
  return prisma.auditLog.create({
    data: {
      organizationId: input.organizationId,
      actorUserId: input.actorUserId ?? null,
      action: input.action,
      resourceType: input.resourceType,
      resourceId: input.resourceId ?? null,
      metadata: input.metadata ?? undefined,
      ipAddress: input.ipAddress ?? null,
      userAgent: input.userAgent ?? null
    }
  });
};

export const listAuditLogs = async (organizationId: string, skip: number, take: number) => {
  const [items, total] = await Promise.all([
    prisma.auditLog.findMany({
      where: { organizationId },
      skip,
      take,
      orderBy: { createdAt: "desc" }
    }),
    prisma.auditLog.count({ where: { organizationId } })
  ]);
  return { items, total };
};
