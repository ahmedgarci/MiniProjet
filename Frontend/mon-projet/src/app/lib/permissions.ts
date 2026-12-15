const RANK = { VIEWER: 1, DEVOPS: 2, ADMIN: 3 } as const;
export type RoleName = keyof typeof RANK;

// DevOps inherits Viewer, Admin inherits DevOps (same hierarchy as the backend)
export const can = (role: string | undefined, min: RoleName) =>
  (RANK[role as RoleName] ?? 0) >= RANK[min];