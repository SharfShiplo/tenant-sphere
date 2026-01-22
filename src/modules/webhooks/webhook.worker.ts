import { Worker } from "bullmq";
import { redis } from "../../config/redis.js";
import { deliverWebhook } from "./webhooks.service.js";
import { logger } from "../../libs/logger.js";

export const startWebhookWorker = () => {
  const worker = new Worker(
    "webhooks",
    async (job) => {
      if (job.name !== "deliver") {
        return;
      }
      await deliverWebhook(job.data.deliveryId as string);
    },
    { connection: redis }
  );

  worker.on("failed", (job, err) => {
    logger.error({ err, jobId: job?.id }, "webhook_delivery_failed");
  });

  return worker;
};
