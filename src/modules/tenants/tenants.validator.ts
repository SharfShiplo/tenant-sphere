import { z } from "zod";

export const createOrganizationSchema = z.object({
  body: z.object({
    name: z.string().min(2),
    slug: z.string().min(2),
    ownerEmail: z.string().email(),
    ownerPassword: z.string().min(8),
    ownerName: z.string().optional()
  })
});

export const inviteUserSchema = z.object({
  body: z.object({
    email: z.string().email(),
    roleName: z.string().optional()
  })
});

export const joinOrganizationSchema = z.object({
  body: z.object({
    token: z.string().min(10),
    name: z.string().optional(),
    password: z.string().min(8)
  })
});
