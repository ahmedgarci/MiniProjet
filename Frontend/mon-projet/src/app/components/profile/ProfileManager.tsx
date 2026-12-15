"use client";
import { useEffect, useState } from "react";
import { ProfileService, type Profile } from "../../services/ProfileService";

const input = "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-4 focus:ring-teal-600/15 disabled:bg-slate-50 disabled:text-slate-500";
const primary = "flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-70";

const roleBadge: Record<string, string> = {
  ADMIN: "bg-rose-50 text-rose-800 ring-rose-600/20",
  DEVOPS: "bg-teal-50 text-teal-800 ring-teal-600/20",
  VIEWER: "bg-slate-100 text-slate-700 ring-slate-500/20",
};

const Spinner = () => <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />;
const Alert = ({ children }: { children: React.ReactNode }) => (
  <p role="alert" className="rounded-lg bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 ring-1 ring-inset ring-rose-600/20">{children}</p>
);
const Success = ({ children }: { children: React.ReactNode }) => (
  <p role="status" className="rounded-lg bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800 ring-1 ring-inset ring-emerald-600/20">{children}</p>
);

export default function ProfileManager() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  // Names form
  const [names, setNames] = useState({ firstName: "", lastName: "" });
  const [savingNames, setSavingNames] = useState(false);
  const [namesError, setNamesError] = useState("");
  const [namesNotice, setNamesNotice] = useState("");

  // Password form
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [savingPw, setSavingPw] = useState(false);
  const [pwError, setPwError] = useState("");
  const [pwNotice, setPwNotice] = useState("");

  useEffect(() => {
    ProfileService.get()
      .then((p) => {
        console.log("Profile loaded:", p);
        setProfile(p);
        setNames({ firstName: p.firstName, lastName: p.lastName });
      })
      .catch((e) => setLoadError(e instanceof Error ? e.message : "Could not load your profile."))
      .finally(() => setLoading(false));
  }, []);

  async function saveNames(e: React.FormEvent) {
    e.preventDefault();
    setNamesError("");
    setNamesNotice("");
    const firstName = names.firstName.trim();
    const lastName = names.lastName.trim();
    if (!firstName) return setNamesError("Enter your first name.");
    if (!lastName) return setNamesError("Enter your last name.");

    setSavingNames(true);
    try {
      const updated = await ProfileService.update({ firstName, lastName });
      setProfile(updated);
      setNames({ firstName: updated.firstName, lastName: updated.lastName });
      setNamesNotice("Profile updated.");
    } catch (err) {
      setNamesError(err instanceof Error ? err.message : "Could not update your profile.");
    } finally {
      setSavingNames(false);
    }
  }

  async function savePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwError("");
    setPwNotice("");
    if (!pw.current) return setPwError("Enter your current password.");
    if (pw.next.length < 8) return setPwError("The new password must have at least 8 characters.");
    if (pw.next === pw.current) return setPwError("The new password must be different.");
    if (pw.next !== pw.confirm) return setPwError("The passwords don't match.");

    setSavingPw(true);
    try {
      await ProfileService.changePassword(pw.current, pw.next);
      setPw({ current: "", next: "", confirm: "" });
      setPwNotice("Password changed.");
    } catch (err) {
      setPwError(err instanceof Error ? err.message : "Could not change your password.");
    } finally {
      setSavingPw(false);
    }
  }

  if (loading) return <p className="py-14 text-center text-sm text-slate-500">Loading profile...</p>;
  if (loadError || !profile) return <Alert>{loadError || "Profile not found."}</Alert>;

  const initials = `${profile.firstName[0] ?? ""}${profile.lastName[0] ?? ""}`.toUpperCase() || "?";

  return (
    <div className="max-w-2xl">
      <header className="mb-6">
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">My profile</h1>
        <p className="mt-1 text-slate-600">Manage your personal information and password.</p>
      </header>

      {/* Account summary */}
      <section className="mb-6 flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-6">
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-teal-700 text-lg font-medium text-white">
          {initials}
        </span>
        <div className="min-w-0">
          <p className="truncate text-lg font-semibold text-slate-900">{profile.firstName} {profile.lastName}</p>
          <p className="truncate text-sm text-slate-500">{profile.email}</p>
          <div className="mt-1.5 flex items-center gap-2 text-xs text-slate-500">
            <span className={`rounded-full px-2.5 py-0.5 font-medium ring-1 ring-inset ${roleBadge[profile.role] ?? roleBadge.VIEWER}`}>
              {profile.role}
            </span>
            <span>Member since {new Date(profile.createdAt).toLocaleDateString()}</span>
          </div>
        </div>
      </section>

      {/* Names */}
      <form onSubmit={saveNames} noValidate className="mb-6 space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Personal information</h2>
        {namesError && <Alert>{namesError}</Alert>}
        {namesNotice && <Success>{namesNotice}</Success>}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="firstName" className="mb-1.5 block text-sm font-medium">First name</label>
            <input id="firstName" maxLength={100} autoComplete="given-name" value={names.firstName}
              onChange={(e) => setNames((n) => ({ ...n, firstName: e.target.value }))} className={input} />
          </div>
          <div>
            <label htmlFor="lastName" className="mb-1.5 block text-sm font-medium">Last name</label>
            <input id="lastName" maxLength={100} autoComplete="family-name" value={names.lastName}
              onChange={(e) => setNames((n) => ({ ...n, lastName: e.target.value }))} className={input} />
          </div>
        </div>
        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium">Email</label>
          <input id="email" value={profile.email} disabled className={input} />
          <p className="mt-1 text-xs text-slate-500">Your email and role can only be changed by an administrator.</p>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={savingNames} className={primary}>
            {savingNames && <Spinner />}
            {savingNames ? "Saving" : "Save changes"}
          </button>
        </div>
      </form>

      {/* Password */}
      <form onSubmit={savePassword} noValidate className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Change password</h2>
        {pwError && <Alert>{pwError}</Alert>}
        {pwNotice && <Success>{pwNotice}</Success>}

        <div>
          <label htmlFor="current" className="mb-1.5 block text-sm font-medium">Current password</label>
          <input id="current" type="password" autoComplete="current-password" value={pw.current}
            onChange={(e) => setPw((p) => ({ ...p, current: e.target.value }))} className={input} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="next" className="mb-1.5 block text-sm font-medium">New password</label>
            <input id="next" type="password" autoComplete="new-password" placeholder="At least 8 characters" value={pw.next}
              onChange={(e) => setPw((p) => ({ ...p, next: e.target.value }))} className={input} />
          </div>
          <div>
            <label htmlFor="confirm" className="mb-1.5 block text-sm font-medium">Confirm new password</label>
            <input id="confirm" type="password" autoComplete="new-password" value={pw.confirm}
              onChange={(e) => setPw((p) => ({ ...p, confirm: e.target.value }))} className={input} />
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={savingPw} className={primary}>
            {savingPw && <Spinner />}
            {savingPw ? "Updating" : "Update password"}
          </button>
        </div>
      </form>
    </div>
  );
}