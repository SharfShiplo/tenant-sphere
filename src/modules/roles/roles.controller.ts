import type { Request, Response } from "express";
import { asyncHandler } from "../../middleware/async-handler.js";
import { ApiError } from "../../utils/errors.js";
import { listRoles, updateRolePermissions } from "./roles.service.js";
import { logAuditEvent } from "../audits/audits.service.js";

export const listRolesHandler = asyncHandler(async (req: Request, res: Response) => {
  if (!req.tenantId) {
    throw new ApiError(400, "Missing tenant context");
  }
  const roles = await listRoles(req.tenantId);
  res.json(roles);
});

export const updateRolePermissionsHandler = asyncHandler(async (req: Request, res: Response) => {
  if (!req.tenantId) {
    throw new ApiError(400, "Missing tenant context");
  }
  const { permissionKeys } = req.validated?.body as { permissionKeys: string[] };
  const roleId = req.params.roleId;
  const role = await updateRolePermissions(req.tenantId, roleId, permissionKeys);
  await logAuditEvent({
    organizationId: req.tenantId,
    actorUserId: req.user?.sub,
    action: "role.permissions_update",
    resourceType: "role",
    resourceId: roleId,
    metadata: { permissionKeys },
    ipAddress: req.ip,
    userAgent: req.get("user-agent") ?? undefined
  });
  res.json(role);
});
