import type { Request, Response, NextFunction } from "express";
import { ApiError } from "../utils/errors.js";
import { getUserPermissions } from "../modules/roles/roles.service.js";

export const requirePermission = (permission: string) => {
  return async (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user || !req.tenantId) {
      return next(new ApiError(401, "Missing tenant or auth context"));
    }

    const permissions = await getUserPermissions(req.user.sub, req.tenantId);
    if (!permissions.includes(permission)) {
      return next(new ApiError(403, "Insufficient permissions"));
    }
    return next();
  };
};
