// src/app/components/servers/ServerMetricsModal.tsx
"use client";
import { useEffect, useState } from "react";
import { MetricsService, type MetricPoint } from "../../services/MetricsService";
import type { Server } from "../../services/ServersService";
import LineChart from "./LineChart";

const REFRESH_MS = 5000;
const ranges = [
  { label: "Last 5 min", minutes: 5 },
  { label: "Last 30 min", minutes: 30 },
  { label: "Last 6 h", minutes: 360 },
  { label: "Last 24 h", minutes: 1440 },
];

export default function ServerMetricsModal({ server, onClose }: { server: Server; onClose: () => void }) {
  const [minutes, setMinutes] = useState(30);
  const [data, setData] = useState<MetricPoint[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const d = await MetricsService.history(server.id, minutes);
        if (!cancelled) { setData(d); setError(""); }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Could not load metrics.");
      }
    }
    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => { cancelled = true; clearInterval(timer); };
  }, [server.id, minutes]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/50 p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-labelledby="metrics-title"
        className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="metrics-title" className="text-xl font-semibold text-slate-900">{server.name}</h2>
            <p className="mt-1 text-sm text-slate-600">CPU and memory usage, refreshed every {REFRESH_MS / 1000} s</p>
          </div>
          <div className="flex items-center gap-2">
            <select value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} aria-label="Time range"
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm">
              {ranges.map((r) => <option key={r.minutes} value={r.minutes}>{r.label}</option>)}
            </select>
            <button onClick={onClose} className="rounded-md px-2.5 py-1 text-sm font-medium text-slate-600 hover:bg-slate-100">
              Close
            </button>
          </div>
        </div>

        {error && <p role="alert" className="mt-4 rounded-lg bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 ring-1 ring-inset ring-rose-600/20">{error}</p>}
        {!data && !error && <p className="py-14 text-center text-sm text-slate-500">Loading metrics...</p>}

        {data && (
          <div className="mt-5 space-y-6">
            <LineChart label="CPU" color="#0d9488" points={data.map((p) => ({ t: p.t, value: p.cpu }))} />
            <LineChart label="Memory" color="#f59e0b" points={data.map((p) => ({ t: p.t, value: p.ram }))} />
          </div>
        )}
      </div>
    </div>
  );
}