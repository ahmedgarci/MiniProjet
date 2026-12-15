"use client";
import { useEffect, useMemo, useState } from "react";
import { UserService, RoleService, type User, type Role } from "../../services/UserService";

const control = "rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-4 focus:ring-teal-600/15";
const btn = "rounded-md px-2.5 py-1 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-700 disabled:cursor-not-allowed disabled:opacity-50";

const roleBadge: Record<string, string> = {
  ADMIN: "bg-rose-50 text-rose-800 ring-rose-600/20",
  DEVOPS: "bg-teal-50 text-teal-800 ring-teal-600/20",
  VIEWER: "bg-slate-100 text-slate-700 ring-slate-500/20",
};

const fullName = (u: User) => [u.firstName, u.lastName].filter(Boolean).join(" ") || u.email;
const initials = (u: User) =>
  (fullName(u).split(/\s+/).map((w) => w[0]).slice(0, 2).join("") || "?").toUpperCase();

export default function UserManager() {
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const [u, r] = await Promise.all([UserService.findAll(), RoleService.findAll()]);
        console.log("Users loaded:", u);
        console.log("Roles loaded:", r);
        setUsers(u);
        setRoles(r);
      } catch (err) {
        console.error("Could not load users:", err);
        setError(err instanceof Error ? err.message : "Could not load users.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const visible = useMemo(
    () =>
      users.filter(
        (u) =>
          (roleFilter === "All" || u.role.name === roleFilter) &&
          `${fullName(u)} ${u.email}`.toLowerCase().includes(query.toLowerCase())
      ),
    [users, query, roleFilter]
  );

  const stats = [
    { label: "Total", value: users.length },
    ...roles.map((r) => ({ label: r.name, value: users.filter((u) => u.role.id === r.id).length })),
  ];

  async function changeRole(u: User, roleId: string) {
    if (roleId === u.role.id) return;
    const role = roles.find((r) => r.id === roleId);
    if (!role) return;

    setBusyId(u.id);
    setError("");
    setNotice("");
    try {
      await UserService.updateRole(u.id, roleId);
      setUsers((l) => l.map((x) => (x.id === u.id ? { ...x, role } : x)));
      setNotice(`${fullName(u)} is now ${role.name}.`);
    } catch (err) {
      // e.g. "You cannot demote the last admin."
      setError(err instanceof Error ? err.message : "Could not change the role.");
    } finally {
      setBusyId(null);
    }
  }

  async function remove(u: User) {
    setBusyId(u.id);
    setError("");
    setNotice("");
    try {
      await UserService.remove(u.id);
      setUsers((l) => l.filter((x) => x.id !== u.id));
      setConfirmId(null);
      setNotice(`${fullName(u)} deleted.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete the user.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <header className="mb-6">
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Users</h1>
        <p className="mt-1 text-slate-600">Manage who has access and what they can do.</p>
      </header>

      <dl className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-slate-200 bg-white px-4 py-3">
            <dd className="text-2xl font-semibold tabular-nums">{s.value}</dd>
            <dt className="text-sm text-slate-500">{s.label}</dt>
          </div>
        ))}
      </dl>

      <div className="mb-4 flex flex-wrap gap-3">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name or email"
          aria-label="Search users"
          className={`${control} min-w-[220px] flex-1`}
        />
        <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} aria-label="Filter by role" className={control}>
          <option value="All">All roles</option>
          {roles.map((r) => (
            <option key={r.id} value={r.name}>{r.name}</option>
          ))}
        </select>
      </div>

      {error && (
        <p role="alert" className="mb-3 rounded-lg bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 ring-1 ring-inset ring-rose-600/20">
          {error}
        </p>
      )}
      <p className="mb-3 min-h-5 text-sm text-teal-800" role="status">{notice}</p>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full min-w-[760px]">
          <thead className="border-b border-slate-200 bg-slate-50">
            <tr>
              {["User", "Current role", "Change role", "Joined", "Actions"].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-medium text-slate-500">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
            {visible.map((u) => {
              const busy = busyId === u.id;
              return (
                <tr key={u.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <span className="grid h-9 w-9 place-items-center rounded-full bg-teal-700 text-xs font-medium text-white">
                        {initials(u)}
                      </span>
                      <div>
                        <p className="font-medium text-slate-900">{fullName(u)}</p>
                        <p className="text-xs text-slate-500">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${roleBadge[u.role.name] ?? roleBadge.VIEWER}`}>
                      {u.role.name}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <select
                      value={u.role.id}
                      disabled={busy}
                      onChange={(e) => changeRole(u, e.target.value)}
                      aria-label={`Role for ${fullName(u)}`}
                      className={`${control} disabled:opacity-50`}
                    >
                      {roles.map((r) => (
                        <option key={r.id} value={r.id}>{r.name}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3.5 tabular-nums text-slate-500">
                    {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "-"}
                  </td>
                  <td className="px-4 py-3.5">
                    {confirmId === u.id ? (
                      <span className="flex items-center gap-1">
                        <button disabled={busy} onClick={() => remove(u)} className={`${btn} bg-rose-600 text-white hover:bg-rose-700`}>
                          {busy ? "Deleting" : "Confirm"}
                        </button>
                        <button disabled={busy} onClick={() => setConfirmId(null)} className={`${btn} text-slate-600 hover:bg-slate-100`}>
                          Cancel
                        </button>
                      </span>
                    ) : (
                      <button disabled={busy} onClick={() => setConfirmId(u.id)} className={`${btn} text-rose-600 hover:bg-rose-50`}>
                        Delete
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {loading && <p className="px-6 py-14 text-center text-sm text-slate-500">Loading users...</p>}
        {!loading && visible.length === 0 && (
          <div className="px-6 py-14 text-center">
            <p className="font-medium text-slate-900">No users found</p>
            <p className="mt-1 text-sm text-slate-500">Clear the search or change the role filter.</p>
          </div>
        )}
      </div>
    </div>
  );
}