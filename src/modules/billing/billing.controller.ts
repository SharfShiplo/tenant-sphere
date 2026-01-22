import type { Request, Response } from "express";
import { asyncHandler } from "../../middleware/async-handler.js";
import { ApiError } from "../../utils/errors.js";
import { createSubscription } from "./billing.service.js";
import { logAuditEvent } from "../audits/audits.service.js";

export const subscribeHandler = asyncHandler(async (req: Request, res: Response) => {
  if (!req.tenantId || !req.user) {
    throw new ApiError(400, "Missing tenant context");
  }
  const { plan, seats } = req.validated?.body as { plan: "FREE" | "PRO" | "ENTERPRISE"; seats: number };
  const subscription = await createSubscription(req.tenantId, plan, seats);

  await logAuditEvent({
    organizationId: req.tenantId,
    actorUserId: req.user.sub,
    action: "billing.subscribe",
    resourceType: "subscription",
    resourceId: subscription.id,
    metadata: { plan, seats },
    ipAddress: req.ip,
    userAgent: req.get("user-agent") ?? undefined
  });

  res.status(201).json(subscription);
});
