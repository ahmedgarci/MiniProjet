"use client";
import { useEffect, useState } from "react";
import { regions } from "../../lib/servers";
import { CreateServerDto } from "@/app/services/ServersService";

const input = "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-4 focus:ring-teal-600/15";

type Props = {
  projectId: string;
  onClose: () => void;
  onAdd: (dto: CreateServerDto) => Promise<void>;
};

export default function AddServerModal({ projectId, onClose, onAdd }: Props) {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !loading && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, loading]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;

    if (!d.name.trim()) return setError("Enter a server name.");
    if (!d.provider.trim()) return setError("Enter a provider.");
    if (!/^(\d{1,3}\.){3}\d{1,3}$/.test(d.ipAddress.trim())) return setError("Enter a valid IPv4 address, like 10.0.1.15.");
    for (const [key, label] of [["cpu", "CPU"], ["ram", "RAM"], ["storage", "Storage"]] as const) {
      if (!(Number(d[key]) > 0)) return setError(`${label} must be a number greater than 0.`);
    }

    setLoading(true);
    try {
      await onAdd({
        name: d.name.trim(),
        provider: d.provider.trim(),
        region: d.region,
        ipAddress: d.ipAddress.trim(),
        cpu: Number(d.cpu),
        ram: Number(d.ram),
        storage: Number(d.storage),
        status: "offline",
        projectId,
      });
      // On success the parent closes the modal
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create the server.");
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/50 p-4" onMouseDown={(e) => e.target === e.currentTarget && !loading && onClose()}>
      <form onSubmit={submit} noValidate role="dialog" aria-modal="true" aria-labelledby="add-title" className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <h2 id="add-title" className="text-xl font-semibold text-slate-900">Add a server</h2>
        <p className="mt-1 text-sm text-slate-600">The server starts offline until you start it.</p>
        <div className="mt-5 space-y-4">
          {error && <p role="alert" className="rounded-lg bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 ring-1 ring-inset ring-rose-600/20">{error}</p>}
          <div><label htmlFor="name" className="mb-1.5 block text-sm font-medium">Name</label><input id="name" name="name" autoFocus placeholder="web-prod-03" className={input} /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label htmlFor="provider" className="mb-1.5 block text-sm font-medium">Provider</label><input id="provider" name="provider" placeholder="AWS" className={input} /></div>
            <div><label htmlFor="region" className="mb-1.5 block text-sm font-medium">Region</label><select id="region" name="region" className={input}>{regions.map((r) => <option key={r}>{r}</option>)}</select></div>
          </div>
          <div><label htmlFor="ipAddress" className="mb-1.5 block text-sm font-medium">IP address</label><input id="ipAddress" name="ipAddress" placeholder="10.0.1.15" className={input} /></div>
          <div className="grid grid-cols-3 gap-4">
            <div><label htmlFor="cpu" className="mb-1.5 block text-sm font-medium">CPU (vCPU)</label><input id="cpu" name="cpu" type="number" min="1" placeholder="2" className={input} /></div>
            <div><label htmlFor="ram" className="mb-1.5 block text-sm font-medium">RAM (GB)</label><input id="ram" name="ram" type="number" min="1" placeholder="4" className={input} /></div>
            <div><label htmlFor="storage" className="mb-1.5 block text-sm font-medium">Storage (GB)</label><input id="storage" name="storage" type="number" min="1" placeholder="50" className={input} /></div>
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onClose} disabled={loading} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50 disabled:opacity-70">Cancel</button>
          <button type="submit" disabled={loading} className="flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-70">
            {loading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
            {loading ? "Adding" : "Add server"}
          </button>
        </div>
      </form>
    </div>
  );
}