import bcrypt from "bcryptjs";
import { v4 as uuid } from "uuid";
import { prisma } from "../../db/prisma.js";
import { ApiError } from "../../utils/errors.js";
import { hashToken } from "../../libs/crypto.js";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../../utils/tokens.js";
import { envConfig } from "../../config/env.js";

const toSafeUser = (user: {
  id: string;
  email: string;
  name: string | null;
  status: string;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}) => user;

export const registerUser = async (input: { email: string; password: string; name?: string }) => {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw new ApiError(409, "Email already registered");
  }
  const passwordHash = await bcrypt.hash(input.password, 12);
  const user = await prisma.user.create({
    data: { email: input.email, passwordHash, name: input.name ?? null, status: "ACTIVE" },
    select: {
      id: true,
      email: true,
      name: true,
      status: true,
      lastLoginAt: true,
      createdAt: true,
      updatedAt: true
    }
  });
  return toSafeUser(user);
};

export const loginUser = async (input: {
  email: string;
  password: string;
  organizationSlug?: string;
  ip?: string;
  userAgent?: string;
}) => {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!user) {
    throw new ApiError(401, "Invalid credentials");
  }
  if (user.status !== "ACTIVE") {
    throw new ApiError(403, "User is not active");
  }
  const matches = await bcrypt.compare(input.password, user.passwordHash);
  if (!matches) {
    throw new ApiError(401, "Invalid credentials");
  }

  let orgId: string | undefined;
  let roles: string[] = [];

  if (input.organizationSlug) {
    const org = await prisma.organization.findUnique({
      where: { slug: input.organizationSlug }
    });
    if (!org) {
      throw new ApiError(404, "Organization not found");
    }
    if (org.status !== "ACTIVE") {
      throw new ApiError(403, "Organization is suspended");
    }
    const membership = await prisma.membership.findUnique({
      where: { organizationId_userId: { organizationId: org.id, userId: user.id } },
      include: { role: true }
    });
    if (!membership || membership.status !== "ACTIVE") {
      throw new ApiError(403, "User is not part of organization");
    }
    orgId = org.id;
    roles = [membership.role.name];
  }

  const familyId = uuid();
  const refreshToken = signRefreshToken({ sub: user.id, familyId });
  const refreshTokenHash = hashToken(refreshToken);
  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      organizationId: orgId,
      tokenHash: refreshTokenHash,
      familyId,
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * envConfig.refreshTokenTtlDays),
      createdByIp: input.ip
    }
  });

  const accessToken = signAccessToken({
    sub: user.id,
    email: user.email,
    orgId,
    roles
  });

  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() }
  });

  const safeUser = toSafeUser({
    id: user.id,
    email: user.email,
    name: user.name,
    status: user.status,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  });

  return { accessToken, refreshToken, user: safeUser, organizationId: orgId };
};

export const rotateRefreshToken = async (token: string, ip?: string) => {
  verifyRefreshToken(token);
  const tokenHash = hashToken(token);
  const stored = await prisma.refreshToken.findFirst({
    where: { tokenHash, revokedAt: null }
  });
  if (!stored) {
    throw new ApiError(401, "Refresh token invalid or revoked");
  }

  const newToken = signRefreshToken({ sub: stored.userId, familyId: stored.familyId });
  const newHash = hashToken(newToken);

  await prisma.$transaction(async (tx) => {
    const newRefresh = await tx.refreshToken.create({
      data: {
        userId: stored.userId,
        organizationId: stored.organizationId,
        tokenHash: newHash,
        familyId: stored.familyId,
        expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * envConfig.refreshTokenTtlDays),
        createdByIp: ip
      }
    });
    await tx.refreshToken.update({
      where: { id: stored.id },
      data: { revokedAt: new Date(), revokedByIp: ip, replacedById: newRefresh.id }
    });
  });

  const user = await prisma.user.findUnique({ where: { id: stored.userId } });
  if (!user) {
    throw new ApiError(404, "User not found");
  }
  let roles: string[] = [];
  if (stored.organizationId) {
    const membership = await prisma.membership.findUnique({
      where: { organizationId_userId: { organizationId: stored.organizationId, userId: stored.userId } },
      include: { role: true }
    });
    if (membership?.role?.name) {
      roles = [membership.role.name];
    }
  }

  const accessToken = signAccessToken({
    sub: user.id,
    email: user.email,
    orgId: stored.organizationId ?? undefined,
    roles
  });

  return { accessToken, refreshToken: newToken };
};

export const revokeRefreshToken = async (token: string, ip?: string) => {
  const tokenHash = hashToken(token);
  const stored = await prisma.refreshToken.findFirst({
    where: { tokenHash, revokedAt: null }
  });
  if (!stored) {
    return;
  }
  await prisma.refreshToken.update({
    where: { id: stored.id },
    data: { revokedAt: new Date(), revokedByIp: ip }
  });
};
