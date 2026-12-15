"use client";
import { useEffect, useState } from "react";
import { initialProjects } from "../../lib/projects";
import { envs, initialServers } from "../../lib/servers";
import type { App } from "../../lib/applications";

const input = "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-4 focus:ring-teal-600/15";

export default function AppModal({ onClose, onAdd }: { onClose: () => void; onAdd: (a: App) => void }) {
  const [error, setError] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (!d.name.trim()) return setError("Enter an application name.");
    if (!/^[\w.-]+\/[\w.-]+$/.test(d.repo)) return setError("Enter the repository as owner/name, like company/portal.");
    onAdd({ id: crypto.randomUUID(), name: d.name.trim(), projectId: d.project, env: d.env, server: d.server, repo: d.repo,
      version: "—", status: "stopped", deployments: [] });
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/50 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form onSubmit={submit} role="dialog" aria-modal="true" aria-labelledby="app-title" className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <h2 id="app-title" className="text-xl font-semibold text-slate-900">New application</h2>
        <p className="mt-1 text-sm text-slate-600">You can deploy the first version after creating it.</p>
        <div className="mt-5 space-y-4">
          {error && <p role="alert" className="rounded-lg bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 ring-1 ring-inset ring-rose-600/20">{error}</p>}
          <div><label htmlFor="aname" className="mb-1.5 block text-sm font-medium">Name</label><input id="aname" name="name" autoFocus placeholder="Customer Portal" className={input} /></div>
          <div><label htmlFor="arepo" className="mb-1.5 block text-sm font-medium">Git repository</label><input id="arepo" name="repo" placeholder="company/portal" className={input} /></div>
          <div><label htmlFor="aproj" className="mb-1.5 block text-sm font-medium">Project</label>
            <select id="aproj" name="project" className={input}>{initialProjects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label htmlFor="aenv" className="mb-1.5 block text-sm font-medium">Environment</label>
              <select id="aenv" name="env" className={input}>{envs.map((e) => <option key={e}>{e}</option>)}</select></div>
            <div><label htmlFor="aserver" className="mb-1.5 block text-sm font-medium">Server</label>
              <select id="aserver" name="server" className={input}>{initialServers.map((s) => <option key={s.id}>{s.name}</option>)}</select></div>
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50">Cancel</button>
          <button type="submit" className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800">Create application</button>
        </div>
      </form>
    </div>
  );
}