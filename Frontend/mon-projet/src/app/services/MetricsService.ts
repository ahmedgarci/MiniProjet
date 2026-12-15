// src/app/services/MetricsService.ts

import { request } from "./helper/http";

export type MetricPoint = { t: string; cpu: number; ram: number };

export const MetricsService = {
  history: (serverId: string, minutes = 30) =>
    request<MetricPoint[]>(`/servers/${encodeURIComponent(serverId)}/metrics?minutes=${minutes}`),
};