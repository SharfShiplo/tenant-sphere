import type { AccessTokenPayload } from "../utils/tokens.js";

declare global {
  namespace Express {
    interface Request {
      user?: AccessTokenPayload;
      tenantId?: string | null;
      validated?: {
        body?: unknown;
        params?: unknown;
        query?: unknown;
      };
    }
  }
}

export {};
