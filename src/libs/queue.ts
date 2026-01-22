import { Queue } from "bullmq";
import { redis } from "../config/redis.js";

export const webhookQueue = new Queue("webhooks", {
  connection: redis,
  defaultJobOptions: {
    attempts: 5,
    backoff: {
      type: "exponential",
      delay: 5000
    },
    removeOnComplete: true,
    removeOnFail: false
  }
});
