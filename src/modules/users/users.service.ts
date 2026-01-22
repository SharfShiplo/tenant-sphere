import { prisma } from "../../db/prisma.js";

export const getUserById = async (userId: string) => {
  return prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      name: true,
      status: true,
      lastLoginAt: true,
      createdAt: true,
      updatedAt: true
    }
  });
};

export const listOrgUsers = async (organizationId: string, skip: number, take: number) => {
  const [items, total] = await Promise.all([
    prisma.membership.findMany({
      where: { organizationId },
      skip,
      take,
      include: {
        role: true,
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            status: true,
            lastLoginAt: true,
            createdAt: true,
            updatedAt: true
          }
        }
      }
    }),
    prisma.membership.count({ where: { organizationId } })
  ]);
  return { items, total };
};

export const exportUserData = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      name: true,
      status: true,
      lastLoginAt: true,
      createdAt: true,
      updatedAt: true
    }
  });
  if (!user) {
    return null;
  }
  const memberships = await prisma.membership.findMany({
    where: { userId },
    include: { organization: true, role: true }
  });
  const projects = await prisma.project.findMany({ where: { createdByUserId: userId } });
  const tasks = await prisma.task.findMany({ where: { createdByUserId: userId } });
  const contacts = await prisma.contact.findMany({ where: { createdByUserId: userId } });
  return { user, memberships, projects, tasks, contacts };
};

export const deleteUserData = async (userId: string) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    return null;
  }
  const anonymizedEmail = `deleted+${user.id}@example.invalid`;
  await prisma.user.update({
    where: { id: userId },
    data: {
      email: anonymizedEmail,
      name: null,
      status: "DEACTIVATED",
      passwordHash: ""
    }
  });
  await prisma.membership.deleteMany({ where: { userId } });
  return { userId };
};
