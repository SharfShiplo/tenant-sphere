import { prisma } from "../db/prisma.js";

beforeEach(async () => {
  await prisma.$transaction([
    prisma.webhookDelivery.deleteMany(),
    prisma.webhookEndpoint.deleteMany(),
    prisma.auditLog.deleteMany(),
    prisma.rolePermission.deleteMany(),
    prisma.membership.deleteMany(),
    prisma.invite.deleteMany(),
    prisma.refreshToken.deleteMany(),
    prisma.subscription.deleteMany(),
    prisma.task.deleteMany(),
    prisma.project.deleteMany(),
    prisma.contact.deleteMany(),
    prisma.role.deleteMany(),
    prisma.organization.deleteMany(),
    prisma.user.deleteMany()
  ]);
});

afterAll(async () => {
  await prisma.$disconnect();
});
