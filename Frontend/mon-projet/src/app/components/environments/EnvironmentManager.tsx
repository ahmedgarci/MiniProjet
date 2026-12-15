"use client";
import { useState } from "react";
import { initialEnvironments, initialProjects, type Environment } from "../../lib/projects";
import EnvironmentCard from "./EnvironmentCard";

const input = "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-4 focus:ring-teal-600/15";

export default function EnvironmentManager() {
  const [envs, setEnvs] = useState<Environment[]>(initialEnvironments);
  const [filter, setFilter] = useState("all");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  const projectName = (id: string) => initialProjects.find((p) => p.id === id)?.name ?? "Unknown project";
  const visible = envs.filter((e) => filter === "all" || e.projectId === filter);

  function create(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (!d.name.trim()) return setError("Enter an environment name.");
    if (!d.url.trim()) return setError("Enter the environment URL.");
    // TODO: save with your API.
    setEnvs([{ id: crypto.randomUUID(), projectId: d.project, name: d.name.trim(), url: d.url.trim(), branch: d.branch.trim() || "main",
      autoDeploy: !!d.auto, health: 100, servers: 0, vars: [] }, ...envs]);
    setCreating(false); setError("");
  }

  return (
    <div>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Environments</h1>
          <p className="mt-1 text-slate-600">Configure where each project runs and how it is deployed.</p>
        </div>
        <button onClick={() => setCreating(true)} className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700">New environment</button>
      </header>

      <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter by project"
        className="mb-6 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-4 focus:ring-teal-600/15">
        <option value="all">All projects</option>
        {initialProjects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
      </select>

      <div className="space-y-5">
        {visible.map((env) => (
          <EnvironmentCard key={env.id} env={env} project={projectName(env.projectId)}
            onChange={(ne) => setEnvs((l) => l.map((x) => (x.id === ne.id ? ne : x)))}
            onDelete={() => setEnvs((l) => l.filter((x) => x.id !== env.id))} />
        ))}
        {visible.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-300 px-6 py-14 text-center">
            <p className="font-medium text-slate-900">No environments in this project</p>
            <p className="mt-1 text-sm text-slate-500">Create one to start deploying.</p>
          </div>
        )}
      </div>

      {creating && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/50 p-4" onMouseDown={(e) => e.target === e.currentTarget && setCreating(false)}>
          <form onSubmit={create} role="dialog" aria-modal="true" aria-labelledby="ne-title" className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h2 id="ne-title" className="text-xl font-semibold text-slate-900">New environment</h2>
            <div className="mt-5 space-y-4">
              {error && <p role="alert" className="rounded-lg bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 ring-1 ring-inset ring-rose-600/20">{error}</p>}
              <div><label htmlFor="eproj" className="mb-1.5 block text-sm font-medium">Project</label>
                <select id="eproj" name="project" className={input}>{initialProjects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
              <div><label htmlFor="ename" className="mb-1.5 block text-sm font-medium">Name</label><input id="ename" name="name" autoFocus placeholder="Staging" className={input} /></div>
              <div><label htmlFor="eurl" className="mb-1.5 block text-sm font-medium">URL</label><input id="eurl" name="url" placeholder="staging.example.com" className={input} /></div>
              <div><label htmlFor="ebranch" className="mb-1.5 block text-sm font-medium">Git branch</label><input id="ebranch" name="branch" placeholder="main" className={input} /></div>
              <label className="flex items-center gap-2.5 text-sm text-slate-700"><input type="checkbox" name="auto" className="h-4 w-4 rounded border-slate-300 accent-teal-700" />Deploy automatically on every push</label>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => setCreating(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50">Cancel</button>
              <button type="submit" className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800">Create environment</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}