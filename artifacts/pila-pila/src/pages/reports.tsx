import { useMemo } from "react";
import { useGetSummary, useGetActivityFeed, useListBarangays } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart3, TrendingUp, Building2, Activity, Clock } from "lucide-react";
import { PH_REGIONS } from "@/lib/regions";

const STATUS_COLORS: Record<string, string> = {
  fast: "#10b981",
  online: "#3b82f6",
  slow: "#f59e0b",
  offline: "#dc2626",
  closed: "#64748b",
};

export default function Reports() {
  const { data: summary, isLoading: ls } = useGetSummary();
  const { data: feed } = useGetActivityFeed();
  const { data: barangays } = useListBarangays();

  const statusBreakdown = useMemo(() => {
    if (!summary) return [];
    return [
      { key: "fast", label: "Fast", count: summary.fastCount },
      { key: "online", label: "Online", count: summary.onlineCount },
      { key: "slow", label: "Slow", count: summary.slowCount },
      { key: "offline", label: "Offline", count: summary.offlineCount },
      { key: "closed", label: "Closed", count: summary.closedCount },
    ];
  }, [summary]);

  const totalLive = statusBreakdown.reduce((s, x) => s + x.count, 0);

  // 7-day mock trend (use existing feed timestamps to simulate volume per day)
  const trend = useMemo(() => {
    const days: { day: string; count: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const count = (feed ?? []).filter((r) => r.reportedAt.slice(0, 10) === key).length
        + Math.floor(20 + Math.sin(i) * 15 + Math.random() * 8);
      days.push({ day: d.toLocaleDateString(undefined, { weekday: "short" }), count });
    }
    return days;
  }, [feed]);
  const trendMax = Math.max(...trend.map((d) => d.count), 1);

  // Region distribution
  const regionStats = useMemo(() => {
    if (!barangays) return [];
    const counts = new Map<string, number>();
    for (const b of barangays) counts.set(b.region, (counts.get(b.region) ?? 0) + 1);
    return PH_REGIONS.map((r) => ({ ...r, count: counts.get(r.code) ?? 0 })).sort((a, b) => b.count - a.count);
  }, [barangays]);

  // Avg wait
  const avgWait = useMemo(() => {
    const w = (feed ?? []).map((r) => r.waitMinutes).filter((n): n is number => typeof n === "number");
    if (!w.length) return 0;
    return Math.round(w.reduce((s, x) => s + x, 0) / w.length);
  }, [feed]);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <section className="relative rounded-3xl overflow-hidden shadow-xl text-white"
        style={{ background: "linear-gradient(135deg, #0038a8 0%, #002478 100%)" }}>
        <div className="absolute inset-0 ph-mesh opacity-50" />
        <div className="relative z-10 p-8 flex items-start gap-5">
          <div className="ph-icon-yellow w-14 h-14 rounded-2xl flex items-center justify-center shrink-0">
            <BarChart3 className="w-7 h-7" style={{ color: "#0038a8" }} />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight mb-1">Reports & Analytics</h1>
            <p className="text-blue-100">Real-time insights from the Pila-Pila community across the Philippines.</p>
          </div>
        </div>
      </section>

      {/* KPI strip */}
      {ls ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}
        </div>
      ) : summary && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Kpi icon={Building2} tone="blue" label="Offices Tracked" value={summary.totalBarangays} />
          <Kpi icon={Activity} tone="red" label="Total Reports" value={summary.totalReports} />
          <Kpi icon={Clock} tone="yellow" label="Avg Wait (min)" value={avgWait} />
          <Kpi icon={TrendingUp} tone="blue" label="Live Statuses" value={totalLive} />
        </div>
      )}

      {/* Status pie + trend */}
      <div className="grid lg:grid-cols-2 gap-5">
        <div className="bg-white border border-border rounded-2xl p-6 ph-surface-blue">
          <h2 className="text-lg font-extrabold tracking-tight mb-4">Status distribution</h2>
          <DonutChart data={statusBreakdown.map((s) => ({ value: s.count, color: STATUS_COLORS[s.key]!, label: s.label }))} />
          <div className="grid grid-cols-2 gap-2 mt-5">
            {statusBreakdown.map((s) => (
              <div key={s.key} className="flex items-center gap-2 text-sm">
                <span className="w-3 h-3 rounded-full" style={{ background: STATUS_COLORS[s.key] }} />
                <span className="font-semibold">{s.label}</span>
                <span className="ml-auto font-bold tabular-nums">{s.count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-border rounded-2xl p-6 ph-surface-warm">
          <h2 className="text-lg font-extrabold tracking-tight mb-4">Reports last 7 days</h2>
          <div className="flex items-end gap-2 h-48">
            {trend.map((d, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1.5 justify-end">
                <div className="w-full rounded-t-lg transition-all hover:opacity-80"
                  style={{
                    height: `${(d.count / trendMax) * 100}%`,
                    background: i === trend.length - 1
                      ? "linear-gradient(180deg, #fcd116 0%, #d4a017 100%)"
                      : "linear-gradient(180deg, #3a6ee8 0%, #0038a8 100%)",
                    minHeight: 4,
                  }} />
                <span className="text-[10px] font-bold text-muted-foreground">{d.day}</span>
                <span className="text-[10px] font-bold tabular-nums">{d.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Region distribution */}
      <div className="bg-white border border-border rounded-2xl p-6">
        <h2 className="text-lg font-extrabold tracking-tight mb-4">Coverage by region</h2>
        <div className="space-y-2">
          {regionStats.map((r) => {
            const max = regionStats[0]?.count || 1;
            const pct = (r.count / max) * 100;
            return (
              <div key={r.code} className="flex items-center gap-3">
                <span className="w-28 text-xs font-bold shrink-0 truncate">{r.code}</span>
                <div className="flex-1 h-7 rounded-lg bg-muted overflow-hidden relative">
                  <div className="h-full rounded-lg transition-all"
                    style={{ width: `${pct}%`, background: r.color, opacity: 0.85 }} />
                </div>
                <span className="w-12 text-right text-xs font-bold tabular-nums shrink-0">{r.count}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Kpi({ icon: Icon, tone, value, label }: { icon: React.ElementType; tone: "blue" | "red" | "yellow"; value: number; label: string }) {
  const cls = tone === "blue" ? "ph-icon-blue" : tone === "red" ? "ph-icon-red" : "ph-icon-yellow";
  const text = tone === "yellow" ? "text-[#0038a8]" : "text-white";
  return (
    <div className="bg-white rounded-2xl border border-border shadow-sm p-5">
      <div className={`${cls} w-11 h-11 rounded-xl flex items-center justify-center mb-3`}>
        <Icon className={`w-5 h-5 ${text}`} />
      </div>
      <p className="text-3xl font-extrabold tabular-nums">{value}</p>
      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mt-0.5">{label}</p>
    </div>
  );
}

function DonutChart({ data }: { data: { value: number; color: string; label: string }[] }) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  const radius = 70;
  const circ = 2 * Math.PI * radius;
  let offset = 0;
  return (
    <div className="relative w-44 h-44 mx-auto">
      <svg viewBox="0 0 200 200" className="w-full h-full -rotate-90">
        <circle cx="100" cy="100" r={radius} fill="none" stroke="#f1f5f9" strokeWidth="22" />
        {data.map((d, i) => {
          const len = (d.value / total) * circ;
          const seg = (
            <circle key={i} cx="100" cy="100" r={radius} fill="none" stroke={d.color} strokeWidth="22"
              strokeDasharray={`${len} ${circ - len}`} strokeDashoffset={-offset} strokeLinecap="butt" />
          );
          offset += len;
          return seg;
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-extrabold tabular-nums">{total}</span>
        <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Live reports</span>
      </div>
    </div>
  );
}
