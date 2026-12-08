import { STATUS_LABELS } from "./model.mjs";

type Point = { date: string; revenue: number };
const price = (value: number) => `${value.toLocaleString("uk-UA", { maximumFractionDigits: 0 })} ₴`;
const colors = ["#3b82f6", "#eab308", "#8b5cf6", "#10b981", "#f97316", "#ef4444", "#64748b"];

export function RevenueChart({ points, monthly }: { points: Point[]; monthly: boolean }) {
  const width = 720, height = 240, left = 65, bottom = 32, top = 16;
  const max = Math.max(1, ...points.map(point => point.revenue));
  const chartHeight = height - bottom - top;
  const step = (width - left - 16) / Math.max(1, points.length);
  const ticks = new Set([0, Math.floor((points.length - 1) / 2), points.length - 1]);
  return <div>
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full" role="img" aria-label={`Динаміка виручки ${monthly ? "за місяцями" : "за днями"}`}>
      {[0, .5, 1].map(ratio => <g key={ratio}>
        <line x1={left} x2={width - 16} y1={top + chartHeight * ratio} y2={top + chartHeight * ratio} stroke="currentColor" opacity="0.12" />
        <text x={left - 8} y={top + chartHeight * ratio + 4} textAnchor="end" fontSize="11" fill="currentColor">{price(max * (1 - ratio))}</text>
      </g>)}
      {points.map((point, index) => {
        const barHeight = point.revenue / max * chartHeight;
        const x = left + index * step;
        return <g key={point.date}>
          <rect x={x + step * .15} y={height - bottom - barHeight} width={step * .7} height={barHeight} rx={Math.min(4, step * .1)} fill="#10b981"><title>{point.date}: {price(point.revenue)}</title></rect>
          {ticks.has(index) && <text x={x + step / 2} y={height - 10} textAnchor="middle" fontSize="11" fill="currentColor">{monthly ? point.date : point.date.slice(5).split("-").reverse().join(".")}</text>}
        </g>;
      })}
    </svg>
    <details className="mt-3 text-xs text-muted-foreground"><summary className="cursor-pointer">Дані діаграми</summary><div className="mt-2 max-h-48 overflow-auto"><table className="w-full text-left"><thead><tr><th scope="col">Період</th><th scope="col">Виручка</th></tr></thead><tbody>{points.map(point => <tr key={point.date}><td>{point.date}</td><td>{price(point.revenue)}</td></tr>)}</tbody></table></div></details>
  </div>;
}

export function StatusChart({ statuses }: { statuses: Record<string, number> }) {
  const total = Object.values(statuses).reduce((sum, value) => sum + value, 0);
  let offset = 0;
  const entries = Object.entries(statuses).filter(([, count]) => count > 0);
  const stops = entries.map(([status, count]) => {
    const start = offset;
    offset += count / Math.max(1, total) * 100;
    return `${colors[Object.keys(statuses).indexOf(status) % colors.length]} ${start}% ${offset}%`;
  });
  return <div className="flex flex-col items-center gap-6 sm:flex-row">
    <div className="relative flex h-40 w-40 shrink-0 items-center justify-center rounded-full" style={{ background: total ? `conic-gradient(${stops.join(",")})` : "var(--muted)" }} role="img" aria-label={`Розподіл ${total} замовлень за статусами`}>
      <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-card"><span className="text-3xl font-bold">{total}</span><span className="text-xs text-muted-foreground">замовлень</span></div>
    </div>
    <ul className="w-full space-y-2 text-sm">{Object.entries(statuses).map(([status, count], index) => <li key={status} className="flex items-center justify-between gap-3"><span className="flex items-center gap-2"><span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{background:colors[index % colors.length]}} />{STATUS_LABELS[status as keyof typeof STATUS_LABELS] ?? "Інший статус"}</span><span className="tabular-nums">{count} <span className="text-muted-foreground">({total ? Math.round(count / total * 100) : 0}%)</span></span></li>)}</ul>
  </div>;
}
