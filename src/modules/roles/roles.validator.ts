import { z } from "zod";
import { permissions } from "./permissions.js";

export const updateRolePermissionsSchema = z.object({
  body: z.object({
    permissionKeys: z.array(z.enum(permissions)).min(1)
  })
});
