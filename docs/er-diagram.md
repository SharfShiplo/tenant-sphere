# ER Diagram

```mermaid
erDiagram
  Organization ||--o{ Membership : has
  User ||--o{ Membership : belongs
  Organization ||--o{ Role : defines
  Role ||--o{ RolePermission : grants
  Permission ||--o{ RolePermission : maps
  Organization ||--o{ Invite : issues
  User ||--o{ RefreshToken : owns
  Organization ||--o{ AuditLog : records
  Organization ||--o{ WebhookEndpoint : registers
  WebhookEndpoint ||--o{ WebhookDelivery : delivers
  Organization ||--o{ Subscription : subscribes
  Organization ||--o{ Project : owns
  Organization ||--o{ Task : owns
  Organization ||--o{ Contact : owns
```
