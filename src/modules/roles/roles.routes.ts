import { Router } from "express";
import { authenticate } from "../../middleware/auth.js";
import { tenantContext } from "../../middleware/tenant.js";
import { requirePermission } from "../../middleware/rbac.js";
import { validate } from "../../middleware/validate.js";
import { listRolesHandler, updateRolePermissionsHandler } from "./roles.controller.js";
import { updateRolePermissionsSchema } from "./roles.validator.js";

const router = Router();

router.get("/roles", authenticate, tenantContext, requirePermission("role:read"), listRolesHandler);

router.put(
  "/roles/:roleId/permissions",
  authenticate,
  tenantContext,
  requirePermission("role:write"),
  validate(updateRolePermissionsSchema),
  updateRolePermissionsHandler
);

export default router;
