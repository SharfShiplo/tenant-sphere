import type { Request, Response, NextFunction } from "express";
import { prisma } from "../db/prisma.js";
import { ApiError } from "../utils/errors.js";
import { planCatalog, type PlanKey } from "../modules/billing/billing.config.js";

const planOrder: PlanKey[] = ["FREE", "PRO", "ENTERPRISE"];

export const requirePlan = (minimumPlan: PlanKey) => {
  return async (req: Request, _res: Response, next: NextFunction) => {
    if (!req.tenantId) {
      return next(new ApiError(400, "Missing tenant context"));
    }

    const organization = await prisma.organization.findUnique({
      where: { id: req.tenantId },
      select: { planTier: true, status: true }
    });

    if (!organization) {
      return next(new ApiError(404, "Organization not found"));
    }

    if (organization.status !== "ACTIVE") {
      return next(new ApiError(403, "Organization is suspended"));
    }

    const currentIndex = planOrder.indexOf(organization.planTier);
    const requiredIndex = planOrder.indexOf(minimumPlan);
    if (currentIndex < requiredIndex) {
      return next(new ApiError(402, "Plan upgrade required"));
    }

    return next();
  };
};
