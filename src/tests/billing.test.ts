import { jest } from "@jest/globals";
import supertest from "supertest";

const stripeMock = {
  customers: { create: jest.fn() },
  subscriptions: { create: jest.fn() },
  webhooks: { constructEvent: jest.fn() }
};

stripeMock.customers.create.mockResolvedValue({ id: "cus_test" });
stripeMock.subscriptions.create.mockResolvedValue({
  id: "sub_test",
  status: "active",
  current_period_end: 1900000000,
  items: { data: [{ price: { id: "price_pro" }, quantity: 5 }] }
});

await jest.unstable_mockModule("../config/stripe.js", () => ({ stripe: stripeMock }));

const { createApp } = await import("../app.js");
const { prisma } = await import("../db/prisma.js");

describe("Billing", () => {
  it("creates a subscription with mocked Stripe", async () => {
    const app = createApp();
    const createRes = await supertest(app).post("/api/v1/organizations").send({
      name: "BillingCo",
      slug: "billingco",
      ownerEmail: "owner@billingco.com",
      ownerPassword: "StrongPass!123"
    });

    const loginRes = await supertest(app).post("/api/v1/auth/login").send({
      email: "owner@billingco.com",
      password: "StrongPass!123",
      organizationSlug: "billingco"
    });

    const subscribeRes = await supertest(app)
      .post("/api/v1/billing/subscribe")
      .set("authorization", `Bearer ${loginRes.body.accessToken}`)
      .set("x-tenant-id", createRes.body.organization.id)
      .send({ plan: "PRO", seats: 5 });

    expect(subscribeRes.status).toBe(201);
    expect(subscribeRes.body.id).toBe("sub_test");

    const org = await prisma.organization.findUnique({
      where: { id: createRes.body.organization.id }
    });

    expect(org?.planTier).toBe("PRO");
    expect(org?.stripeCustomerId).toBe("cus_test");
  });
});
