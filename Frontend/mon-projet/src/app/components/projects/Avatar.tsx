const colors = ["bg-teal-600", "bg-amber-500", "bg-sky-600", "bg-rose-500", "bg-emerald-600", "bg-indigo-500"];

export default function Avatar({ name, size = "h-9 w-9 text-sm", ring = false }: { name: string; size?: string; ring?: boolean }) {
  const initials = name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  const color = colors[[...name].reduce((t, c) => t + c.charCodeAt(0), 0) % colors.length];
  return (
    <span title={name} className={`grid shrink-0 place-items-center rounded-full font-semibold text-white ${size} ${color} ${ring ? "ring-2 ring-white" : ""}`}>
      {initials}
    </span>
  );
}