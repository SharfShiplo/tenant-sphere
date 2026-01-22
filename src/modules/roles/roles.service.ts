import { prisma } from "../../db/prisma.js";
import type { Prisma, PrismaClient } from "@prisma/client";
import { permissions } from "./permissions.js";
import { ApiError } from "../../utils/errors.js";

const roleMatrix: Record<string, string[]> = {
  owner: [...permissions],
  admin: permissions.filter((key) => key !== "billing:manage"),
  member: ["org:read", "user:read", "resource:read", "resource:write"]
};

type DbClient = PrismaClient | Prisma.TransactionClient;

export const ensurePermissions = async (db: DbClient = prisma) => {
  const existing = await db.permission.findMany();
  if (existing.length === permissions.length) {
    return;
  }
  const missing = permissions.filter((key) => !existing.some((p) => p.key === key));
  if (missing.length) {
    await db.permission.createMany({
      data: missing.map((key) => ({ key }))
    });
  }
};

export const createDefaultRoles = async (organizationId: string, db: DbClient = prisma) => {
  await ensurePermissions(db);
  const permissionRows = await db.permission.findMany();

  for (const [roleName, perms] of Object.entries(roleMatrix)) {
    const role = await db.role.create({
      data: {
        organizationId,
        name: roleName,
        description: `${roleName} default role`,
        isSystem: true
      }
    });
    const permissionIds = permissionRows
      .filter((perm) => perms.includes(perm.key))
      .map((perm) => perm.id);
    if (permissionIds.length) {
      await db.rolePermission.createMany({
        data: permissionIds.map((permissionId) => ({
          roleId: role.id,
          permissionId
        }))
      });
    }
  }
};

export const getUserPermissions = async (userId: string, organizationId: string) => {
  const membership = await prisma.membership.findUnique({
    where: { organizationId_userId: { organizationId, userId } },
    include: {
      role: {
        include: {
          permissions: { include: { permission: true } }
        }
      }
    }
  });
  if (!membership?.role) {
    return [];
  }
  return membership.role.permissions.map((rp) => rp.permission.key);
};

export const listRoles = async (organizationId: string) => {
  return prisma.role.findMany({
    where: { organizationId },
    include: {
      permissions: { include: { permission: true } }
    }
  });
};

export const updateRolePermissions = async (
  organizationId: string,
  roleId: string,
  permissionKeys: string[]
) => {
  const role = await prisma.role.findFirst({ where: { id: roleId, organizationId } });
  if (!role) {
    throw new ApiError(404, "Role not found");
  }
  const perms = await prisma.permission.findMany({
    where: { key: { in: permissionKeys } }
  });
  return prisma.$transaction(async (tx) => {
    await tx.rolePermission.deleteMany({ where: { roleId } });
    await tx.rolePermission.createMany({
      data: perms.map((perm) => ({ roleId, permissionId: perm.id }))
    });
    return tx.role.findUnique({
      where: { id: roleId },
      include: { permissions: { include: { permission: true } } }
    });
  });
};
