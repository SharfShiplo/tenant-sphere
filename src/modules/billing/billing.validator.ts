import { z } from "zod";
import { planCatalog } from "./billing.config.js";

export const createSubscriptionSchema = z.object({
  body: z.object({
    plan: z.enum(Object.keys(planCatalog) as [keyof typeof planCatalog, ...string[]]),
    seats: z.number().int().min(1)
  })
});
