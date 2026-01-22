# System Architecture

```mermaid
flowchart LR
  Client -->|HTTPS| API[Express API]
  API --> Auth[Auth Module]
  API --> Tenants[Tenants Module]
  API --> Resources[Resources Module]
  API --> Billing[Billing Module]
  API --> Audits[Audit Module]
  API --> Webhooks[Webhook Module]

  API --> Redis[(Redis)]
  API --> PG[(PostgreSQL)]
  Billing --> Stripe[(Stripe)]
  Webhooks --> Queue[BullMQ Worker]
  Queue --> Outbound[External Webhook Targets]
```
