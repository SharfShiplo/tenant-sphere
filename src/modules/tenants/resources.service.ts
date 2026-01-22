import { prisma } from "../../db/prisma.js";
import { ApiError } from "../../utils/errors.js";

export const listProjects = async (organizationId: string, skip: number, take: number) => {
  const [items, total] = await Promise.all([
    prisma.project.findMany({
      where: { organizationId },
      skip,
      take,
      orderBy: { createdAt: "desc" }
    }),
    prisma.project.count({ where: { organizationId } })
  ]);
  return { items, total };
};

export const createProject = async (
  organizationId: string,
  createdByUserId: string,
  input: { name: string; description?: string }
) => {
  return prisma.project.create({
    data: { ...input, organizationId, createdByUserId }
  });
};

export const createTask = async (
  organizationId: string,
  createdByUserId: string,
  input: { title: string; projectId?: string; assigneeUserId?: string }
) => {
  if (input.projectId) {
    const project = await prisma.project.findFirst({
      where: { id: input.projectId, organizationId }
    });
    if (!project) {
      throw new ApiError(404, "Project not found");
    }
  }
  return prisma.task.create({
    data: { ...input, organizationId, createdByUserId }
  });
};

export const createContact = async (
  organizationId: string,
  createdByUserId: string,
  input: { name: string; email?: string; phone?: string }
) => {
  return prisma.contact.create({
    data: { ...input, organizationId, createdByUserId }
  });
};
