import { Router } from "express";
import { validate } from "../../middleware/validate.js";
import { loginSchema, registerSchema, refreshSchema, logoutSchema } from "./auth.validator.js";
import { loginHandler, registerHandler, refreshHandler, logoutHandler } from "./auth.controller.js";

const router = Router();

router.post("/auth/register", validate(registerSchema), registerHandler);
router.post("/auth/login", validate(loginSchema), loginHandler);
router.post("/auth/refresh", validate(refreshSchema), refreshHandler);
router.post("/auth/logout", validate(logoutSchema), logoutHandler);

export default router;
