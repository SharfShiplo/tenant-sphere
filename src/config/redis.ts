import Redis from "ioredis";
import { envConfig } from "./env.js";

export const redis = new Redis(envConfig.redisUrl, {
  maxRetriesPerRequest: null,
  enableReadyCheck: true
});
