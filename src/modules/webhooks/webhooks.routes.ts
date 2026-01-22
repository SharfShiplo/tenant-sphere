import { Router } from "express";
import { authenticate } from "../../middleware/auth.js";
import { tenantContext } from "../../middleware/tenant.js";
import { requirePermission } from "../../middleware/rbac.js";
import { requirePlan } from "../../middleware/plan.js";
import { validate } from "../../middleware/validate.js";
import { createWebhookSchema } from "./webhooks.validator.js";
import { listWebhooksHandler, createWebhookHandler } from "./webhooks.controller.js";

const router = Router();

router.get(
  "/webhooks",
  authenticate,
  tenantContext,
  requirePermission("webhook:manage"),
  requirePlan("PRO"),
  listWebhooksHandler
);

router.post(
  "/webhooks",
  authenticate,
  tenantContext,
  requirePermission("webhook:manage"),
  requirePlan("PRO"),
  validate(createWebhookSchema),
  createWebhookHandler
);

export default router;
