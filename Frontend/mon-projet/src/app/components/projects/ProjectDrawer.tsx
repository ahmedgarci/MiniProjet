"use client";
import { useEffect, useState } from "react";
import { roles, type Project, type Role } from "../../lib/projects";
import Avatar from "./Avatar";

const input = "rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-4 focus:ring-teal-600/15";

export default function ProjectDrawer({ project, onClose, onChange }: {
  project: Project; onClose: () => void; onChange: (p: Project) => void;
}) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("Developer");
  const [error, setError] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function add(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Enter a valid email address.");
    if (project.members.some((m) => m.email === email)) return setError("This person is already on the team.");
    const name = email.split("@")[0].replace(/[._]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    onChange({ ...project, members: [...project.members, { id: crypto.randomUUID(), name, email, role }] });
    setEmail(""); setError("");
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <aside role="dialog" aria-modal="true" aria-labelledby="drawer-title" className="ml-auto flex h-full w-full max-w-md flex-col bg-white shadow-xl">
        <div className="flex items-start justify-between border-b border-slate-200 p-6">
          <div>
            <h2 id="drawer-title" className="text-xl font-semibold text-slate-900">{project.name}</h2>
            <p className="mt-1 text-sm text-slate-600">{project.description}</p>
          </div>
          <button onClick={onClose} aria-label="Close" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-700">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <h3 className="mb-3 font-semibold text-slate-900">Team members ({project.members.length})</h3>
          <ul className="divide-y divide-slate-100">
            {project.members.map((m) => (
              <li key={m.id} className="flex items-center gap-3 py-3">
                <Avatar name={m.name} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-900">{m.name}</p>
                  <p className="truncate text-sm text-slate-500">{m.email}</p>
                </div>
                {m.role === "Owner" ? (
                  <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 ring-1 ring-inset ring-amber-600/25">Owner</span>
                ) : (
                  <>
                    <select value={m.role} aria-label={`Role of ${m.name}`} className={input}
                      onChange={(e) => onChange({ ...project, members: project.members.map((x) => x.id === m.id ? { ...x, role: e.target.value as Role } : x) })}>
                      {roles.map((r) => <option key={r}>{r}</option>)}
                    </select>
                    <button onClick={() => onChange({ ...project, members: project.members.filter((x) => x.id !== m.id) })}
                      className="rounded-md px-2 py-1 text-sm font-medium text-rose-600 hover:bg-rose-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-600">Remove</button>
                  </>
                )}
              </li>
            ))}
          </ul>
        </div>

        <form onSubmit={add} className="border-t border-slate-200 bg-slate-50 p-6">
          <h3 className="mb-3 font-semibold text-slate-900">Add a team member</h3>
          <div className="flex gap-2">
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@company.com" aria-label="Email" className={`${input} min-w-0 flex-1`} />
            <select value={role} onChange={(e) => setRole(e.target.value as Role)} aria-label="Role" className={input}>{roles.map((r) => <option key={r}>{r}</option>)}</select>
          </div>
          {error && <p role="alert" className="mt-2 text-sm text-rose-600">{error}</p>}
          <button type="submit" className="mt-3 w-full rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700">Add member</button>
        </form>
      </aside>
    </div>
  );
}