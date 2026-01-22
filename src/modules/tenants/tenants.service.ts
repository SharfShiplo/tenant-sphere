import { prisma } from "../../db/prisma.js";
import { createDefaultRoles } from "../roles/roles.service.js";
import { hashToken } from "../../libs/crypto.js";
import bcrypt from "bcryptjs";
import { ApiError } from "../../utils/errors.js";
import { v4 as uuid } from "uuid";

export const createOrganization = async (input: {
  name: string;
  slug: string;
  ownerEmail: string;
  ownerPassword: string;
  ownerName?: string;
}) => {
  const passwordHash = await bcrypt.hash(input.ownerPassword, 12);

  return prisma.$transaction(async (tx) => {
    const org = await tx.organization.create({
      data: { name: input.name, slug: input.slug }
    });

    await createDefaultRoles(org.id, tx);
    const ownerRole = await tx.role.findFirst({
      where: { organizationId: org.id, name: "owner" }
    });
    if (!ownerRole) {
      throw new ApiError(500, "Owner role missing");
    }

    const user = await tx.user.create({
      data: {
        email: input.ownerEmail,
        passwordHash,
        name: input.ownerName ?? null,
        status: "ACTIVE"
      }
    });

    await tx.membership.create({
      data: {
        organizationId: org.id,
        userId: user.id,
        roleId: ownerRole.id,
        status: "ACTIVE"
      }
    });

    return { org, user };
  });
};

export const inviteUser = async (organizationId: string, email: string, roleName?: string) => {
  const org = await prisma.organization.findUnique({ where: { id: organizationId } });
  if (!org) {
    throw new ApiError(404, "Organization not found");
  }
  if (org.status !== "ACTIVE") {
    throw new ApiError(403, "Organization is suspended");
  }
  const memberCount = await prisma.membership.count({ where: { organizationId } });
  if (memberCount >= org.seatLimit) {
    throw new ApiError(403, "Seat limit reached");
  }
  const token = uuid();
  const tokenHash = hashToken(token);
  const role = await prisma.role.findFirst({
    where: { organizationId, name: roleName ?? "member" }
  });
  if (!role) {
    throw new ApiError(404, "Role not found");
  }

  const invite = await prisma.invite.create({
    data: {
      organizationId,
      email,
      tokenHash,
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7)
    }
  });

  return { inviteId: invite.id, token };
};

export const acceptInvite = async (token: string, name: string | undefined, password: string) => {
  const tokenHash = hashToken(token);
  const invite = await prisma.invite.findFirst({
    where: { tokenHash, acceptedAt: null, expiresAt: { gt: new Date() } }
  });
  if (!invite) {
    throw new ApiError(400, "Invalid or expired invite token");
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const existingUser = await prisma.user.findUnique({ where: { email: invite.email } });
  if (existingUser) {
    throw new ApiError(409, "User already exists");
  }

  const memberRole = await prisma.role.findFirst({
    where: { organizationId: invite.organizationId, name: "member" }
  });
  if (!memberRole) {
    throw new ApiError(500, "Member role missing");
  }

  const org = await prisma.organization.findUnique({ where: { id: invite.organizationId } });
  if (!org) {
    throw new ApiError(404, "Organization not found");
  }
  if (org.status !== "ACTIVE") {
    throw new ApiError(403, "Organization is suspended");
  }
  const memberCount = await prisma.membership.count({ where: { organizationId: invite.organizationId } });
  if (memberCount >= org.seatLimit) {
    throw new ApiError(403, "Seat limit reached");
  }

  return prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        email: invite.email,
        passwordHash,
        name: name ?? null,
        status: "ACTIVE"
      }
    });

    await tx.membership.create({
      data: {
        organizationId: invite.organizationId,
        userId: user.id,
        roleId: memberRole.id,
        status: "ACTIVE"
      }
    });

    await tx.invite.update({
      where: { id: invite.id },
      data: { acceptedAt: new Date() }
    });

    return { user, organizationId: invite.organizationId };
  });
};
