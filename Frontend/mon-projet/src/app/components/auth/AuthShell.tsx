import Link from "next/link";

const fleet = ["bg-emerald-500", "bg-emerald-500", "bg-amber-400", "bg-emerald-500", "bg-emerald-500", "bg-sky-400", "bg-emerald-500"];

export default function AuthShell({ title, subtitle, children, footer }: {
  title: string; subtitle: string; children: React.ReactNode; footer: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      {/* Brand panel */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#0F2A2E] p-12 text-white lg:flex">
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-teal-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 -left-24 h-96 w-96 rounded-full bg-amber-400/10 blur-3xl" />
        <Link href="/" className="relative flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-amber-400 text-lg font-bold text-[#0F2A2E]">O</span>
          <span className="text-2xl font-semibold">Orbite</span>
        </Link>

        <div className="relative max-w-md">
          <h2 className="text-4xl font-semibold leading-tight tracking-tight">Every server, app and environment in one place.</h2>
          <p className="mt-4 text-teal-100/70">Deploy with confidence and spot problems before your users do.</p>
          <div className="mt-10 flex gap-1.5" aria-hidden="true">
            {fleet.map((c, i) => <div key={i} className={`h-12 flex-1 rounded-md ${c}`} />)}
          </div>
          <div className="mt-4 flex gap-6 text-sm text-teal-100/70">
            <span className="flex items-center gap-2"><i className="h-2 w-2 rounded-full bg-emerald-500" />Online</span>
            <span className="flex items-center gap-2"><i className="h-2 w-2 rounded-full bg-amber-400" />Overloaded</span>
            <span className="flex items-center gap-2"><i className="h-2 w-2 rounded-full bg-sky-400" />Deploying</span>
          </div>
        </div>
        <p className="relative text-sm text-teal-100/50">© {new Date().getFullYear()} Orbite</p>
      </aside>

      {/* Form panel */}
      <main className="flex items-center justify-center bg-[#F2F5F6] px-6 py-12">
        <div className="w-full max-w-md">
          <Link href="/" className="mb-8 flex items-center gap-3 lg:hidden">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-amber-400 font-bold text-[#0F2A2E]">O</span>
            <span className="text-xl font-semibold text-slate-900">Orbite</span>
          </Link>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900">{title}</h1>
          <p className="mt-2 text-slate-600">{subtitle}</p>
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">{children}</div>
          <p className="mt-6 text-center text-sm text-slate-600">{footer}</p>
        </div>
      </main>
    </div>
  );
}
