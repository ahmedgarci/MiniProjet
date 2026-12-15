export type AppStatus = "running" | "deploying" | "failed" | "stopped";
export type Deployment = { id: string; version: string; result: "success" | "failed"; when: string; by: string };
export type App = {
  id: string; name: string; projectId: string; env: string; server: string;
  repo: string; version: string; status: AppStatus; deployments: Deployment[];
};

// Sample data: replace with your API / database calls.
export const initialApps: App[] = [
  { id: "a1", name: "Customer Portal", projectId: "p1", env: "Production", server: "web-prod-01", repo: "company/portal", version: "v2.8.1", status: "running",
    deployments: [
      { id: "d1", version: "v2.8.1", result: "success", when: "2 hours ago", by: "Sami" },
      { id: "d2", version: "v2.8.0", result: "success", when: "6 days ago", by: "Lina" },
      { id: "d3", version: "v2.7.4", result: "success", when: "3 weeks ago", by: "Youssef" },
    ] },
  { id: "a2", name: "Public API", projectId: "p1", env: "Production", server: "web-prod-02", repo: "company/api", version: "v5.2.0", status: "running",
    deployments: [
      { id: "d4", version: "v5.2.0", result: "success", when: "1 day ago", by: "Youssef" },
      { id: "d5", version: "v5.1.9", result: "success", when: "2 weeks ago", by: "Youssef" },
    ] },
  { id: "a3", name: "Billing Service", projectId: "p2", env: "Staging", server: "api-staging-01", repo: "company/billing", version: "v1.14.3", status: "deploying",
    deployments: [{ id: "d6", version: "v1.14.2", result: "success", when: "4 days ago", by: "Karim" }] },
  { id: "a4", name: "Email Worker", projectId: "p2", env: "Staging", server: "worker-staging-01", repo: "company/email-worker", version: "v3.0.0", status: "failed",
    deployments: [
      { id: "d7", version: "v3.0.0", result: "failed", when: "35 min ago", by: "Karim" },
      { id: "d8", version: "v2.9.2", result: "success", when: "5 days ago", by: "Karim" },
    ] },
  { id: "a5", name: "Back-office", projectId: "p3", env: "Development", server: "dev-01", repo: "company/backoffice", version: "v0.9.7", status: "running",
    deployments: [{ id: "d9", version: "v0.9.7", result: "success", when: "3 days ago", by: "Sami" }] },
  { id: "a6", name: "Data Import", projectId: "p3", env: "Development", server: "dev-01", repo: "company/data-import", version: "v1.1.0", status: "stopped",
    deployments: [{ id: "d10", version: "v1.1.0", result: "success", when: "6 days ago", by: "Sami" }] },
];