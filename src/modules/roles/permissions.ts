export const permissions = [
  "org:read",
  "org:update",
  "user:invite",
  "user:read",
  "user:write",
  "role:read",
  "role:write",
  "billing:manage",
  "audit:read",
  "webhook:manage",
  "resource:read",
  "resource:write"
] as const;

export type PermissionKey = (typeof permissions)[number];
