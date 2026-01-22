import dotenv from "dotenv";
import fs from "node:fs";
import path from "node:path";

const env = process.env.NODE_ENV ?? "development";
const envFile = path.resolve(process.cwd(), `.env.${env}`);
const baseEnvFile = path.resolve(process.cwd(), ".env");

if (fs.existsSync(baseEnvFile)) {
  dotenv.config({ path: baseEnvFile });
}

if (fs.existsSync(envFile)) {
  dotenv.config({ path: envFile, override: true });
}

const required = [
  "DATABASE_URL",
  "JWT_ACCESS_SECRET",
  "JWT_REFRESH_SECRET",
  "STRIPE_SECRET_KEY",
  "STRIPE_WEBHOOK_SECRET",
  "REDIS_URL",
  "ENCRYPTION_KEY"
];

for (const key of required) {
  if (!process.env[key]) {
    throw new Error(`Missing required env var: ${key}`);
  }
}

export const envConfig = {
  nodeEnv: env,
  port: Number(process.env.PORT ?? 3000),
  databaseUrl: process.env.DATABASE_URL as string,
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET as string,
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET as string,
  stripeSecretKey: process.env.STRIPE_SECRET_KEY as string,
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET as string,
  redisUrl: process.env.REDIS_URL as string,
  encryptionKey: process.env.ENCRYPTION_KEY as string,
  corsOrigins: (process.env.CORS_ORIGINS ?? "").split(",").filter(Boolean),
  logLevel: process.env.LOG_LEVEL ?? "info",
  accessTokenTtl: process.env.ACCESS_TOKEN_TTL ?? "15m",
  refreshTokenTtlDays: Number(process.env.REFRESH_TOKEN_TTL_DAYS ?? 30)
};
