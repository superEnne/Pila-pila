import { Link } from "wouter";
import { useGetSummary, useGetActivityFeed } from "@workspace/api-client-react";
import { StatusBadge } from "@/components/status-badge";
import { MapPin, Clock, Search, ArrowRight, Users, Building2, ClipboardList, TrendingUp, MessageSquare, CheckCircle, Eye } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDistanceToNow } from "date-fns";

const STATUS_BAR: Record<string, string> = {
  fast: "bg-emerald-500",
  online: "bg-blue-500",
  slow: "bg-amber-500",
  offline: "bg-red-600",
  closed: "bg-slate-400",
};

function PhSunLarge({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
      <circle cx="40" cy="40" r="13" fill="currentColor" opacity="0.9" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const x1 = 40 + 18 * Math.sin(rad);
        const y1 = 40 - 18 * Math.cos(rad);
        const x2 = 40 + 35 * Math.sin(rad);
        const y2 = 40 - 35 * Math.cos(rad);
        return (
          <line key={deg} x1={x1} y1={y1} x2={x2} y2={y2}
            stroke="currentColor" strokeWidth="5" strokeLinecap="round" opacity="0.75" />
        );
      })}
    </svg>
  );
}

export default function Home() {
  const { data: summary, isLoading: isLoadingSummary } = useGetSummary();
  const { data: feed, isLoading: isLoadingFeed } = useGetActivityFeed();

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">

      {/* Hero */}
      <section className="relative rounded-3xl overflow-hidden shadow-2xl text-white"
        style={{ background: "linear-gradient(135deg, #0038a8 0%, #001e6e 45%, #8b0015 80%, #ce1126 100%)" }}>
        <div className="hero-pattern absolute inset-0 pointer-events-none" />

        {/* Decorative Philippine sun — large background watermark */}
        <div className="absolute -right-8 -top-8 opacity-10 pointer-events-none">
          <PhSunLarge className="w-72 h-72 text-yellow-300" />
        </div>
        <div className="absolute -bottom-14 -left-14 opacity-5 pointer-events-none">
          <PhSunLarge className="w-64 h-64 text-white" />
        </div>

        <div className="relative z-10 px-8 py-12 md:px-14 md:py-16 max-w-2xl">
          <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm border border-white/20 rounded-full px-3.5 py-1.5 text-sm font-semibold mb-6">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
            </span>
            Live community reports
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1] mb-4">
            Check the line<br />
            <span style={{ color: "#fcd116" }}>before you leave.</span>
          </h1>
          <p className="text-blue-100 text-lg md:text-xl leading-relaxed mb-8">
            Real-time, crowdsourced wait times and service status for Barangay Halls and LGU offices across the Philippines.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              href="/barangays"
              className="inline-flex items-center justify-center gap-2 font-bold rounded-xl px-7 py-3.5 text-base shadow-lg transition-all hover:shadow-xl hover:-translate-y-0.5"
              style={{ background: "#fcd116", color: "#0038a8" }}
              data-testid="hero-cta"
            >
              <Search className="w-4 h-4" />
              Find your Barangay
            </Link>
            <Link
              href="/barangays"
              className="inline-flex items-center justify-center gap-2 bg-white/10 backdrop-blur-sm border border-white/25 text-white font-semibold rounded-xl px-7 py-3.5 text-base hover:bg-white/20 transition-all"
            >
              View all services
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Row */}
      {isLoadingSummary ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}
        </div>
      ) : summary && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-border shadow-sm p-5 flex flex-col gap-3" data-testid="stat-barangays">
            <div className="ph-icon-blue w-11 h-11 rounded-xl flex items-center justify-center">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-3xl font-extrabold text-foreground">{summary.totalBarangays}</p>
              <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mt-0.5">Barangays</p>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-border shadow-sm p-5 flex flex-col gap-3">
            <div className="ph-icon-red w-11 h-11 rounded-xl flex items-center justify-center">
              <ClipboardList className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-3xl font-extrabold text-foreground">{summary.totalServices}</p>
              <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mt-0.5">Services</p>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-border shadow-sm p-5 flex flex-col gap-3">
            <div className="ph-icon-yellow w-11 h-11 rounded-xl flex items-center justify-center">
              <Users className="w-5 h-5 text-[#0038a8]" />
            </div>
            <div>
              <p className="text-3xl font-extrabold text-foreground">{summary.totalReports}</p>
              <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mt-0.5">Community Reports</p>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-border shadow-sm p-5 flex flex-col gap-3">
            <div className="ph-icon-blue w-11 h-11 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex flex-wrap gap-1.5 mb-1">
                {summary.fastCount > 0 && (
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded-md">{summary.fastCount} Fast</span>
                )}
                {summary.onlineCount > 0 && (
                  <span className="text-xs font-bold text-blue-700 bg-blue-100 px-1.5 py-0.5 rounded-md">{summary.onlineCount} Normal</span>
                )}
                {summary.slowCount > 0 && (
                  <span className="text-xs font-bold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded-md">{summary.slowCount} Slow</span>
                )}
                {summary.offlineCount > 0 && (
                  <span className="text-xs font-bold text-red-700 bg-red-100 px-1.5 py-0.5 rounded-md">{summary.offlineCount} Down</span>
                )}
                {summary.closedCount > 0 && (
                  <span className="text-xs font-bold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded-md">{summary.closedCount} Closed</span>
                )}
              </div>
              <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Live Status</p>
            </div>
          </div>
        </div>
      )}

      {/* How it works */}
      <div className="space-y-5">
        <h2 className="text-2xl font-extrabold tracking-tight">How it works</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-border rounded-2xl p-6 flex flex-col gap-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
            <div className="ph-icon-blue w-14 h-14 rounded-2xl flex items-center justify-center">
              <Search className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: "#0038a8" }}>Step 1</p>
              <h3 className="font-bold text-base text-foreground mb-1">Find your barangay</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Search for your barangay hall or LGU office from our growing directory of offices nationwide.
              </p>
            </div>
          </div>
          <div className="bg-white border border-border rounded-2xl p-6 flex flex-col gap-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
            <div className="ph-icon-red w-14 h-14 rounded-2xl flex items-center justify-center">
              <Eye className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: "#ce1126" }}>Step 2</p>
              <h3 className="font-bold text-base text-foreground mb-1">Check the status</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                See real-time, community-reported wait times and service availability before you leave home.
              </p>
            </div>
          </div>
          <div className="bg-white border border-border rounded-2xl p-6 flex flex-col gap-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
            <div className="ph-icon-yellow w-14 h-14 rounded-2xl flex items-center justify-center">
              <MessageSquare className="w-6 h-6 text-[#0038a8]" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: "#c9a400" }}>Step 3</p>
              <h3 className="font-bold text-base text-foreground mb-1">Share your report</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Already there? Help others by reporting the current line status — takes less than 10 seconds.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Activity Feed */}
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-extrabold tracking-tight">Live Updates</h2>
          <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground bg-white border border-border rounded-full px-3 py-1.5 shadow-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
            </span>
            Real-time
          </div>
        </div>

        <div className="space-y-3">
          {isLoadingFeed ? (
            Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full rounded-2xl" />
            ))
          ) : feed && feed.length > 0 ? (
            feed.map((item) => (
              <Link key={item.id} href={`/services/${item.serviceId}`} data-testid={`feed-item-${item.id}`}>
                <div className="group bg-white border border-border rounded-2xl shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer overflow-hidden flex">
                  <div className={`w-1.5 shrink-0 ${STATUS_BAR[item.status] ?? "bg-slate-400"}`} />
                  <div className="flex-1 p-4 sm:p-5">
                    <div className="flex justify-between items-start gap-4">
                      <div className="space-y-1 min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium">
                          <MapPin className="w-3 h-3 shrink-0" />
                          <span className="truncate">{item.barangayName}, {item.barangayCity}</span>
                        </div>
                        <h3 className="font-bold text-base text-foreground group-hover:text-primary transition-colors truncate">
                          {item.serviceName}
                        </h3>
                        {item.note && (
                          <p className="text-sm text-muted-foreground italic line-clamp-1 mt-0.5">
                            "{item.note}"
                          </p>
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-2 shrink-0">
                        <StatusBadge status={item.status} />
                        {item.waitMinutes && (
                          <span className="text-xs font-semibold bg-muted text-foreground px-2.5 py-1 rounded-full flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {item.waitMinutes} min
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="mt-3 pt-2.5 border-t border-border/50 flex justify-between items-center text-xs text-muted-foreground">
                      <span className="font-medium">
                        {item.reporterName ? `by ${item.reporterName}` : "Anonymous"}
                      </span>
                      <span>{formatDistanceToNow(new Date(item.reportedAt), { addSuffix: true })}</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))
          ) : (
            <div className="bg-white border border-dashed border-border rounded-2xl p-12 text-center space-y-3">
              <div className="ph-icon-blue w-14 h-14 rounded-2xl mx-auto flex items-center justify-center">
                <ClipboardList className="w-7 h-7 text-white" />
              </div>
              <p className="font-bold text-foreground">No recent activity</p>
              <p className="text-sm text-muted-foreground">Be the first to report a status today.</p>
              <Link href="/barangays" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary mt-2">
                Find a service <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>

        <div className="text-center pt-2">
          <Link href="/barangays" className="inline-flex items-center gap-2 text-sm font-semibold text-primary bg-white border border-border rounded-full px-5 py-2.5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
            Browse all barangays
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* SDG Banner */}
      <div className="rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4"
        style={{ background: "linear-gradient(135deg, rgba(0,56,168,0.06) 0%, rgba(252,209,22,0.08) 50%, rgba(206,17,38,0.06) 100%)", border: "1px solid rgba(0,56,168,0.12)" }}>
        <div className="ph-icon-blue w-12 h-12 rounded-2xl flex items-center justify-center shrink-0">
          <CheckCircle className="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 className="font-bold text-foreground mb-0.5">Supporting SDG 11 — Sustainable Cities and Communities</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Pila-Pila improves access to community services and makes local governance more efficient for all Filipino citizens, regardless of where they live.
          </p>
        </div>
      </div>

    </div>
  );
}
