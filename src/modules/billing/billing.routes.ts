import { Router } from "express";
import { authenticate } from "../../middleware/auth.js";
import { tenantContext } from "../../middleware/tenant.js";
import { requirePermission } from "../../middleware/rbac.js";
import { validate } from "../../middleware/validate.js";
import { createSubscriptionSchema } from "./billing.validator.js";
import { subscribeHandler } from "./billing.controller.js";
import { webhookHandler } from "./billing.webhook.js";

const router = Router();

router.post(
  "/billing/subscribe",
  authenticate,
  tenantContext,
  requirePermission("billing:manage"),
  validate(createSubscriptionSchema),
  subscribeHandler
);

router.post("/billing/webhook", webhookHandler);

export default router;
