"use client";
import { useState } from "react";
import type { Environment } from "../../lib/projects";

const input = "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-4 focus:ring-teal-600/15";

export default function EnvironmentCard({ env, project, onChange, onDelete }: {
  env: Environment; project: string; onChange: (e: Environment) => void; onDelete: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [reveal, setReveal] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [k, setK] = useState("");
  const [v, setV] = useState("");
  const tone = env.health >= 85 ? "text-emerald-700" : env.health >= 70 ? "text-amber-700" : "text-rose-700";

  function addVar(e: React.FormEvent) {
    e.preventDefault();
    const key = k.trim().toUpperCase().replace(/\s+/g, "_");
    if (!key || env.vars.some((x) => x.key === key)) return;
    onChange({ ...env, vars: [...env.vars, { key, value: v }] });
    setK(""); setV("");
  }

  return (
    <article className="rounded-2xl border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-4 p-6">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">{env.name}</h3>
          <p className="text-sm text-slate-500">{project} · {env.url} · branch {env.branch}</p>
        </div>
        <div className="flex items-center gap-6">
          <div className="text-right"><p className={`text-2xl font-semibold tabular-nums ${tone}`}>{env.health}%</p><p className="text-xs text-slate-500">Health</p></div>
          <div className="text-right"><p className="text-2xl font-semibold tabular-nums">{env.servers}</p><p className="text-xs text-slate-500">Servers</p></div>
          <label className="flex items-center gap-2.5 text-sm text-slate-700">
            <button type="button" role="switch" aria-checked={env.autoDeploy} onClick={() => onChange({ ...env, autoDeploy: !env.autoDeploy })}
              className={`relative h-6 w-11 rounded-full transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${env.autoDeploy ? "bg-teal-600" : "bg-slate-300"}`}>
              <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${env.autoDeploy ? "left-[22px]" : "left-0.5"}`} />
            </button>
            Auto-deploy
          </label>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-slate-100 px-6 py-3">
        <button onClick={() => setOpen(!open)} aria-expanded={open} className="rounded-md px-2 py-1 text-sm font-medium text-teal-700 hover:bg-teal-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-700">
          {open ? "Hide" : "Show"} variables ({env.vars.length})
        </button>
        {confirm ? (
          <span className="flex items-center gap-1">
            <button onClick={onDelete} className="rounded-md bg-rose-600 px-2.5 py-1 text-sm font-medium text-white hover:bg-rose-700">Delete environment</button>
            <button onClick={() => setConfirm(false)} className="rounded-md px-2.5 py-1 text-sm font-medium text-slate-600 hover:bg-slate-100">Cancel</button>
          </span>
        ) : (
          <button onClick={() => setConfirm(true)} className="rounded-md px-2.5 py-1 text-sm font-medium text-rose-600 hover:bg-rose-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-600">Delete</button>
        )}
      </div>

      {open && (
        <div className="border-t border-slate-100 bg-slate-50 p-6">
          <div className="mb-3 flex items-center justify-between">
            <h4 className="text-sm font-semibold text-slate-900">Environment variables</h4>
            <button onClick={() => setReveal(!reveal)} className="text-sm font-medium text-teal-700 hover:underline">{reveal ? "Hide values" : "Show values"}</button>
          </div>
          {env.vars.length === 0 && <p className="mb-3 text-sm text-slate-500">No variables yet. Add the first one below.</p>}
          <ul className="mb-4 space-y-2">
            {env.vars.map((x) => (
              <li key={x.key} className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm">
                <span className="w-44 shrink-0 truncate font-medium text-slate-900">{x.key}</span>
                <span className="min-w-0 flex-1 truncate text-slate-600">{reveal ? x.value || "(empty)" : "••••••••"}</span>
                <button onClick={() => onChange({ ...env, vars: env.vars.filter((y) => y.key !== x.key) })} className="rounded-md px-2 py-0.5 font-medium text-rose-600 hover:bg-rose-50">Remove</button>
              </li>
            ))}
          </ul>
          <form onSubmit={addVar} className="flex flex-wrap gap-2">
            <input value={k} onChange={(e) => setK(e.target.value)} placeholder="KEY" aria-label="Variable name" className={`${input} w-44`} />
            <input value={v} onChange={(e) => setV(e.target.value)} placeholder="value" aria-label="Variable value" className={`${input} min-w-[160px] flex-1`} />
            <button type="submit" className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800">Add variable</button>
          </form>
        </div>
      )}
    </article>
  );
}