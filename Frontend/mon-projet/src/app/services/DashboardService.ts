// src/app/services/DashboardService.ts
import { request } from "./helper/http";
import type { Server } from "./ServersService";

export type Row = { label: string; value: number };

export type DashboardSummary = {
  totals: {
    servers: number; cpu: number; ram: number; storage: number;
    projects: number; teams: number; users: number | null;
  };
  byStatus: Row[];
  byProvider: Row[];
  byRegion: Row[];
  byProject: Row[];
  byRole: Row[] | null;
  largest: Server[];
  attention: Server[];
  providers: string[];
};

export type DashboardFilters = { projectId?: string; provider?: string; status?: string };

export const DashboardService = {
  summary(f: DashboardFilters = {}) {
    const params = new URLSearchParams();
    if (f.projectId) params.set("projectId", f.projectId);
    if (f.provider) params.set("provider", f.provider);
    if (f.status) params.set("status", f.status);
    const qs = params.toString();
    return request<DashboardSummary>(`/dashboard/summary${qs ? `?${qs}` : ""}`);
  },
};