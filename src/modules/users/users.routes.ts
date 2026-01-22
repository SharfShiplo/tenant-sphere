import { Router } from "express";
import { authenticate } from "../../middleware/auth.js";
import { tenantContext } from "../../middleware/tenant.js";
import { requirePermission } from "../../middleware/rbac.js";
import { getMeHandler, listUsersHandler, exportMeHandler, deleteMeHandler } from "./users.controller.js";

const router = Router();

router.get("/users/me", authenticate, getMeHandler);
router.get("/users/me/export", authenticate, exportMeHandler);
router.delete("/users/me", authenticate, deleteMeHandler);

router.get(
  "/users",
  authenticate,
  tenantContext,
  requirePermission("user:read"),
  listUsersHandler
);

export default router;
