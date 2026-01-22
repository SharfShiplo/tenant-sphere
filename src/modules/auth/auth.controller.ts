import type { Request, Response } from "express";
import { asyncHandler } from "../../middleware/async-handler.js";
import { loginUser, registerUser, rotateRefreshToken, revokeRefreshToken } from "./auth.service.js";
import { logAuditEvent } from "../audits/audits.service.js";
import { prisma } from "../../db/prisma.js";

export const registerHandler = asyncHandler(async (req: Request, res: Response) => {
  const { email, password, name } = req.validated?.body as {
    email: string;
    password: string;
    name?: string;
  };
  const user = await registerUser({ email, password, name });
  res.status(201).json(user);
});

export const loginHandler = asyncHandler(async (req: Request, res: Response) => {
  const { email, password, organizationSlug } = req.validated?.body as {
    email: string;
    password: string;
    organizationSlug?: string;
  };
  try {
    const result = await loginUser({
      email,
      password,
      organizationSlug,
      ip: req.ip,
      userAgent: req.get("user-agent") ?? undefined
    });

    if (result.organizationId) {
      await logAuditEvent({
        organizationId: result.organizationId,
        actorUserId: result.user.id,
        action: "auth.login",
        resourceType: "user",
        resourceId: result.user.id,
        metadata: { organizationSlug },
        ipAddress: req.ip,
        userAgent: req.get("user-agent") ?? undefined
      });
    }

    res.status(200).json(result);
  } catch (error) {
    if (organizationSlug) {
      const org = await prisma.organization.findUnique({ where: { slug: organizationSlug } });
      if (org) {
        await logAuditEvent({
          organizationId: org.id,
          action: "auth.login_failed",
          resourceType: "user",
          metadata: {
            email,
            reason: error instanceof Error ? error.message : "login_failed"
          },
          ipAddress: req.ip,
          userAgent: req.get("user-agent") ?? undefined
        });
      }
    }
    throw error;
  }
});

export const refreshHandler = asyncHandler(async (req: Request, res: Response) => {
  const { refreshToken } = req.validated?.body as { refreshToken: string };
  const tokens = await rotateRefreshToken(refreshToken, req.ip);
  res.status(200).json(tokens);
});

export const logoutHandler = asyncHandler(async (req: Request, res: Response) => {
  const { refreshToken } = req.validated?.body as { refreshToken: string };
  await revokeRefreshToken(refreshToken, req.ip);
  res.status(204).send();
});
