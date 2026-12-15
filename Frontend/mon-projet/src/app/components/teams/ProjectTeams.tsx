"use client";
import { useEffect, useState } from "react";
import { TeamService, type Team, type TeamMember } from "../../services/TeamService";
import { UserService, type User } from "../../services/UserService";

const control = "rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-4 focus:ring-teal-600/15";
const btn = "rounded-md px-2.5 py-1 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-700 disabled:cursor-not-allowed disabled:opacity-50";

const nameOf = (m: { firstName?: string; lastName?: string; email: string }) =>
  [m.firstName, m.lastName].filter(Boolean).join(" ") || m.email;

export default function TeamsPanel({
  projectId,
  onChanged,
}: {
  projectId: string;
  onChanged?: () => void; // called after a member is added or removed
}) {
  const [teams, setTeams] = useState<Team[]>([]);
  const [members, setMembers] = useState<Record<string, TeamMember[]>>({});
  const [users, setUsers] = useState<User[] | null>(null);
  const [pick, setPick] = useState<Record<string, string>>({});
  const [openId, setOpenId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    setNotice("");
    setOpenId(null);
    setTeams([]);
    setMembers({});
    TeamService.findAll(projectId)
      .then((data) => { if (!cancelled) setTeams(data); })
      .catch((err) => { if (!cancelled) setError(err instanceof Error ? err.message : "Could not load teams."); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [projectId]);

  async function ensureUsers() {
    if (users) return;
    try {
      setUsers(await UserService.findAll());
    } catch (err) {
      setUsers([]);
      setError(err instanceof Error ? err.message : "Could not load users.");
    }
  }

  async function toggleTeam(team: Team) {
    if (openId === team.id) return setOpenId(null);
    setOpenId(team.id);
    setNotice("");
    ensureUsers();
    if (members[team.id]) return;
    try {
      const list = await TeamService.getMembers(team.id);
      setMembers((m) => ({ ...m, [team.id]: list }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load members.");
    }
  }

  async function addMember(team: Team) {
    const userId = pick[team.id];
    const user = users?.find((u) => u.id === userId);
    if (!userId || !user) return;

    setBusyKey(team.id);
    setError("");
    setNotice("");
    try {
      await TeamService.addMember(team.id, userId);
      setMembers((m) => ({
        ...m,
        [team.id]: [...(m[team.id] ?? []), { id: user.id, firstName: user.firstName, lastName: user.lastName, email: user.email }],
      }));
      setPick((p) => ({ ...p, [team.id]: "" }));
      setNotice(`${nameOf(user)} added to ${team.name}.`);
      onChanged?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add the member.");
    } finally {
      setBusyKey(null);
    }
  }

  async function removeMember(team: Team, member: TeamMember) {
    setBusyKey(`${team.id}:${member.id}`);
    setError("");
    setNotice("");
    try {
      await TeamService.removeMember(team.id, member.id);
      setMembers((m) => ({ ...m, [team.id]: (m[team.id] ?? []).filter((x) => x.id !== member.id) }));
      setNotice(`${nameOf(member)} removed from ${team.name}.`);
      onChanged?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not remove the member.");
    } finally {
      setBusyKey(null);
    }
  }

  return (
    <div>
      {error && <p role="alert" className="mt-4 rounded-lg bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 ring-1 ring-inset ring-rose-600/20">{error}</p>}
      <p className="mt-3 min-h-5 text-sm text-teal-800" role="status">{notice}</p>

      {loading && <p className="py-10 text-center text-sm text-slate-500">Loading teams...</p>}

      <ul className="mt-2 space-y-3">
        {!loading && teams.map((t) => {
          const list = members[t.id];
          const isOpen = openId === t.id;
          const available = (users ?? []).filter((u) => !list?.some((m) => m.id === u.id));
          const adding = busyKey === t.id;

          return (
            <li key={t.id} className="rounded-xl border border-slate-200 p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="font-medium text-slate-900">{t.name}</p>
                <button onClick={() => toggleTeam(t)} aria-expanded={isOpen} className={`${btn} text-teal-700 hover:bg-teal-50`}>
                  {isOpen ? "Hide members" : "Manage members"}
                </button>
              </div>

              {isOpen && (
                <div className="mt-3 border-t border-slate-100 pt-3">
                  <ul className="space-y-1.5 text-sm text-slate-700">
                    {!list && <li className="text-slate-500">Loading...</li>}
                    {list?.length === 0 && <li className="text-slate-500">No members yet.</li>}
                    {list?.map((m) => (
                      <li key={m.id} className="flex items-center justify-between gap-2">
                        <span className="min-w-0 truncate">
                          <span className="font-medium text-slate-900">{nameOf(m)}</span>
                          {(m.firstName || m.lastName) && <span className="text-slate-500"> · {m.email}</span>}
                        </span>
                        <button
                          disabled={busyKey === `${t.id}:${m.id}`}
                          onClick={() => removeMember(t, m)}
                          aria-label={`Remove ${nameOf(m)} from ${t.name}`}
                          className={`${btn} shrink-0 text-rose-600 hover:bg-rose-50`}
                        >
                          {busyKey === `${t.id}:${m.id}` ? "Removing" : "Remove"}
                        </button>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-4 flex gap-2">
                    <select
                      value={pick[t.id] ?? ""}
                      onChange={(e) => setPick((p) => ({ ...p, [t.id]: e.target.value }))}
                      disabled={!users || !list || adding}
                      aria-label={`Add a user to ${t.name}`}
                      className={`${control} min-w-0 flex-1`}
                    >
                      <option value="">{!users ? "Loading users..." : available.length ? "Select a user" : "No users to add"}</option>
                      {available.map((u) => <option key={u.id} value={u.id}>{nameOf(u)} ({u.email})</option>)}
                    </select>
                    <button
                      onClick={() => addMember(t)}
                      disabled={!pick[t.id] || adding}
                      className="rounded-lg bg-teal-700 px-3.5 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {adding ? "Adding" : "Add"}
                    </button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {!loading && !error && teams.length === 0 && (
        <div className="mt-5 rounded-xl border border-dashed border-slate-300 px-6 py-10 text-center">
          <p className="font-medium text-slate-900">No teams in this project</p>
          <p className="mt-1 text-sm text-slate-500">Teams assigned to it will appear here.</p>
        </div>
      )}
    </div>
  );
}