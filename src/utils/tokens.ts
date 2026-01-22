import jwt from "jsonwebtoken";
import { envConfig } from "../config/env.js";

export type AccessTokenPayload = {
  sub: string;
  orgId?: string;
  email: string;
  roles: string[];
};

export const signAccessToken = (payload: AccessTokenPayload): string => {
  return jwt.sign(payload, envConfig.jwtAccessSecret, {
    expiresIn: envConfig.accessTokenTtl
  });
};

export const signRefreshToken = (payload: { sub: string; familyId: string }): string => {
  return jwt.sign(payload, envConfig.jwtRefreshSecret, {
    expiresIn: `${envConfig.refreshTokenTtlDays}d`
  });
};

export const verifyAccessToken = (token: string): AccessTokenPayload => {
  return jwt.verify(token, envConfig.jwtAccessSecret) as AccessTokenPayload;
};

export const verifyRefreshToken = (token: string): { sub: string; familyId: string } => {
  return jwt.verify(token, envConfig.jwtRefreshSecret) as { sub: string; familyId: string };
};
