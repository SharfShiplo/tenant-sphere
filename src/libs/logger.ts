import pino from "pino";
import { envConfig } from "../config/env.js";

export const logger = pino({
  level: envConfig.logLevel,
  redact: {
    paths: ["req.headers.authorization", "req.headers.cookie"],
    remove: true
  }
});
