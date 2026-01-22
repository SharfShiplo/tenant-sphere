import { createApp } from "./app.js";
import { envConfig } from "./config/env.js";
import { prisma } from "./db/prisma.js";
import { logger } from "./libs/logger.js";
import { startWebhookWorker } from "./modules/webhooks/webhook.worker.js";

const app = createApp();
const server = app.listen(envConfig.port, () => {
  logger.info({ port: envConfig.port }, "server_started");
});

const worker = startWebhookWorker();

const shutdown = async () => {
  logger.info("shutting_down");
  server.close();
  await prisma.$disconnect();
  await worker.close();
  process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
