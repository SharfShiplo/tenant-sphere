import { Router } from "express";
import { authenticate } from "../../middleware/auth.js";
import { tenantContext } from "../../middleware/tenant.js";
import { requirePermission } from "../../middleware/rbac.js";
import { validate } from "../../middleware/validate.js";
import {
  createProjectSchema,
  createTaskSchema,
  createContactSchema
} from "./resources.validator.js";
import {
  listProjectsHandler,
  createProjectHandler,
  createTaskHandler,
  createContactHandler
} from "./resources.controller.js";

const router = Router();

router.get(
  "/projects",
  authenticate,
  tenantContext,
  requirePermission("resource:read"),
  listProjectsHandler
);

router.post(
  "/projects",
  authenticate,
  tenantContext,
  requirePermission("resource:write"),
  validate(createProjectSchema),
  createProjectHandler
);

router.post(
  "/tasks",
  authenticate,
  tenantContext,
  requirePermission("resource:write"),
  validate(createTaskSchema),
  createTaskHandler
);

router.post(
  "/contacts",
  authenticate,
  tenantContext,
  requirePermission("resource:write"),
  validate(createContactSchema),
  createContactHandler
);

export default router;
