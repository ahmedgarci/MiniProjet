"use client";
import { Fragment, useMemo, useState } from "react";
import { initialApps, type App, type AppStatus } from "../../lib/applications";
import { initialProjects } from "../../lib/projects";
import { envs } from "../../lib/servers";
import AppModal from "./AppModal";
import DeployModal from "./DepoloyModal";

const badge: Record<AppStatus, string> = {
  running: "bg-emerald-50 text-emerald-800 ring-emerald-600/20",
  deploying: "bg-sky-50 text-sky-800 ring-sky-600/20",
  failed: "bg-rose-50 text-rose-800 ring-rose-600/20",
  stopped: "bg-slate-100 text-slate-700 ring-slate-500/20",
};
const label: Record<AppStatus, string> = { running: "Running", deploying: "Deploying", failed: "Failed", stopped: "Stopped" };
const btn = "rounded-md px-2.5 py-1 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-700";
const control = "rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-4 focus:ring-teal-600/15";

export default function AppManager() {
  const [apps, setApps] = useState<App[]>(initialApps);
  const [query, setQuery] = useState("");
  const [project, setProject] = useState("all");
  const [env, setEnv] = useState("all");
  const [status, setStatus] = useState("all");
  const [adding, setAdding] = useState(false);
  const [deploying, setDeploying] = useState<App | null>(null);
  const [historyId, setHistoryId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  const projectName = (id: string) => initialProjects.find((p) => p.id === id)?.name ?? "—";
  const visible = useMemo(() => apps.filter((a) =>
    (project === "all" || a.projectId === project) && (env === "all" || a.env === env) && (status === "all" || a.status === status) &&
    `${a.name} ${a.repo}`.toLowerCase().includes(query.toLowerCase())), [apps, query, project, env, status]);

  const patch = (id: string, p: Partial<App>) => setApps((l) => l.map((a) => (a.id === id ? { ...a, ...p } : a)));

  // TODO: replace this simulation with a call to your deployment API.
  function deploy(app: App, version: string, kind = "Deployed") {
    patch(app.id, { status: "deploying" });
    setNotice(`Deploying ${app.name} ${version}…`);
    setTimeout(() => {
      setApps((l) => l.map((a) => a.id !== app.id ? a : {
        ...a, version, status: "running",
        deployments: [{ id: crypto.randomUUID(), version, result: "success", when: "just now", by: "Sami" }, ...a.deployments],
      }));
      setNotice(`${kind} ${app.name} ${version}.`);
    }, 1800);
  }

  const toggle = (a: App) => { patch(a.id, { status: a.status === "stopped" ? "running" : "stopped" }); setNotice(`${a.name} ${a.status === "stopped" ? "started" : "stopped"}.`); };
  const remove = (a: App) => { setApps((l) => l.filter((x) => x.id !== a.id)); setConfirmId(null); setNotice(`${a.name} deleted.`); };

  return (
    <div>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Applications</h1>
          <p className="mt-1 text-slate-600">Deploy, roll back and control every application.</p>
        </div>
        <button onClick={() => setAdding(true)} className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700">New application</button>
      </header>

      <div className="mb-3 flex flex-wrap gap-3">
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name or repository" aria-label="Search applications" className={`${control} min-w-[220px] flex-1`} />
        <select value={project} onChange={(e) => setProject(e.target.value)} aria-label="Filter by project" className={control}>
          <option value="all">All projects</option>{initialProjects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <select value={env} onChange={(e) => setEnv(e.target.value)} aria-label="Filter by environment" className={control}>
          <option value="all">All environments</option>{envs.map((e) => <option key={e}>{e}</option>)}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status" className={control}>
          <option value="all">All statuses</option>{(Object.keys(label) as AppStatus[]).map((s) => <option key={s} value={s}>{label[s]}</option>)}
        </select>
      </div>
      <p className="mb-3 min-h-5 text-sm text-teal-800" role="status">{notice}</p>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full min-w-[960px]">
          <thead className="border-b border-slate-200 bg-slate-50">
            <tr>{["Application", "Project", "Environment", "Server", "Version", "Status", "Actions"].map((h) => <th key={h} className="px-4 py-3 text-left text-xs font-medium text-slate-500">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
            {visible.map((a) => (
              <Fragment key={a.id}>
                <tr className="hover:bg-slate-50">
                  <td className="px-4 py-3.5"><p className="font-medium text-slate-900">{a.name}</p><p className="text-xs text-slate-500">{a.repo}</p></td>
                  <td className="px-4 py-3.5">{projectName(a.projectId)}</td>
                  <td className="px-4 py-3.5">{a.env}</td>
                  <td className="px-4 py-3.5">{a.server}</td>
                  <td className="px-4 py-3.5 tabular-nums">{a.version}</td>
                  <td className="px-4 py-3.5"><span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${badge[a.status]}`}>{label[a.status]}</span></td>
                  <td className="px-4 py-3.5">
                    {confirmId === a.id ? (
                      <span className="flex items-center gap-1">
                        <button onClick={() => remove(a)} className={`${btn} bg-rose-600 text-white hover:bg-rose-700`}>Delete</button>
                        <button onClick={() => setConfirmId(null)} className={`${btn} text-slate-600 hover:bg-slate-100`}>Cancel</button>
                      </span>
                    ) : (
                      <span className="flex flex-wrap items-center gap-1">
                        <button disabled={a.status === "deploying"} onClick={() => setDeploying(a)} className={`${btn} text-teal-700 hover:bg-teal-50 disabled:opacity-40`}>Deploy</button>
                        <button onClick={() => setHistoryId(historyId === a.id ? null : a.id)} aria-expanded={historyId === a.id} className={`${btn} text-slate-600 hover:bg-slate-100`}>History</button>
                        {a.status !== "deploying" && <button onClick={() => toggle(a)} className={`${btn} text-slate-600 hover:bg-slate-100`}>{a.status === "stopped" ? "Start" : "Stop"}</button>}
                        <button onClick={() => setConfirmId(a.id)} className={`${btn} text-rose-600 hover:bg-rose-50`}>Delete</button>
                      </span>
                    )}
                  </td>
                </tr>
                {historyId === a.id && (
                  <tr className="bg-slate-50">
                    <td colSpan={7} className="px-6 py-4">
                      <h3 className="mb-2 text-sm font-semibold text-slate-900">Deployment history</h3>
                      {a.deployments.length === 0 ? <p className="text-sm text-slate-500">Nothing deployed yet. Use Deploy to ship the first version.</p> : (
                        <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
                          {a.deployments.map((d) => (
                            <li key={d.id} className="flex flex-wrap items-center gap-x-6 gap-y-1 px-4 py-2.5">
                              <span className="w-20 font-medium tabular-nums text-slate-900">{d.version}</span>
                              <span className={`text-sm font-medium ${d.result === "success" ? "text-emerald-700" : "text-rose-700"}`}>{d.result === "success" ? "Succeeded" : "Failed"}</span>
                              <span className="flex-1 text-sm text-slate-500">{d.when} by {d.by}</span>
                              {d.result === "success" && d.version !== a.version && a.status !== "deploying" && (
                                <button onClick={() => deploy(a, d.version, "Rolled back")} className={`${btn} text-teal-700 hover:bg-teal-50`}>Roll back to this version</button>
                              )}
                              {d.version === a.version && d.result === "success" && <span className="text-sm text-slate-500">Current</span>}
                            </li>
                          ))}
                        </ul>
                      )}
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
        {visible.length === 0 && (
          <div className="px-6 py-14 text-center">
            <p className="font-medium text-slate-900">No applications match your filters</p>
            <p className="mt-1 text-sm text-slate-500">Clear the filters or create a new application.</p>
          </div>
        )}
      </div>

      {adding && <AppModal onClose={() => setAdding(false)} onAdd={(a) => { setApps((l) => [a, ...l]); setAdding(false); setNotice(`${a.name} created. Deploy its first version.`); }} />}
      {deploying && <DeployModal app={deploying} onClose={() => setDeploying(null)} onDeploy={(v) => { deploy(deploying, v); setDeploying(null); }} />}
    </div>
  );
}