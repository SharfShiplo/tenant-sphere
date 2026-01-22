import { Router } from "express";
import { validate } from "../../middleware/validate.js";
import {
  createOrganizationSchema,
  inviteUserSchema,
  joinOrganizationSchema
} from "./tenants.validator.js";
import { createOrgHandler, inviteUserHandler, acceptInviteHandler } from "./tenants.controller.js";
import { authenticate } from "../../middleware/auth.js";
import { tenantContext } from "../../middleware/tenant.js";
import { requirePermission } from "../../middleware/rbac.js";

const router = Router();

/**
 * @openapi
 * /api/v1/organizations:
 *   post:
 *     summary: Create organization with owner
 */
router.post("/organizations", validate(createOrganizationSchema), createOrgHandler);

/**
 * @openapi
 * /api/v1/organizations/invite:
 *   post:
 *     summary: Invite user to organization
 */
router.post(
  "/organizations/invite",
  authenticate,
  tenantContext,
  requirePermission("user:invite"),
  validate(inviteUserSchema),
  inviteUserHandler
);

/**
 * @openapi
 * /api/v1/organizations/join:
 *   post:
 *     summary: Join organization via invite token
 */
router.post("/organizations/join", validate(joinOrganizationSchema), acceptInviteHandler);

export default router;
