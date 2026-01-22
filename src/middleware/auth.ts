import type { Request, Response, NextFunction } from "express";
import { verifyAccessToken } from "../utils/tokens.js";
import { ApiError } from "../utils/errors.js";

export const authenticate = (req: Request, _res: Response, next: NextFunction) => {
  const auth = req.header("authorization");
  if (!auth?.startsWith("Bearer ")) {
    return next(new ApiError(401, "Missing authorization token"));
  }

  const token = auth.replace("Bearer ", "").trim();
  try {
    req.user = verifyAccessToken(token);
    return next();
  } catch (error) {
    return next(new ApiError(401, "Invalid or expired token"));
  }
};
