export type Status = "online" | "warning" | "offline";

export type Server = {
  id: string; name: string; ip: string; region: string; env: string;
  cpu: number; ram: number; disk: number; status: Status; uptime: string;
};

export const regions = ["Paris", "Frankfurt", "Tunis", "London"];
export const envs = ["Production", "Staging", "Development"];

// Sample data: replace with your API / database calls.
export const initialServers: Server[] = [
  { id: "1", name: "web-prod-01", ip: "10.0.1.11", region: "Paris", env: "Production", cpu: 42, ram: 61, disk: 38, status: "online", uptime: "48 d" },
  { id: "2", name: "web-prod-02", ip: "10.0.1.12", region: "Paris", env: "Production", cpu: 91, ram: 84, disk: 55, status: "warning", uptime: "48 d" },
  { id: "3", name: "db-prod-01", ip: "10.0.2.10", region: "Paris", env: "Production", cpu: 58, ram: 77, disk: 82, status: "online", uptime: "112 d" },
  { id: "4", name: "api-staging-01", ip: "10.1.1.21", region: "Frankfurt", env: "Staging", cpu: 23, ram: 40, disk: 29, status: "online", uptime: "9 d" },
  { id: "5", name: "worker-staging-01", ip: "10.1.1.22", region: "Frankfurt", env: "Staging", cpu: 0, ram: 0, disk: 31, status: "offline", uptime: "—" },
  { id: "6", name: "dev-01", ip: "10.2.1.5", region: "Tunis", env: "Development", cpu: 14, ram: 33, disk: 47, status: "online", uptime: "21 d" },
];