export type Role = "Owner" | "Admin" | "Developer" | "Viewer";
export const roles: Role[] = ["Admin", "Developer", "Viewer"];

export type Member = { id: string; name: string; email: string; role: Role };
export type Project = { id: string; name: string; description: string; members: Member[] };
export type EnvVar = { key: string; value: string };
export type Environment = {
  id: string; projectId: string; name: string; url: string; branch: string;
  autoDeploy: boolean; health: number; servers: number; vars: EnvVar[];
};

// Sample data: replace with your API / database calls.
export const initialProjects: Project[] = [
  { id: "p1", name: "Customer Portal", description: "Web app and public API used by customers.", members: [
    { id: "m1", name: "Sami Ben Ali", email: "sami@company.com", role: "Owner" },
    { id: "m2", name: "Lina Haddad", email: "lina@company.com", role: "Admin" },
    { id: "m3", name: "Youssef Trabelsi", email: "youssef@company.com", role: "Developer" },
    { id: "m4", name: "Nour Gharbi", email: "nour@company.com", role: "Viewer" },
  ] },
  { id: "p2", name: "Billing Service", description: "Invoices, payments and subscriptions.", members: [
    { id: "m5", name: "Lina Haddad", email: "lina@company.com", role: "Owner" },
    { id: "m6", name: "Karim Messaoudi", email: "karim@company.com", role: "Developer" },
  ] },
  { id: "p3", name: "Internal Tools", description: "Back-office and data import jobs.", members: [
    { id: "m7", name: "Sami Ben Ali", email: "sami@company.com", role: "Owner" },
  ] },
];

export const initialEnvironments: Environment[] = [
  { id: "e1", projectId: "p1", name: "Production", url: "app.example.com", branch: "main", autoDeploy: false, health: 96, servers: 3,
    vars: [{ key: "DATABASE_URL", value: "postgres://prod-db:5432/app" }, { key: "API_KEY", value: "sk_live_83hd92" }] },
  { id: "e2", projectId: "p1", name: "Staging", url: "staging.example.com", branch: "release", autoDeploy: true, health: 54, servers: 2,
    vars: [{ key: "DATABASE_URL", value: "postgres://staging-db:5432/app" }] },
  { id: "e3", projectId: "p2", name: "Production", url: "billing.example.com", branch: "main", autoDeploy: false, health: 88, servers: 2, vars: [] },
  { id: "e4", projectId: "p3", name: "Development", url: "dev.example.com", branch: "develop", autoDeploy: true, health: 91, servers: 1,
    vars: [{ key: "DEBUG", value: "true" }] },
];