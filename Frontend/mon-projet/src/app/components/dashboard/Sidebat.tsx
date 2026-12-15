"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ProfileService, type Profile } from "../../services/ProfileService";
import { AuthService } from "../../services/AuthService";
import { can, type RoleName } from "../../lib/permissions";

type NavItem = { href: string; label: string; icon: string; min: RoleName };

const nav: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", min: "VIEWER", icon: "M3 13h8V3H3v10Zm0 8h8v-6H3v6Zm10 0h8V11h-8v10Zm0-18v6h8V3h-8Z" },
  { href: "/projects", label: "Projects", min: "VIEWER", icon: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" },
  { href: "/servers", label: "Servers", min: "VIEWER", icon: "M4 4h16v6H4V4Zm0 10h16v6H4v-6Zm3-7h.01M7 17h.01" },
  { href: "/apps", label: "Applications", min: "DEVOPS", icon: "M4 4h7v7H4V4Zm9 0h7v7h-7V4ZM4 13h7v7H4v-7Zm9 3.5h7M16.5 13v7" },
  { href: "/environments", label: "Environments", min: "ADMIN", icon: "M12 3 3 8l9 5 9-5-9-5ZM3 13l9 5 9-5M3 17.5l9 5 9-5" },
  { href: "/users", label: "Users", min: "ADMIN", icon: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm13 10v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" },
  { href: "/profile", label: "My profile", min: "VIEWER", icon: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" },
];

export default function Sidebar() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [me, setMe] = useState<Profile | null>(null);

  useEffect(() => setOpen(false), [path]);

  useEffect(() => {
    ProfileService.get().then(setMe).catch(() => setMe(null));
  }, []);

  const items = nav.filter((n) => can(me?.role ?? "VIEWER", n.min));

  const fullName = me ? `${me.firstName} ${me.lastName}` : "";
  const initials = me ? `${me.firstName[0] ?? ""}${me.lastName[0] ?? ""}`.toUpperCase() : "";

  return (
    <>
      {/* Mobile top bar */}
      <header className="fixed inset-x-0 top-0 z-30 flex h-16 items-center justify-between bg-[#0F2A2E] px-4 text-white lg:hidden">
        <span className="flex items-center gap-2.5 text-lg font-semibold">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-amber-400 font-bold text-[#0F2A2E]">O</span>Orbite
        </span>
        <button onClick={() => setOpen(!open)} aria-label="Toggle menu" aria-expanded={open}
          className="rounded-lg p-2 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-400">
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d={open ? "M6 6l12 12M18 6 6 18" : "M4 7h16M4 12h16M4 17h16"} /></svg>
        </button>
      </header>
      {open && <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setOpen(false)} />}

      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-[#0F2A2E] text-teal-50 transition-transform duration-200 lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center gap-3 px-6 py-6">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-amber-400 text-lg font-bold text-[#0F2A2E]">O</span>
          <span className="text-xl font-semibold">Orbite</span>
        </div>

        <nav className="flex-1 space-y-1 px-3">
          {items.map((n) => {
            const active = path.startsWith(n.href);
            return (
              <Link key={n.href} href={n.href} aria-current={active ? "page" : undefined}
                className={`relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-400 ${active ? "bg-white/10 text-white" : "text-teal-100/70 hover:bg-white/5 hover:text-white"}`}>
                {active && <span className="absolute inset-y-2 left-0 w-1 rounded-r bg-amber-400" />}
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={n.icon} /></svg>
                {n.label}
              </Link>
            );
          })}
        </nav>

        <div className="m-3 flex items-center gap-3 rounded-xl bg-white/5 p-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-teal-600 font-semibold">
            {initials || "?"}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-white">{fullName || "Loading..."}</p>
            <p className="truncate text-xs text-teal-100/60">{me?.role ?? ""}</p>
            <button onClick={() => AuthService.logout()} className="text-sm text-teal-100/60 hover:text-white">
              Sign out
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}