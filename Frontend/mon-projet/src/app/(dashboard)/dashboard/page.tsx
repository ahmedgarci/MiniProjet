"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { DashboardService, type DashboardSummary } from "../../services/DashboardService";
import { ProjectService, type Project } from "../../services/ProjectService";

type Status = "online" | "warning" | "offline";

// Adjust to the status values your backend stores
const toStatus = (s?: string): Status => {
  const v = (s ?? "").toLowerCase();
  if (v === "online" || v === "running") return "online";
  if (v === "warning" || v === "overloaded") return "warning";
  return "offline";
};

const dot: Record<Status, string> = { online: "bg-emerald-500", warning: "bg-amber-500", offline: "bg-rose-500" };
const meta: Record<Status, { label: string; color: string; badge: string }> = {
  online: { label: "Online", color: "#059669", badge: "bg-emerald-50 text-emerald-800 ring-emerald-600/20" },
  warning: { label: "Overloaded", color: "#f59e0b", badge: "bg-amber-50 text-amber-800 ring-amber-600/25" },
  offline: { label: "Offline", color: "#f43f5e", badge: "bg-rose-50 text-rose-800 ring-rose-600/20" },
};

const control = "rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-4 focus:ring-teal-600/15";

/* ---------- Charts (no dependency) ---------- */

