import type { Request, Response } from "express";
import { asyncHandler } from "../../middleware/async-handler.js";
import { getPagination } from "../../utils/pagination.js";
import { ApiError } from "../../utils/errors.js";
import { getUserById, listOrgUsers, exportUserData, deleteUserData } from "./users.service.js";

export const getMeHandler = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(401, "Unauthorized");
  }
  const user = await getUserById(req.user.sub);
  res.json(user);
});

export const listUsersHandler = asyncHandler(async (req: Request, res: Response) => {
  if (!req.tenantId) {
    throw new ApiError(400, "Missing tenant context");
  }
  const { page, pageSize, skip } = getPagination(req.query);
  const result = await listOrgUsers(req.tenantId, skip, pageSize);
  res.json({ ...result, page, pageSize });
});

export const exportMeHandler = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(401, "Unauthorized");
  }
  const data = await exportUserData(req.user.sub);
  res.json(data);
});

export const deleteMeHandler = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(401, "Unauthorized");
  }
  const result = await deleteUserData(req.user.sub);
  res.status(202).json(result);
});
