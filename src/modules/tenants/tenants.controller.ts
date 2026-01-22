import type { Request, Response } from "express";
import { createOrganization, inviteUser, acceptInvite } from "./tenants.service.js";
import { asyncHandler } from "../../middleware/async-handler.js";
import { ApiError } from "../../utils/errors.js";
import { logAuditEvent } from "../audits/audits.service.js";

export const createOrgHandler = asyncHandler(async (req: Request, res: Response) => {
  const { name, slug, ownerEmail, ownerPassword, ownerName } = req.validated?.body as {
    name: string;
    slug: string;
    ownerEmail: string;
    ownerPassword: string;
    ownerName?: string;
  };

  const { org, user } = await createOrganization({
    name,
    slug,
    ownerEmail,
    ownerPassword,
    ownerName
  });

  await logAuditEvent({
    organizationId: org.id,
    actorUserId: user.id,
    action: "org.create",
    resourceType: "organization",
    resourceId: org.id,
    ipAddress: req.ip,
    userAgent: req.get("user-agent") ?? undefined
  });

  res.status(201).json({ organization: org, owner: user });
});

export const inviteUserHandler = asyncHandler(async (req: Request, res: Response) => {
  if (!req.tenantId) {
    throw new ApiError(400, "Missing tenant context");
  }
  const { email, roleName } = req.validated?.body as { email: string; roleName?: string };
  const invite = await inviteUser(req.tenantId, email, roleName);
  await logAuditEvent({
    organizationId: req.tenantId,
    actorUserId: req.user?.sub,
    action: "user.invite",
    resourceType: "invite",
    resourceId: invite.inviteId,
    metadata: { email, roleName },
    ipAddress: req.ip,
    userAgent: req.get("user-agent") ?? undefined
  });
  res.status(201).json(invite);
});

export const acceptInviteHandler = asyncHandler(async (req: Request, res: Response) => {
  const { token, name, password } = req.validated?.body as {
    token: string;
    name?: string;
    password: string;
  };

  const result = await acceptInvite(token, name, password);
  await logAuditEvent({
    organizationId: result.organizationId,
    actorUserId: result.user.id,
    action: "user.join",
    resourceType: "user",
    resourceId: result.user.id,
    ipAddress: req.ip,
    userAgent: req.get("user-agent") ?? undefined
  });
  res.status(200).json(result);
});
