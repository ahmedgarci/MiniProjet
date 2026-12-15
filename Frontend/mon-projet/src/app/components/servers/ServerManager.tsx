"use client";
import { useEffect, useMemo, useState } from "react";
import { ServerService, type Server, type CreateServerDto } from "../../services/ServersService";
import AddServerModal from "./AddServerModal";
import ServerMetricsModal from "../monitoring/ServerMetricsModa";
import { useCanManage } from "@/app/hools/CanManage";

type Status = "online" | "warning" | "offline";

const badge: Record<Status, string> = {
  online: "bg-emerald-50 text-emerald-800 ring-emerald-600/20",
  warning: "bg-amber-50 text-amber-800 ring-amber-600/25",
  offline: "bg-rose-50 text-rose-800 ring-rose-600/20",
};
const label: Record<Status, string> = { online: "Online", warning: "Overloaded", offline: "Offline" };

const btn = "rounded-md px-2.5 py-1 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-700 disabled:cursor-not-allowed disabled:opacity-50";
const control = "rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-4 focus:ring-teal-600/15";

// The API's `status` is a free string: adjust this mapping to the values your backend uses.
const toStatus = (s?: string): Status => {
  const v = (s ?? "").toLowerCase();
  if (v === "online" || v === "running") return "online";
  if (v === "warning" || v === "overloaded") return "warning";
  return "offline";
};

