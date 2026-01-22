import type { Request, Response, NextFunction } from "express";
import { ApiError } from "../utils/errors.js";
import { logger } from "../libs/logger.js";

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
) => {
  const status = err instanceof ApiError ? err.status : 500;
  const payload = {
    message: err.message ?? "Unexpected error",
    ...(err instanceof ApiError && err.details ? { details: err.details } : {})
  };

  logger.error({ err, path: req.path }, "request_failed");
  res.status(status).json(payload);
};
