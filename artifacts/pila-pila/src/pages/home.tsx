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
  offline: "bg-red-500",
  closed: "bg-slate-400",
};

export default function Home() {
  const { data: summary, isLoading: isLoadingSummary } = useGetSummary();
  const { data: feed, isLoading: isLoadingFeed } = useGetActivityFeed();

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">

      {/* Hero */}
      <section className="relative rounded-3xl overflow-hidden shadow-xl bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 text-white">
        <div className="hero-pattern absolute inset-0 pointer-events-none" />
        <div className="absolute -top-20 -right-20 w-80 h-80 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-10 w-56 h-56 bg-indigo-400/20 rounded-full blur-2xl pointer-events-none" />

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
            <span className="text-amber-300">before you leave.</span>
          </h1>
          <p className="text-blue-100 text-lg md:text-xl leading-relaxed mb-8">
            Real-time, crowdsourced wait times and service status for Barangay Halls and LGU offices across the Philippines.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              href="/barangays"
              className="inline-flex items-center justify-center gap-2 bg-white text-blue-700 font-bold rounded-xl px-7 py-3.5 text-base shadow-lg hover:bg-blue-50 transition-all hover:shadow-xl hover:-translate-y-0.5"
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
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
              <Building2 className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-3xl font-extrabold text-foreground">{summary.totalBarangays}</p>
              <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mt-0.5">Barangays</p>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-border shadow-sm p-5 flex flex-col gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
              <ClipboardList className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <p className="text-3xl font-extrabold text-foreground">{summary.totalServices}</p>
              <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mt-0.5">Services</p>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-border shadow-sm p-5 flex flex-col gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
              <Users className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-3xl font-extrabold text-foreground">{summary.totalReports}</p>
              <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mt-0.5">Community Reports</p>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-border shadow-sm p-5 flex flex-col gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-amber-600" />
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
          <div className="bg-white border border-border rounded-2xl p-6 flex flex-col gap-4 shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center shadow-md">
              <Search className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-blue-600 mb-1">Step 1</p>
              <h3 className="font-bold text-base text-foreground mb-1">Find your barangay</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Search for your barangay hall or LGU office from our growing directory of 73+ offices nationwide.
              </p>
            </div>
          </div>
          <div className="bg-white border border-border rounded-2xl p-6 flex flex-col gap-4 shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center shadow-md">
              <Eye className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-indigo-600 mb-1">Step 2</p>
              <h3 className="font-bold text-base text-foreground mb-1">Check the status</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                See real-time, community-reported wait times and service availability before you leave home.
              </p>
            </div>
          </div>
          <div className="bg-white border border-border rounded-2xl p-6 flex flex-col gap-4 shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-emerald-600 flex items-center justify-center shadow-md">
              <MessageSquare className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-600 mb-1">Step 3</p>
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
              <div className="w-14 h-14 rounded-2xl bg-muted mx-auto flex items-center justify-center">
                <ClipboardList className="w-7 h-7 text-muted-foreground/50" />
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
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center shrink-0 shadow-md">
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
