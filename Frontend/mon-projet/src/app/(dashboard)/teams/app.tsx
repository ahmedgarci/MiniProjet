// src/app/components/teams/ProjectTeams.tsx
"use client";
import { useEffect, useState } from "react";
import { ProjectService, type Project } from "../../services/ProjectService";
import TeamsPanel from "@/app/components/teams/ProjectTeams";

const control = "rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-4 focus:ring-teal-600/15";

export default function ProjectTeams() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectId, setProjectId] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    ProjectService.findAll()
      .then((list) => {
        setProjects(list);
        if (list.length) setProjectId(list[0].id);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Could not load projects."));
  }, []);

  return (
    <div>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Teams</h1>
          <p className="mt-1 text-slate-600">Pick a project to see its teams and manage their members.</p>
        </div>
        <select
          value={projectId}
          onChange={(e) => setProjectId(e.target.value)}
          aria-label="Select a project"
          className={control}
        >
          {projects.length === 0 && <option value="">No projects</option>}
          {projects.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </header>

      {error && (
        <p role="alert" className="mb-3 rounded-lg bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 ring-1 ring-inset ring-rose-600/20">
          {error}
        </p>
      )}

      {projectId && <TeamsPanel projectId={projectId} />}
    </div>
  );
}