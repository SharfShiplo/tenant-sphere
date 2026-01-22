import { z } from "zod";

export const createProjectSchema = z.object({
  body: z.object({
    name: z.string().min(2),
    description: z.string().optional()
  })
});

export const createTaskSchema = z.object({
  body: z.object({
    title: z.string().min(2),
    projectId: z.string().uuid().optional(),
    assigneeUserId: z.string().uuid().optional()
  })
});

export const createContactSchema = z.object({
  body: z.object({
    name: z.string().min(2),
    email: z.string().email().optional(),
    phone: z.string().optional()
  })
});
