import type { Request, Response } from "express";
import { asyncHandler } from "../../middleware/async-handler.js";
import { getPagination } from "../../utils/pagination.js";
import { createContact, createProject, createTask, listProjects } from "./resources.service.js";
import { ApiError } from "../../utils/errors.js";
import { logAuditEvent } from "../audits/audits.service.js";
import { enqueueWebhookEvent } from "../webhooks/webhooks.service.js";

export const listProjectsHandler = asyncHandler(async (req: Request, res: Response) => {
  if (!req.tenantId) {
    throw new ApiError(400, "Missing tenant context");
  }
  const { page, pageSize, skip } = getPagination(req.query);
  const result = await listProjects(req.tenantId, skip, pageSize);
  res.json({ ...result, page, pageSize });
});

export const createProjectHandler = asyncHandler(async (req: Request, res: Response) => {
  if (!req.tenantId || !req.user) {
    throw new ApiError(400, "Missing tenant context");
  }
  const { name, description } = req.validated?.body as {
    name: string;
    description?: string;
  };
  const project = await createProject(req.tenantId, req.user.sub, { name, description });
  await enqueueWebhookEvent(req.tenantId, "project.created", { projectId: project.id });
  await logAuditEvent({
    organizationId: req.tenantId,
    actorUserId: req.user.sub,
    action: "project.create",
    resourceType: "project",
    resourceId: project.id,
    ipAddress: req.ip,
    userAgent: req.get("user-agent") ?? undefined
  });
  res.status(201).json(project);
});

export const createTaskHandler = asyncHandler(async (req: Request, res: Response) => {
  if (!req.tenantId || !req.user) {
    throw new ApiError(400, "Missing tenant context");
  }
  const { title, projectId, assigneeUserId } = req.validated?.body as {
    title: string;
    projectId?: string;
    assigneeUserId?: string;
  };
  const task = await createTask(req.tenantId, req.user.sub, { title, projectId, assigneeUserId });
  await enqueueWebhookEvent(req.tenantId, "task.created", { taskId: task.id });
  await logAuditEvent({
    organizationId: req.tenantId,
    actorUserId: req.user.sub,
    action: "task.create",
    resourceType: "task",
    resourceId: task.id,
    ipAddress: req.ip,
    userAgent: req.get("user-agent") ?? undefined
  });
  res.status(201).json(task);
});

export const createContactHandler = asyncHandler(async (req: Request, res: Response) => {
  if (!req.tenantId || !req.user) {
    throw new ApiError(400, "Missing tenant context");
  }
  const { name, email, phone } = req.validated?.body as {
    name: string;
    email?: string;
    phone?: string;
  };
  const contact = await createContact(req.tenantId, req.user.sub, { name, email, phone });
  await enqueueWebhookEvent(req.tenantId, "contact.created", { contactId: contact.id });
  await logAuditEvent({
    organizationId: req.tenantId,
    actorUserId: req.user.sub,
    action: "contact.create",
    resourceType: "contact",
    resourceId: contact.id,
    ipAddress: req.ip,
    userAgent: req.get("user-agent") ?? undefined
  });
  res.status(201).json(contact);
});
