# Tenant Isolation Policy

- All tenant-scoped data models include `organizationId`.
- Repositories and services must always scope queries with `organizationId`.
- `tenantContext` middleware extracts tenant context from:
  - `x-tenant-id` header
  - `x-session-tenant` header
  - JWT claims
- RBAC checks are executed against membership within the tenant.
- Cross-tenant access is blocked by `requirePermission` + membership lookup.
