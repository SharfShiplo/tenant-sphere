import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import { envConfig } from "./config/env.js";
import { requestLogger } from "./middleware/request-logger.js";
import { errorHandler } from "./middleware/error-handler.js";
import { ipRateLimiter, tenantRateLimiter } from "./middleware/rate-limit.js";
import { tenantContext } from "./middleware/tenant.js";
import authRoutes from "./modules/auth/auth.routes.js";
import tenantRoutes from "./modules/tenants/tenants.routes.js";
import resourceRoutes from "./modules/tenants/resources.routes.js";
import userRoutes from "./modules/users/users.routes.js";
import roleRoutes from "./modules/roles/roles.routes.js";
import auditRoutes from "./modules/audits/audits.routes.js";
import billingRoutes from "./modules/billing/billing.routes.js";
import webhookRoutes from "./modules/webhooks/webhooks.routes.js";
import swaggerUi from "swagger-ui-express";
import { openApiSpec } from "./config/openapi.js";

export const createApp = () => {
  const app = express();

  app.use(requestLogger);
  app.use(helmet());
  app.use(
    cors({
      origin: envConfig.corsOrigins.length ? envConfig.corsOrigins : false,
      credentials: true
    })
  );
  app.use(cookieParser());

  app.use("/api/v1/billing/webhook", express.raw({ type: "application/json" }));
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true }));

  app.use(ipRateLimiter);
  app.use(tenantContext);
  app.use(tenantRateLimiter);

  app.get("/health", (_req, res) => res.json({ status: "ok" }));
  app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(openApiSpec));

  app.use("/api/v1", authRoutes);
  app.use("/api/v1", tenantRoutes);
  app.use("/api/v1", resourceRoutes);
  app.use("/api/v1", userRoutes);
  app.use("/api/v1", roleRoutes);
  app.use("/api/v1", auditRoutes);
  app.use("/api/v1", billingRoutes);
  app.use("/api/v1", webhookRoutes);

  app.use(errorHandler);
  return app;
};
