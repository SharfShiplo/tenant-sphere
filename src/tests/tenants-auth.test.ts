import supertest from "supertest";

const buildApp = async () => {
  const { createApp } = await import("../app.js");
  return createApp();
};

describe("Tenants and Auth", () => {
  it("creates an organization and allows login with tenant context", async () => {
    const app = await buildApp();
    const createRes = await supertest(app).post("/api/v1/organizations").send({
      name: "Acme",
      slug: "acme",
      ownerEmail: "owner@acme.com",
      ownerPassword: "StrongPass!123",
      ownerName: "Owner"
    });

    expect(createRes.status).toBe(201);
    expect(createRes.body.organization?.id).toBeTruthy();
    expect(createRes.body.owner?.passwordHash).toBeUndefined();

    const loginRes = await supertest(app).post("/api/v1/auth/login").send({
      email: "owner@acme.com",
      password: "StrongPass!123",
      organizationSlug: "acme"
    });

    expect(loginRes.status).toBe(200);
    expect(loginRes.body.accessToken).toBeTruthy();
    expect(loginRes.body.refreshToken).toBeTruthy();
    expect(loginRes.body.organizationId).toBe(createRes.body.organization.id);
  });

  it("invites and joins a user within an organization", async () => {
    const app = await buildApp();
    const createRes = await supertest(app).post("/api/v1/organizations").send({
      name: "Beta",
      slug: "beta",
      ownerEmail: "owner@beta.com",
      ownerPassword: "StrongPass!123"
    });

    const loginRes = await supertest(app).post("/api/v1/auth/login").send({
      email: "owner@beta.com",
      password: "StrongPass!123",
      organizationSlug: "beta"
    });

    const inviteRes = await supertest(app)
      .post("/api/v1/organizations/invite")
      .set("authorization", `Bearer ${loginRes.body.accessToken}`)
      .set("x-tenant-id", createRes.body.organization.id)
      .send({ email: "member@beta.com" });

    expect(inviteRes.status).toBe(201);
    expect(inviteRes.body.token).toBeTruthy();

    const joinRes = await supertest(app).post("/api/v1/organizations/join").send({
      token: inviteRes.body.token,
      password: "MemberPass!123",
      name: "Member"
    });

    expect(joinRes.status).toBe(200);
    expect(joinRes.body.user?.email).toBe("member@beta.com");
  });
});
