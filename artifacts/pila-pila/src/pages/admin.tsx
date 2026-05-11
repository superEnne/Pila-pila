import { useMemo, useState } from "react";
import { Link } from "wouter";
import { useAuth } from "@/lib/auth";
import { useListBarangays, useGetSummary, useGetActivityFeed } from "@workspace/api-client-react";
import { Shield, Building2, ClipboardList, Users, Search, Filter, Eye, AlertTriangle, Activity } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/status-badge";
import { PH_REGIONS } from "@/lib/regions";
import { formatDistanceToNow } from "date-fns";

export default function Admin() {
  const user = useAuth();
  const [search, setSearch] = useState("");
  const [region, setRegion] = useState("");
  const [type, setType] = useState<"" | "barangay" | "municipality">("");
  const { data: summary } = useGetSummary();
  const { data: feed } = useGetActivityFeed();
  const { data: barangays, isLoading } = useListBarangays({ search, region: region || undefined, type: (type || undefined) as any });

  const filtered = useMemo(() => barangays ?? [], [barangays]);

  if (!user || user.role !== "admin") {
    return (
      <div className="max-w-md mx-auto text-center py-16 space-y-4">
        <div className="ph-icon-red w-16 h-16 rounded-2xl mx-auto flex items-center justify-center">
          <AlertTriangle className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-2xl font-extrabold">Restricted area</h1>
        <p className="text-muted-foreground">The Admin Panel is for verified government officials only.</p>
        {!user ? (
          <Link href="/register" className="inline-flex items-center gap-2 h-11 px-6 rounded-xl text-white font-bold" style={{ background: "#ce1126" }}>
            Register as Official
          </Link>
        ) : (
          <p className="text-sm text-muted-foreground">Your account is registered as a citizen.</p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
      {/* Admin header */}
      <section className="relative rounded-3xl overflow-hidden shadow-xl text-white"
        style={{ background: "linear-gradient(135deg, #001750 0%, #0038a8 50%, #ce1126 100%)" }}>
        <div className="absolute inset-0 ph-mesh opacity-40" />
        <div className="relative z-10 p-8 flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="ph-icon-yellow w-14 h-14 rounded-2xl flex items-center justify-center shrink-0">
              <Shield className="w-7 h-7" style={{ color: "#0038a8" }} />
            </div>
            <div>
              <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur border border-white/30 rounded-full px-3 py-1 text-xs font-bold mb-2">
                <Shield className="w-3 h-3" /> Government Official Access
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight">Admin Panel</h1>
              <p className="text-blue-100 mt-1">Manage offices, monitor reports, and serve your community better.</p>
            </div>
          </div>
        </div>
      </section>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <AdminKpi icon={Building2} value={summary?.totalBarangays ?? "—"} label="Offices" tone="blue" />
        <AdminKpi icon={ClipboardList} value={summary?.totalServices ?? "—"} label="Services" tone="red" />
        <AdminKpi icon={Activity} value={summary?.totalReports ?? "—"} label="Reports" tone="yellow" />
        <AdminKpi icon={Users} value={"~ live"} label="Citizens online" tone="green" />
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        {/* Office management table */}
        <div className="lg:col-span-2 bg-white border border-border rounded-2xl p-5 ph-surface-blue space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h2 className="text-lg font-extrabold tracking-tight">Manage Offices</h2>
            <span className="text-xs font-bold text-muted-foreground">{filtered.length} matching</span>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search offices..."
                className="pl-10 h-10 rounded-xl bg-white" />
            </div>
            <select value={region} onChange={(e) => setRegion(e.target.value)}
              className="h-10 px-3 rounded-xl border border-border bg-white text-sm font-medium">
              <option value="">All regions</option>
              {PH_REGIONS.map((r) => <option key={r.code} value={r.code}>{r.code}</option>)}
            </select>
            <select value={type} onChange={(e) => setType(e.target.value as any)}
              className="h-10 px-3 rounded-xl border border-border bg-white text-sm font-medium">
              <option value="">All types</option>
              <option value="barangay">Barangay</option>
              <option value="municipality">Municipal</option>
            </select>
          </div>

          <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
            {isLoading ? (
              Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-16 rounded-xl" />)
            ) : filtered.slice(0, 50).map((b) => (
              <div key={b.id} className="flex items-center gap-3 p-3 rounded-xl bg-white border border-border/50 hover:border-[#0038a8]/40 hover:shadow-sm transition-all">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${b.type === "municipality" ? "ph-icon-red" : "ph-icon-blue"}`}>
                  <Building2 className="w-4 h-4 text-white" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-sm truncate">{b.name}</p>
                  <p className="text-xs text-muted-foreground truncate">
                    <span className="inline-block px-1.5 py-0.5 rounded font-bold mr-1.5"
                      style={{ background: b.type === "municipality" ? "rgba(206,17,38,0.1)" : "rgba(0,56,168,0.1)", color: b.type === "municipality" ? "#ce1126" : "#0038a8" }}>
                      {b.type}
                    </span>
                    {b.city}, {b.region}
                  </p>
                </div>
                <span className="text-xs font-bold text-muted-foreground shrink-0">{b.serviceCount} svc</span>
                <Link href={`/barangays/${b.id}`}
                  className="w-8 h-8 rounded-lg border border-border hover:border-[#0038a8] hover:text-[#0038a8] flex items-center justify-center transition-all">
                  <Eye className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
            {filtered.length > 50 && (
              <p className="text-xs text-center text-muted-foreground pt-2">Showing 50 of {filtered.length}. Refine search to see more.</p>
            )}
          </div>
        </div>

        {/* Activity panel */}
        <div className="bg-white border border-border rounded-2xl p-5 ph-surface-warm space-y-4">
          <h2 className="text-lg font-extrabold tracking-tight">Recent reports</h2>
          <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
            {(feed ?? []).slice(0, 10).map((r) => (
              <Link key={r.id} href={`/services/${r.serviceId}`}
                className="block p-3 rounded-xl bg-white border border-border/50 hover:border-[#ce1126]/30 hover:shadow-sm transition-all">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <p className="font-bold text-sm leading-tight truncate">{r.serviceName}</p>
                  <StatusBadge status={r.status} className="text-[10px] px-2 py-0.5" showIcon={false} />
                </div>
                <p className="text-xs text-muted-foreground truncate">{r.barangayName}</p>
                <p className="text-[10px] text-muted-foreground mt-1">
                  {formatDistanceToNow(new Date(r.reportedAt), { addSuffix: true })}
                  {r.reporterName && <> · by {r.reporterName}</>}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4 flex items-start gap-3 text-sm">
        <Filter className="w-5 h-5 text-yellow-700 shrink-0 mt-0.5" />
        <div>
          <p className="font-bold text-yellow-900">Demo admin mode</p>
          <p className="text-yellow-800">Office management is read-only in this preview. Editing, approval workflows, and audit trails are mocked for the showcase.</p>
        </div>
      </div>
    </div>
  );
}

function AdminKpi({ icon: Icon, value, label, tone }: { icon: React.ElementType; value: number | string; label: string; tone: "blue" | "red" | "yellow" | "green" }) {
  const cls = tone === "blue" ? "ph-icon-blue" : tone === "red" ? "ph-icon-red" : tone === "yellow" ? "ph-icon-yellow" : "ph-icon-blue";
  const text = tone === "yellow" ? "text-[#0038a8]" : "text-white";
  const bg = tone === "green" ? { background: "linear-gradient(145deg, #34d399 0%, #10b981 55%, #047857 100%)", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.3), 0 5px 0 #064e3b, 0 7px 14px rgba(16,185,129,0.45)" } : undefined;
  return (
    <div className="bg-white rounded-2xl border border-border shadow-sm p-5">
      <div className={`${cls} w-11 h-11 rounded-xl flex items-center justify-center mb-3`} style={bg}>
        <Icon className={`w-5 h-5 ${text}`} />
      </div>
      <p className="text-2xl font-extrabold tabular-nums">{value}</p>
      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mt-0.5">{label}</p>
    </div>
  );
}
