// src/app/components/servers/LineChart.tsx
type Point = { t: string; value: number };

export default function LineChart({
  points, color, label,
}: { points: Point[]; color: string; label: string }) {
  const W = 600, H = 170, PX = 36, PY = 16;

  if (points.length < 2) {
    return <p className="py-8 text-center text-sm text-slate-500">Not enough data yet.</p>;
  }

  const t0 = new Date(points[0].t).getTime();
  const t1 = new Date(points[points.length - 1].t).getTime();
  const x = (t: string) => PX + ((new Date(t).getTime() - t0) / (t1 - t0 || 1)) * (W - PX - 8);
  const y = (v: number) => H - PY - (v / 100) * (H - 2 * PY);

  const path = points.map((p, i) => `${i ? "L" : "M"}${x(p.t).toFixed(1)},${y(p.value).toFixed(1)}`).join(" ");
  const area = `${path} L${x(points[points.length - 1].t)},${H - PY} L${x(points[0].t)},${H - PY} Z`;
  const last = points[points.length - 1].value;
  const time = (t: string) => new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between">
        <h3 className="text-sm font-medium text-slate-700">{label}</h3>
        <span className="text-lg font-semibold tabular-nums text-slate-900">{last.toFixed(1)}%</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`${label} over time`}>
        {[0, 50, 100].map((v) => (
          <g key={v}>
            <line x1={PX} x2={W - 8} y1={y(v)} y2={y(v)} stroke="#e2e8f0" strokeDasharray="3 3" />
            <text x={PX - 6} y={y(v) + 4} textAnchor="end" className="fill-slate-400 text-[10px]">{v}%</text>
          </g>
        ))}
        <path d={area} fill={color} opacity="0.12" />
        <path d={path} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" />
        <text x={PX} y={H - 2} className="fill-slate-400 text-[10px]">{time(points[0].t)}</text>
        <text x={W - 8} y={H - 2} textAnchor="end" className="fill-slate-400 text-[10px]">
          {time(points[points.length - 1].t)}
        </text>
      </svg>
    </div>
  );
}