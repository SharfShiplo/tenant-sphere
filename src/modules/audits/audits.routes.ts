import { Router } from "express";
import { authenticate } from "../../middleware/auth.js";
import { tenantContext } from "../../middleware/tenant.js";
import { requirePermission } from "../../middleware/rbac.js";
import { listAuditLogsHandler } from "./audits.controller.js";

const router = Router();

router.get(
  "/audits",
  authenticate,
  tenantContext,
  requirePermission("audit:read"),
  listAuditLogsHandler
);

export default router;
