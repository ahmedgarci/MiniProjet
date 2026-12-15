// authentication/roles.ts
export const LEVELS = ['VIEWER', 'DEVOPS', 'ADMIN'] as const; // low -> high
export type Role = (typeof LEVELS)[number];