import { PrismaClient } from "@prisma/client";
import { envConfig } from "../config/env.js";

export const prisma = new PrismaClient({
  log: envConfig.nodeEnv === "development" ? ["query", "error", "warn"] : ["error", "warn"]
});
