import type { Request, Response } from "express";
import { asyncHandler } from "../../middleware/async-handler.js";
import { getPagination } from "../../utils/pagination.js";
import { ApiError } from "../../utils/errors.js";
import { listAuditLogs } from "./audits.service.js";

export const listAuditLogsHandler = asyncHandler(async (req: Request, res: Response) => {
  if (!req.tenantId) {
    throw new ApiError(400, "Missing tenant context");
  }
  const { page, pageSize, skip } = getPagination(req.query);
  const result = await listAuditLogs(req.tenantId, skip, pageSize);
  res.json({ ...result, page, pageSize });
});
