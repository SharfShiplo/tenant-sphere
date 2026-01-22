import type { Request, Response, NextFunction } from "express";
import { ApiError } from "../utils/errors.js";

export const tenantContext = (req: Request, _res: Response, next: NextFunction) => {
  const headerTenant = req.header("x-tenant-id");
  const sessionTenant = req.header("x-session-tenant");

  req.tenantId = headerTenant ?? sessionTenant ?? req.user?.orgId ?? null;
  next();
};

export const requireTenant = (req: Request, _res: Response, next: NextFunction) => {
  if (!req.tenantId) {
    return next(new ApiError(400, "Tenant context missing"));
  }
  next();
};
