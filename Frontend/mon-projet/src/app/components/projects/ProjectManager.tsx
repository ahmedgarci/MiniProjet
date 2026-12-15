"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ProjectService, type Project } from "../../services/ProjectService";
import { ServerService } from "../../services/ServersService";
import { TeamService, type TeamMember } from "../../services/TeamService";
import Avatar from "./Avatar"; // adjust the path to where your Avatar lives
import TeamsPanel from "../teams/ProjectTeams";
import { useCanManage } from "@/app/hools/CanManage";

const input = "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-4 focus:ring-teal-600/15";
const btn = "rounded-md px-2.5 py-1 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-700 disabled:cursor-not-allowed disabled:opacity-50";

const fullName = (m: TeamMember) => [m.firstName, m.lastName].filter(Boolean).join(" ") || m.email;

export default function ProjectManager() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [serverCounts, setServerCounts] = useState<Record<string, number>>({});
  const [collaborators, setCollaborators] = useState<Record<string, TeamMember[]>>({});
  const [loading, setLoading] = useState(true);
  const [loadingCollabs, setLoadingCollabs] = useState(true);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Project | "new" | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");

  // Teams panel: only the selected project is kept here, the panel owns the rest
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Teams -> members, then dedupe the users per project
  const loadCollaborators = useCallback(async () => {
    try {
      const allTeams = await TeamService.findAll();
      const results = await Promise.allSettled(allTeams.map((t) => TeamService.getMembers(t.id)));

      const byProject: Record<string, Map<string, TeamMember>> = {};
      allTeams.forEach((t, i) => {
        const r = results[i];
        if (r.status !== "fulfilled") return;
        const map = (byProject[t.projectId] ??= new Map());
        for (const m of r.value) map.set(m.id, m);
      });

      const out: Record<string, TeamMember[]> = {};
      for (const [pid, map] of Object.entries(byProject)) out[pid] = [...map.values()];
      console.log("Collaborators by project:", out);
      setCollaborators(out);
    } catch (err) {
      console.error("Could not load collaborators:", err);
    } finally {
      setLoadingCollabs(false);
    }
  }, []);
  const canManage = useCanManage();
  // Load projects + server counts, and collaborators in parallel
  useEffect(() => {
    async function load() {
      try {
        const [list, servers] = await Promise.all([
          ProjectService.findAll(),
          ServerService.findAll().catch(() => []),
        ]);
        console.log("Projects loaded:", list);
        setProjects(list);
        const counts: Record<string, number> = {};
        for (const s of servers) counts[s.projectId] = (counts[s.projectId] ?? 0) + 1;
        setServerCounts(counts);
      } catch (err) {
        console.error("Could not load projects:", err);
        setError(err instanceof Error ? err.message : "Could not load projects.");
      } finally {
        setLoading(false);
      }
    }

    load();
    loadCollaborators();
  }, [loadCollaborators]);

  const visible = useMemo(
    () => projects.filter((p) => `${p.name} ${p.description}`.toLowerCase().includes(query.toLowerCase())),
    [projects, query]
  );

  function closeModal() {
    if (saving) return;
    setEditing(null);
    setFormError("");
  }

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const name = d.name.trim();
    const description = d.description.trim();
    if (!name) return setFormError("Enter a project name.");
    if (name.length > 100) return setFormError("The name must be 100 characters or fewer.");
    if (!description) return setFormError("Enter a description.");

    setSaving(true);
    setFormError("");
    try {
      if (editing === "new") {
        const created = await ProjectService.create({ name, description });
        setProjects((l) => [created, ...l]);
        setNotice(`${created.name} created.`);
      } else if (editing) {
        const updated = await ProjectService.update(editing.id, { name, description });
        setProjects((l) => l.map((p) => (p.id === editing.id ? { ...p, ...updated } : p)));
        setNotice(`${name} updated.`);
      }
      setEditing(null);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not save the project.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(p: Project) {
    setBusyId(p.id);
    setError("");
    try {
      await ProjectService.remove(p.id);
      setProjects((l) => l.filter((x) => x.id !== p.id));
      if (selectedId === p.id) setSelectedId(null);
      setConfirmId(null);
      setNotice(`${p.name} deleted.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete the project.");
    } finally {
      setBusyId(null);
    }
  }

  const current = editing && editing !== "new" ? editing : null;
  const selected = projects.find((p) => p.id === selectedId) ?? null;

  return (
    <div>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Projects</h1>
          <p className="mt-1 text-slate-600">Group your servers by project.</p>
        </div>
        {canManage && (
          <button
            onClick={() => { setFormError(""); setEditing("new"); }}
            className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          >
            New project
          </button>
        )}
      </header>

      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search projects"
        aria-label="Search projects"
        className="mb-4 w-full max-w-sm rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-4 focus:ring-teal-600/15"
      />

      {error && (
        <p role="alert" className="mb-3 rounded-lg bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 ring-1 ring-inset ring-rose-600/20">
          {error}
        </p>
      )}
      <p className="mb-3 min-h-5 text-sm text-teal-800" role="status">{notice}</p>

      {loading && <p className="py-14 text-center text-sm text-slate-500">Loading projects...</p>}
<div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
  {visible.map((p) => {
    const count = serverCounts[p.id] ?? 0;
    const busy = busyId === p.id;
    const people = collaborators[p.id] ?? [];
    const isSelected = selectedId === p.id;

    return (
      <div
        key={p.id}
        className={`flex min-w-0 flex-col overflow-hidden rounded-2xl border bg-white transition hover:shadow-md ${
          isSelected ? "border-teal-600 ring-2 ring-teal-600/20" : "border-slate-200"
        }`}
      >
        {/* Body */}
        <div className="flex flex-1 flex-col p-6">
          <div className="flex items-start justify-between gap-3">
            <h2 className="min-w-0 truncate text-xl font-semibold text-slate-900" title={p.name}>
              {p.name}
            </h2>
            <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
              {count} {count === 1 ? "server" : "servers"}
            </span>
          </div>

          <p className="mt-2 line-clamp-3 flex-1 text-sm text-slate-600">{p.description}</p>

          {/* Collaborators */}
          <div className="mt-5 flex items-center gap-3">
            <div className="flex -space-x-2">
              {people.slice(0, 4).map((m) => (
                <span key={m.id} title={fullName(m)}>
                  <Avatar name={fullName(m)} size="h-8 w-8 text-xs" ring />
                </span>
              ))}
              {people.length > 4 && (
                <span className="grid h-8 w-8 place-items-center rounded-full bg-slate-200 text-xs font-medium text-slate-700 ring-2 ring-white">
                  +{people.length - 4}
                </span>
              )}
            </div>
            <p className="text-sm text-slate-500">
              {loadingCollabs
                ? "Loading..."
                : `${people.length} ${people.length === 1 ? "collaborator" : "collaborators"}`}
            </p>
          </div>
        </div>

        {/* Actions: their own row, always inside the card */}
        <div className="border-t border-slate-100 bg-slate-50/60 px-4 py-3">
          {confirmId === p.id ? (
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm text-slate-600">Delete this project?</p>
              <div className="flex gap-1">
                <button disabled={busy} onClick={() => remove(p)} className={`${btn} bg-rose-600 text-white hover:bg-rose-700`}>
                  {busy ? "Deleting" : "Confirm"}
                </button>
                <button disabled={busy} onClick={() => setConfirmId(null)} className={`${btn} text-slate-600 hover:bg-slate-200`}>
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              <button onClick={() => setSelectedId(p.id)} className={`${btn} bg-white text-teal-700 ring-1 ring-inset ring-slate-200 hover:bg-teal-50`}>
                Teams
              </button>
              <button onClick={() => { setFormError(""); setEditing(p); }} className={`${btn} bg-white text-slate-700 ring-1 ring-inset ring-slate-200 hover:bg-slate-100`}>
                Edit
              </button>
              <button onClick={() => setConfirmId(p.id)} className={`${btn} bg-white text-rose-600 ring-1 ring-inset ring-slate-200 hover:bg-rose-50`}>
                Delete
              </button>
            </div>
          )}
        </div>
      </div>
    );
  })}
</div>

      {!loading && visible.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-300 px-6 py-14 text-center">
          <p className="font-medium text-slate-900">No projects found</p>
          <p className="mt-1 text-sm text-slate-500">Clear the search or create a new project.</p>
        </div>
      )}

      {selected && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40"
          onMouseDown={(e) => e.target === e.currentTarget && setSelectedId(null)}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="teams-title"
            className="absolute right-0 top-0 h-full w-full max-w-md overflow-y-auto bg-white p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="teams-title" className="text-xl font-semibold text-slate-900">{selected.name}</h2>
                <p className="mt-1 text-sm text-slate-600">Teams and members of this project</p>
              </div>
              <button onClick={() => setSelectedId(null)} aria-label="Close" className={`${btn} text-slate-600 hover:bg-slate-100`}>
                Close
              </button>
            </div>

            <TeamsPanel projectId={selected.id} onChanged={loadCollaborators} />
          </aside>
        </div>
      )}

      {editing && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-slate-900/50 p-4"
          onMouseDown={(e) => e.target === e.currentTarget && closeModal()}
        >
          <form
            key={current?.id ?? "new"}
            onSubmit={save}
            noValidate
            role="dialog"
            aria-modal="true"
            aria-labelledby="np-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <h2 id="np-title" className="text-xl font-semibold text-slate-900">
              {current ? "Edit project" : "New project"}
            </h2>
            <div className="mt-5 space-y-4">
              {formError && (
                <p role="alert" className="rounded-lg bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 ring-1 ring-inset ring-rose-600/20">
                  {formError}
                </p>
              )}
              <div>
                <label htmlFor="pname" className="mb-1.5 block text-sm font-medium">Name</label>
                <input id="pname" name="name" autoFocus maxLength={100} defaultValue={current?.name ?? ""} placeholder="Customer Portal" className={input} />
              </div>
              <div>
                <label htmlFor="pdesc" className="mb-1.5 block text-sm font-medium">Description</label>
                <textarea id="pdesc" name="description" rows={3} defaultValue={current?.description ?? ""} placeholder="What does this project do?" className={input} />
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={closeModal} disabled={saving} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50 disabled:opacity-70">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-70">
                {saving && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
                {saving ? "Saving" : current ? "Save changes" : "Create project"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}