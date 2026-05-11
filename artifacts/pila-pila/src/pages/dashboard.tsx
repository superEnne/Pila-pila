import { Link } from "wouter";
import { useGetSummary, useGetActivityFeed, useListBarangays } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { StatusBadge } from "@/components/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Building2, ClipboardList, MapPin, TrendingUp, ArrowRight, Sparkles, BarChart3, Clock, Bell } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function Dashboard() {
  const user = useAuth();
  const { data: summary, isLoading: ls } = useGetSummary();
  const { data: feed, isLoading: lf } = useGetActivityFeed();
  const { data: barangays } = useListBarangays(user?.region ? { region: user.region } : undefined);

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return "Magandang umaga";
    if (h < 18) return "Magandang hapon";
    return "Magandang gabi";
  })();

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Greeting hero */}
      <section className="relative rounded-3xl overflow-hidden shadow-xl text-white"
        style={{ background: "linear-gradient(135deg, #0038a8 0%, #002478 50%, #001750 100%)" }}>
        <div className="absolute inset-0 ph-mesh opacity-60 pointer-events-none" />
        <div className="absolute -right-12 -top-12 w-64 h-64 rounded-full opacity-20"
          style={{ background: "radial-gradient(circle, #fcd116 0%, transparent 70%)" }} />
        <div className="relative z-10 p-8 md:p-10">
          <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm border border-white/20 rounded-full px-3 py-1 text-xs font-bold mb-4">
            <Sparkles className="w-3 h-3" />
            Your Dashboard
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-2">
            {greeting}{user ? `, ${user.name.split(" ")[0]}` : ""}!
          </h1>
          <p className="text-blue-100 text-base md:text-lg max-w-xl">
            {user?.region
              ? `Here's what's happening at offices in ${user.region} today.`
              : "Your community queue tracker — at a glance."}
          </p>
        </div>
      </section>

      {/* Stat cards */}
      {ls ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}
        </div>
      ) : summary && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard icon={Building2} value={summary.totalBarangays} label="Total Offices" tone="blue" />
          <StatCard icon={ClipboardList} value={summary.totalServices} label="Available Services" tone="red" />
          <StatCard icon={TrendingUp} value={summary.totalReports} label="Community Reports" tone="yellow" />
          <StatCard icon={Clock} value={summary.fastCount + summary.onlineCount} label="Open Right Now" tone="green" />
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-5">
        {/* Quick actions */}
        <div className="lg:col-span-1 bg-white border border-border rounded-2xl p-5 ph-surface-blue space-y-3">
          <h2 className="text-lg font-extrabold tracking-tight mb-2">Quick actions</h2>
          <QuickAction href="/barangays" icon={MapPin} label="Browse Directory" sub="Find a barangay or municipal office" tone="blue" />
          <QuickAction href="/reports" icon={BarChart3} label="View Analytics" sub="See system-wide trends" tone="yellow" />
          <QuickAction href="/notifications" icon={Bell} label="Notifications" sub="Catch up on alerts" tone="red" />
        </div>

        {/* My region snapshot */}
        <div className="lg:col-span-2 bg-white border border-border rounded-2xl p-5 ph-surface-warm space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold tracking-tight">
              {user?.region ? `${user.region} offices` : "Recently added offices"}
            </h2>
            <Link href="/barangays" className="text-xs font-bold text-[#0038a8] hover:underline">View all</Link>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {(barangays ?? []).slice(0, 6).map((b) => (
              <Link key={b.id} href={`/barangays/${b.id}`}
                className="group flex items-start gap-3 p-3 rounded-xl bg-white border border-border/50 hover:border-[#0038a8]/30 hover:shadow-sm transition-all">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${b.type === "municipality" ? "ph-icon-red" : "ph-icon-blue"}`}>
                  <Building2 className="w-4 h-4 text-white" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-sm leading-tight truncate group-hover:text-[#0038a8]">{b.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{b.city}, {b.province}</p>
                  <p className="text-[10px] font-bold text-muted-foreground mt-0.5">{b.serviceCount} services</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Live feed */}
      <div className="space-y-4">
        <h2 className="text-xl font-extrabold tracking-tight">Live community reports</h2>
        <div className="space-y-3">
          {lf ? (
            Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)
          ) : (feed ?? []).slice(0, 6).map((item) => (
            <Link key={item.id} href={`/services/${item.serviceId}`}
              className="flex items-center justify-between p-4 rounded-xl bg-white border border-border hover:shadow-md hover:-translate-y-0.5 transition-all">
              <div className="min-w-0">
                <p className="font-bold text-sm truncate">{item.serviceName}</p>
                <p className="text-xs text-muted-foreground truncate">{item.barangayName}, {item.barangayCity}</p>
              </div>
              <div className="flex items-center gap-3 shrink-0 ml-3">
                <StatusBadge status={item.status} />
                <ArrowRight className="w-4 h-4 text-muted-foreground/40" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, value, label, tone }: { icon: React.ElementType; value: number | string; label: string; tone: "blue" | "red" | "yellow" | "green" }) {
  const cls = tone === "blue" ? "ph-icon-blue" : tone === "red" ? "ph-icon-red" : tone === "yellow" ? "ph-icon-yellow" : "ph-icon-blue";
  const text = tone === "yellow" ? "text-[#0038a8]" : "text-white";
  const bg = tone === "green" ? { background: "linear-gradient(145deg, #34d399 0%, #10b981 55%, #047857 100%)", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.3), 0 5px 0 #064e3b, 0 7px 14px rgba(16,185,129,0.45)" } : undefined;
  return (
    <div className="bg-white rounded-2xl border border-border shadow-sm p-5 flex flex-col gap-3">
      <div className={`${cls} w-11 h-11 rounded-xl flex items-center justify-center`} style={bg}>
        <Icon className={`w-5 h-5 ${text}`} />
      </div>
      <div>
        <p className="text-3xl font-extrabold text-foreground">{value}</p>
        <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mt-0.5">{label}</p>
      </div>
    </div>
  );
}

function QuickAction({ href, icon: Icon, label, sub, tone }: { href: string; icon: React.ElementType; label: string; sub: string; tone: "blue" | "red" | "yellow" }) {
  const cls = tone === "blue" ? "ph-icon-blue" : tone === "red" ? "ph-icon-red" : "ph-icon-yellow";
  const text = tone === "yellow" ? "text-[#0038a8]" : "text-white";
  return (
    <Link href={href} className="group flex items-center gap-3 p-3 rounded-xl bg-white border border-border/50 hover:border-[#0038a8]/40 hover:shadow-sm transition-all">
      <div className={`${cls} w-10 h-10 rounded-xl flex items-center justify-center shrink-0`}>
        <Icon className={`w-4 h-4 ${text}`} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-bold text-sm">{label}</p>
        <p className="text-xs text-muted-foreground truncate">{sub}</p>
      </div>
      <ArrowRight className="w-4 h-4 text-muted-foreground/40 group-hover:text-[#0038a8] group-hover:translate-x-0.5 transition-all" />
    </Link>
  );
}
