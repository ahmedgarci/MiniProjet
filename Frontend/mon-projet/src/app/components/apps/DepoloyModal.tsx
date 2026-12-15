"use client";
import { useEffect, useState } from "react";
import type { App } from "../../lib/applications";

export default function DeployModal({ app, onClose, onDeploy }: { app: App; onClose: () => void; onDeploy: (version: string) => void }) {
  const [version, setVersion] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!/^v?\d+\.\d+\.\d+$/.test(version.trim())) return setError("Use a version like v2.9.0.");
    onDeploy(version.trim().startsWith("v") ? version.trim() : `v${version.trim()}`);
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/50 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form onSubmit={submit} role="dialog" aria-modal="true" aria-labelledby="dep-title" className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
        <h2 id="dep-title" className="text-xl font-semibold text-slate-900">Deploy {app.name}</h2>
        <p className="mt-1 text-sm text-slate-600">To {app.env} on {app.server}. Current version: {app.version}.</p>
        <label htmlFor="ver" className="mb-1.5 mt-5 block text-sm font-medium">Version to deploy</label>
        <input id="ver" value={version} onChange={(e) => setVersion(e.target.value)} autoFocus placeholder="v2.9.0"
          className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-4 focus:ring-teal-600/15" />
        {error && <p role="alert" className="mt-2 text-sm text-rose-600">{error}</p>}
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50">Cancel</button>
          <button type="submit" className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800">Deploy</button>
        </div>
      </form>
    </div>
  );
}