export default function ServerManager({ projectId }: { projectId: string }) {
  const [servers, setServers] = useState<Server[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [provider, setProvider] = useState("All");
  const [status, setStatus] = useState("All");
  const [adding, setAdding] = useState(false);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [metricsFor, setMetricsFor] = useState<Server | null>(null);
  const [notice, setNotice] = useState("");
  const canManage = useCanManage(); // true for DevOps and Admin only

  useEffect(() => {
    ServerService.findAll()
      .then(setServers)
      .catch((err) => {
        console.error("Could not load servers:", err);
        setError(err instanceof Error ? err.message : "Could not load servers.");
      })
      .finally(() => setLoading(false));
  }, []);

  const providers = useMemo(() => [...new Set(servers.map((s) => s.provider))].sort(), [servers]);

  const visible = useMemo(
    () =>
      servers.filter(
        (s) =>
          (provider === "All" || s.provider === provider) &&
          (status === "All" || toStatus(s.status) === status) &&
          `${s.name} ${s.ipAddress} ${s.region}`.toLowerCase().includes(query.toLowerCase())
      ),
    [servers, query, provider, status]
  );

  const count = (st: Status) => servers.filter((s) => toStatus(s.status) === st).length;
  const stats = [
    { label: "Total", value: servers.length },
    { label: "Online", value: count("online") },
    { label: "Overloaded", value: count("warning") },
    { label: "Offline", value: count("offline") },
  ];

  // Runs an API call for one server, with a busy state and error handling
  async function run(id: string, action: () => Promise<void>) {
    setBusyId(id);
    setError("");
    try {
      await action();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusyId(null);
    }
  }

  const changeStatus = (s: Server, next: Status, msg: string) =>
    run(s.id, async () => {
      const updated = await ServerService.update(s.id, { status: next });
      setServers((l) => l.map((x) => (x.id === s.id ? { ...x, ...updated } : x)));
      setNotice(msg);
    });

  const start = (s: Server) => changeStatus(s, "online", `${s.name} started.`);
  const stop = (s: Server) => changeStatus(s, "offline", `${s.name} stopped.`);
  const restart = (s: Server) => changeStatus(s, "online", `${s.name} restarted.`);

  const remove = (s: Server) =>
    run(s.id, async () => {
      await ServerService.remove(s.id);
      setServers((l) => l.filter((x) => x.id !== s.id));
      setConfirmId(null);
      setNotice(`${s.name} deleted.`);
    });

  async function add(dto: CreateServerDto) {
    // errors are thrown to the modal, which displays them
    const created = await ServerService.create(dto);
    setServers((l) => [created, ...l]);
    setAdding(false);
    setNotice(`${created.name} added.`);
  }

  return (
    <div>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Servers</h1>
          <p className="mt-1 text-slate-600">
            {canManage ? "Start, stop and monitor every server in one place." : "View and monitor every server."}
          </p>
        </div>
        {canManage && (
          <button
            onClick={() => setAdding(true)}
            className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
          >
            Add server
          </button>
        )}
      </header>

      <dl className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-slate-200 bg-white px-4 py-3">
            <dd className="text-2xl font-semibold tabular-nums">{s.value}</dd>
            <dt className="text-sm text-slate-500">{s.label}</dt>
          </div>
        ))}
      </dl>

      <div className="mb-4 flex flex-wrap gap-3">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name, IP or region"
          aria-label="Search servers"
          className={`${control} min-w-[220px] flex-1`}
        />
        <select value={provider} onChange={(e) => setProvider(e.target.value)} aria-label="Filter by provider" className={control}>
          <option value="All">All providers</option>
          {providers.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status" className={control}>
          <option value="All">All statuses</option>
          <option value="online">Online</option>
          <option value="warning">Overloaded</option>
          <option value="offline">Offline</option>
        </select>
      </div>

      {error && (
        <p role="alert" className="mb-3 rounded-lg bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 ring-1 ring-inset ring-rose-600/20">
          {error}
        </p>
      )}
      <p className="mb-3 min-h-5 text-sm text-teal-800" role="status">{notice}</p>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full min-w-[960px]">
          <thead className="border-b border-slate-200 bg-slate-50">
            <tr>
              {["Server", "IP address", "Provider", "CPU", "RAM", "Storage", "Status", "Actions"].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-medium text-slate-500">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
            {visible.map((s) => {
              const st = toStatus(s.status);
              const busy = busyId === s.id;
              return (
                <tr key={s.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-slate-900">{s.name}</p>
                    <p className="text-xs text-slate-500">{s.region}</p>
                  </td>
                  <td className="px-4 py-3.5 tabular-nums">{s.ipAddress}</td>
                  <td className="px-4 py-3.5">{s.provider}</td>
                  <td className="px-4 py-3.5 tabular-nums">{s.cpu} vCPU</td>
                  <td className="px-4 py-3.5 tabular-nums">{s.ram} GB</td>
                  <td className="px-4 py-3.5 tabular-nums">{s.storage} GB</td>
                  <td className="px-4 py-3.5">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${badge[st]}`}>
                      {label[st]}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    {canManage && confirmId === s.id ? (
                      <span className="flex items-center gap-1">
                        <button disabled={busy} onClick={() => remove(s)} className={`${btn} bg-rose-600 text-white hover:bg-rose-700`}>
                          {busy ? "Deleting" : "Delete"}
                        </button>
                        <button disabled={busy} onClick={() => setConfirmId(null)} className={`${btn} text-slate-600 hover:bg-slate-100`}>
                          Cancel
                        </button>
                      </span>
                    ) : (
                      <span className="flex items-center gap-1">
                        {/* everyone, including viewers */}
                        <button onClick={() => setMetricsFor(s)} className={`${btn} text-teal-700 hover:bg-teal-50`}>
                          Metrics
                        </button>

                        {/* DevOps and Admin only */}
                        {canManage && (
                          <>
                            {st === "offline" ? (
                              <button disabled={busy} onClick={() => start(s)} className={`${btn} text-teal-700 hover:bg-teal-50`}>
                                Start
                              </button>
                            ) : (
                              <>
                                <button disabled={busy} onClick={() => restart(s)} className={`${btn} text-teal-700 hover:bg-teal-50`}>
                                  Restart
                                </button>
                                <button disabled={busy} onClick={() => stop(s)} className={`${btn} text-slate-600 hover:bg-slate-100`}>
                                  Stop
                                </button>
                              </>
                            )}
                            <button disabled={busy} onClick={() => setConfirmId(s.id)} className={`${btn} text-rose-600 hover:bg-rose-50`}>
                              Delete
                            </button>
                          </>
                        )}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {loading && <p className="px-6 py-14 text-center text-sm text-slate-500">Loading servers...</p>}
        {!loading && visible.length === 0 && (
          <div className="px-6 py-14 text-center">
            <p className="font-medium text-slate-900">No servers match your filters</p>
            <p className="mt-1 text-sm text-slate-500">
              {canManage ? "Clear the search or add a new server." : "Clear the search or filters."}
            </p>
          </div>
        )}
      </div>

      {canManage && adding && <AddServerModal projectId={projectId} onClose={() => setAdding(false)} onAdd={add} />}
      {metricsFor && <ServerMetricsModal server={metricsFor} onClose={() => setMetricsFor(null)} />}
    </div>
  );
}