import type { Request, Response } from "express";
import { asyncHandler } from "../../middleware/async-handler.js";
import { ApiError } from "../../utils/errors.js";
import { createWebhookEndpoint, listWebhookEndpoints } from "./webhooks.service.js";

export const listWebhooksHandler = asyncHandler(async (req: Request, res: Response) => {
  if (!req.tenantId) {
    throw new ApiError(400, "Missing tenant context");
  }
  const endpoints = await listWebhookEndpoints(req.tenantId);
  res.json(endpoints);
});

export const createWebhookHandler = asyncHandler(async (req: Request, res: Response) => {
  if (!req.tenantId) {
    throw new ApiError(400, "Missing tenant context");
  }
  const { url, events } = req.validated?.body as { url: string; events: string[] };
  const result = await createWebhookEndpoint(req.tenantId, { url, events });
  res.status(201).json(result);
});