function Donut({ data }: { data: { label: string; value: number; color: string }[] }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  const r = 40;
  const C = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div className="flex items-center gap-6">
      <svg viewBox="0 0 100 100" className="h-36 w-36 shrink-0" role="img" aria-label="Servers by status">
        <circle cx="50" cy="50" r={r} fill="none" stroke="#e2e8f0" strokeWidth="14" />
        {total > 0 &&
          data.map((d) => {
            const len = (d.value / total) * C;
            const el = (
              <circle key={d.label} cx="50" cy="50" r={r} fill="none" stroke={d.color} strokeWidth="14"
                strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-offset} transform="rotate(-90 50 50)" />
            );
            offset += len;
            return el;
          })}
        <text x="50" y="48" textAnchor="middle" className="fill-slate-900 text-[16px] font-semibold">{total}</text>
        <text x="50" y="60" textAnchor="middle" className="fill-slate-500 text-[7px]">servers</text>
      </svg>
      <ul className="space-y-2 text-sm">
        {data.map((d) => (
          <li key={d.label} className="flex items-center gap-2 text-slate-700">
            <span className="h-3 w-3 rounded-full" style={{ background: d.color }} />
            {d.label}
            <span className="ml-1 font-medium tabular-nums text-slate-900">{d.value}</span>
            <span className="tabular-nums text-slate-400">({total ? Math.round((d.value / total) * 100) : 0}%)</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function BarList({ items, color = "bg-teal-600" }: { items: { label: string; value: number }[]; color?: string }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  if (items.length === 0) return <p className="text-sm text-slate-500">No data.</p>;
  return (
    <ul className="space-y-3">
      {items.map((i) => (
        <li key={i.label}>
          <div className="mb-1 flex justify-between text-sm">
            <span className="truncate text-slate-700">{i.label}</span>
            <span className="font-medium tabular-nums text-slate-900">{i.value}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div className={`h-full rounded-full ${color}`} style={{ width: `${(i.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [projectId, setProjectId] = useState("All");
  const [provider, setProvider] = useState("All");
  const [status, setStatus] = useState("All");

  // Projects are only needed for the filter dropdown and project names
  useEffect(() => {
    ProjectService.findAll().then(setProjects).catch((e) => console.error("Could not load projects:", e));
  }, []);

  // One request per filter change
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    DashboardService.summary({
      projectId: projectId === "All" ? undefined : projectId,
      provider: provider === "All" ? undefined : provider,
      status: status === "All" ? undefined : status,
    })
      .then((s) => {
        console.log("Dashboard summary:", s);
        if (cancelled) return;
        setSummary(s);
        setError("");
      })
      .catch((e) => {
        if (!cancelled) setError(e instanceof Error ? e.message : "Could not load the dashboard.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [projectId, provider, status]);

  const projectName = useMemo(() => new Map(projects.map((p) => [p.id, p.name])), [projects]);

  const filtersActive = projectId !== "All" || provider !== "All" || status !== "All";
  const reset = () => { setProjectId("All"); setProvider("All"); setStatus("All"); };

  // Raw status strings from the API -> online / warning / offline
  const statusCount = useMemo(() => {
    const c: Record<Status, number> = { online: 0, warning: 0, offline: 0 };
    for (const r of summary?.byStatus ?? []) c[toStatus(r.label)] += r.value;
    return c;
  }, [summary]);

  const t = summary?.totals;
  const total = t?.servers ?? 0;

  const kpis = [
    { label: "Servers online", value: `${statusCount.online}/${total}` },
    { label: "Need attention", value: statusCount.warning + statusCount.offline },
    { label: "Total vCPU", value: t?.cpu ?? 0 },
    { label: "Total memory", value: `${t?.ram ?? 0} GB` },
  ];

  const secondary = [
    { label: "Projects", value: t?.projects ?? 0 },
    { label: "Teams", value: t?.teams ?? 0 },
    { label: "Total storage", value: `${t?.storage ?? 0} GB` },
    { label: "Users", value: t?.users ?? "-" },
  ];

  const statusData = (Object.keys(meta) as Status[]).map((k) => ({
    label: meta[k].label,
    value: statusCount[k],
    color: meta[k].color,
  }));

  const largest = summary?.largest ?? [];
  const attention = summary?.attention ?? [];
  const maxCpu = Math.max(1, ...largest.map((s) => s.cpu));

  return (
    <div>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Dashboard</h1>
          <p className="mt-1 text-slate-600">Your infrastructure at a glance.</p>
        </div>
        <Link href="/servers" className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700">
          Manage servers
        </Link>
      </header>

      {/* Filters: always visible, even while reloading */}
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <select value={projectId} onChange={(e) => setProjectId(e.target.value)} aria-label="Filter by project" className={control}>
          <option value="All">All projects</option>
          {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <select value={provider} onChange={(e) => setProvider(e.target.value)} aria-label="Filter by provider" className={control}>
          <option value="All">All providers</option>
          {(summary?.providers ?? []).map((p) => <option key={p}>{p}</option>)}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status" className={control}>
          <option value="All">All statuses</option>
          <option value="online">Online</option>
          <option value="warning">Overloaded</option>
          <option value="offline">Offline</option>
        </select>
        {filtersActive && (
          <button onClick={reset} className="rounded-md px-2.5 py-1 text-sm font-medium text-teal-700 hover:bg-teal-50">Reset filters</button>
        )}
        {loading && summary && <span className="text-sm text-slate-500" role="status">Updating...</span>}
      </div>

      {error && (
        <p role="alert" className="mb-4 rounded-lg bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 ring-1 ring-inset ring-rose-600/20">{error}</p>
      )}

      {!summary ? (
        loading && <p className="py-14 text-center text-sm text-slate-500">Loading dashboard...</p>
      ) : (
        <div className={loading ? "opacity-60 transition-opacity" : "transition-opacity"}>
          {/* Fleet banner: one segment per status, sized by count */}
          <section className="rounded-2xl bg-[#0F2A2E] p-6 text-white">
            <h2 className="text-xl font-semibold">Server fleet</h2>
            {total === 0 ? (
              <p className="mt-5 text-sm text-teal-100/70">No servers match the current filters.</p>
            ) : (
              <div className="mt-5 flex gap-1.5" role="img" aria-label="Share of servers by status">
                {(Object.keys(meta) as Status[])
                  .filter((k) => statusCount[k] > 0)
                  .map((k) => (
                    <div
                      key={k}
                      title={`${meta[k].label}: ${statusCount[k]}`}
                      style={{ flexGrow: statusCount[k] }}
                      className={`h-14 rounded-md ${dot[k]}`}
                    />
                  ))}
              </div>
            )}
            <dl className="mt-6 grid grid-cols-2 gap-6 lg:grid-cols-4">
              {kpis.map((k) => (
                <div key={k.label}>
                  <dd className="text-4xl font-semibold tabular-nums">{k.value}</dd>
                  <dt className="mt-1 text-sm text-teal-100/70">{k.label}</dt>
                </div>
              ))}
            </dl>
          </section>

          {/* Secondary counters */}
          <dl className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
            {secondary.map((s) => (
              <div key={s.label} className="rounded-xl border border-slate-200 bg-white px-4 py-3">
                <dd className="text-2xl font-semibold tabular-nums text-slate-900">{s.value}</dd>
                <dt className="text-sm text-slate-500">{s.label}</dt>
              </div>
            ))}
          </dl>

          {/* Charts */}
          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <section className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="mb-4 text-lg font-semibold">Servers by status</h2>
              <Donut data={statusData} />
            </section>
            <section className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="mb-4 text-lg font-semibold">Servers by provider</h2>
              <BarList items={summary.byProvider} />
            </section>
            <section className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="mb-4 text-lg font-semibold">Servers by project</h2>
              <BarList items={summary.byProject} color="bg-emerald-600" />
            </section>
            <section className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="mb-4 text-lg font-semibold">Servers by region</h2>
              <BarList items={summary.byRegion} color="bg-amber-500" />
            </section>
            {summary.byRole && (
              <section className="rounded-xl border border-slate-200 bg-white p-5">
                <h2 className="mb-4 text-lg font-semibold">Users by role</h2>
                <BarList items={summary.byRole} color="bg-rose-500" />
              </section>
            )}
          </div>

          {/* Lists */}
          <div className="mt-8 grid gap-8 xl:grid-cols-2">
            <section>
              <h2 className="mb-3 text-lg font-semibold">Largest servers</h2>
              <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
                {largest.length === 0 && <li className="px-4 py-3.5 text-sm text-slate-500">No servers.</li>}
                {largest.map((s) => (
                  <li key={s.id} className="flex items-center justify-between gap-4 px-4 py-3.5">
                    <div>
                      <p className="font-medium">{s.name}</p>
                      <p className="text-sm text-slate-500">{s.provider} · {s.region}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-200">
                        <div className="h-full bg-teal-600" style={{ width: `${(s.cpu / maxCpu) * 100}%` }} />
                      </div>
                      <span className="w-16 text-right text-sm tabular-nums">{s.cpu} vCPU</span>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h2 className="mb-3 text-lg font-semibold">Needs attention</h2>
              <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
                {attention.length === 0 && <li className="px-4 py-3.5 text-sm text-slate-500">All the servers in this view are online.</li>}
                {attention.map((s) => {
                  const st = toStatus(s.status);
                  return (
                    <li key={s.id} className="flex items-start gap-3 px-4 py-3.5">
                      <span className={`mt-2 h-2 w-2 shrink-0 rounded-full ${dot[st]}`} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm text-slate-800">{s.name} is {meta[st].label.toLowerCase()}</p>
                        <p className="truncate text-sm text-slate-500">
                          {(s.projectId && projectName.get(s.projectId)) || "Unknown"} · {s.ipAddress}
                        </p>
                      </div>
                      <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${meta[st].badge}`}>{meta[st].label}</span>
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}