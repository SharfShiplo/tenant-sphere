# Multi-Tenant SaaS Backend

Production-grade Node.js + Express backend for multi-tenant SaaS with RBAC, Stripe billing, audit logs, webhooks, and secure APIs.

## Architecture Overview

```mermaid
flowchart LR
  Client --> API[Express API]
  API --> PG[(PostgreSQL)]
  API --> Redis[(Redis)]
  API --> Stripe[(Stripe)]
  API --> Queue[BullMQ Worker]
  Queue --> Webhooks[Outbound Webhooks]
```

## Setup

1. Start dependencies:
   - `docker-compose -f docker-compose.dev.yml up -d`
2. Configure environment:
   - `.env.development`, `.env.staging`, and `.env.production` are included from `docs/env.sample`
   - Update secrets and DB/Redis URLs for your environment
3. Install and generate:
   - `npm ci`
   - `npm run prisma:generate`
4. Run migrations:
   - `npm run prisma:migrate`
5. Start:
   - `npm run dev`

## Onboarding Flows

- **Create Organization**: `POST /api/v1/organizations`
- **Invite User**: `POST /api/v1/organizations/invite`
- **Join Organization**: `POST /api/v1/organizations/join`
- **Login**: `POST /api/v1/auth/login` with `organizationSlug` for tenant-scoped token

## Billing and Limits

- Plans: Free / Pro / Enterprise
- Seat limit enforced during invite/join
- Stripe webhooks update org plan & subscription state
- Webhooks management requires Pro/Enterprise

## API Authentication

- Access token (JWT) via `Authorization: Bearer <token>`
- Refresh tokens for rotation
- Tenant context via:
  - `x-tenant-id` header
  - JWT `orgId` claim
  - `x-session-tenant` header

## Docs

- `docs/architecture.md`
- `docs/er-diagram.md`
- `docs/tenant-isolation.md`
- `docs/permission-matrix.md`
- `docs/deployment.md`

## Swagger

- `GET /api/docs`

## Tests

- Ensure PostgreSQL + Redis are running (Docker recommended)
- `npm test`
