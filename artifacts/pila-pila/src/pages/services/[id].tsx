import { useParams, Link } from "wouter";
import { useGetService, useListServiceReports, getGetServiceQueryKey, getListServiceReportsQueryKey } from "@workspace/api-client-react";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { MapPin, ArrowLeft, Clock, History, PlusCircle, ShieldCheck, Users } from "lucide-react";
import { formatDistanceToNow, format } from "date-fns";

const STATUS_BG: Record<string, string> = {
  fast: "from-emerald-600 to-teal-600",
  online: "from-blue-600 to-blue-700",
  slow: "from-amber-500 to-orange-500",
  offline: "from-red-600 to-red-700",
  closed: "from-slate-500 to-slate-600",
};

export default function ServiceDetail() {
  const params = useParams();
  const serviceId = parseInt(params.id || "0", 10);

  const { data: service, isLoading: isLoadingService } = useGetService(serviceId, {
    query: { enabled: !!serviceId, queryKey: getGetServiceQueryKey(serviceId) }
  });

  const { data: reports, isLoading: isLoadingReports } = useListServiceReports(serviceId, {
    query: { enabled: !!serviceId, queryKey: getListServiceReportsQueryKey(serviceId) }
  });

  const gradientClass = service?.latestStatus
    ? (STATUS_BG[service.latestStatus] || "from-blue-600 to-blue-700")
    : "from-blue-700 to-indigo-700";

  return (
    <div className="space-y-8 animate-in fade-in duration-300 pb-28">
      {service && (
        <Link href={`/barangays/${service.barangayId}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back to {service.barangayName}
        </Link>
      )}

      {isLoadingService ? (
        <div className="space-y-4">
          <Skeleton className="h-10 w-24 rounded-full" />
          <Skeleton className="h-56 w-full rounded-3xl" />
        </div>
      ) : service ? (
        <div className="space-y-4">
          {/* Category pill */}
          <span className="inline-block text-xs font-bold uppercase tracking-wider bg-muted text-muted-foreground px-3 py-1.5 rounded-full">
            {service.category}
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">{service.name}</h1>
          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground font-medium">
            <div className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-primary shrink-0" />
              {service.barangayName}, {service.barangayCity}
            </div>
            {service.operatingHours && (
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 shrink-0" />
                {service.operatingHours}
              </div>
            )}
          </div>
          {service.description && (
            <p className="text-foreground/75 text-base max-w-2xl">{service.description}</p>
          )}

          {/* Current status hero card */}
          <div className={`bg-gradient-to-br ${gradientClass} text-white rounded-3xl p-7 shadow-xl relative overflow-hidden`}>
            <div className="hero-pattern absolute inset-0 pointer-events-none opacity-50" />
            <div className="absolute -top-8 -right-8 w-40 h-40 bg-white/10 rounded-full blur-2xl pointer-events-none" />
            <div className="relative z-10">
              <p className="text-xs font-bold uppercase tracking-widest text-white/70 mb-3">Current Status</p>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
                <div className="flex items-center gap-5">
                  <StatusBadge
                    status={service.latestStatus || "unknown"}
                    className="text-sm px-4 py-2 bg-white/20 border-white/30 text-white backdrop-blur-sm"
                    showIcon={true}
                  />
                  {service.latestWaitMinutes && (
                    <div className="flex flex-col">
                      <span className="text-3xl font-extrabold">{service.latestWaitMinutes}<span className="text-lg font-semibold text-white/80 ml-1">min</span></span>
                      <span className="text-xs text-white/70 font-medium">estimated wait</span>
                    </div>
                  )}
                </div>
                <div className="text-sm text-white/70 bg-black/20 backdrop-blur-sm rounded-xl p-3 min-w-[160px]">
                  {service.latestReportedAt ? (
                    <>
                      <span className="block font-bold text-white text-xs uppercase tracking-wider mb-0.5">Last updated</span>
                      {formatDistanceToNow(new Date(service.latestReportedAt), { addSuffix: true })}
                    </>
                  ) : (
                    <span className="font-medium">No reports yet — be the first!</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <h1 className="text-2xl font-bold">Service not found</h1>
      )}

      {/* Report history */}
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-extrabold tracking-tight flex items-center gap-2">
            <History className="w-5 h-5 text-muted-foreground" />
            Report History
          </h2>
          <span className="text-xs font-bold bg-muted text-muted-foreground px-3 py-1.5 rounded-full">
            {reports?.length || 0} updates
          </span>
        </div>

        {isLoadingReports ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full rounded-2xl" />
            ))}
          </div>
        ) : reports && reports.length > 0 ? (
          <div className="relative pl-5 border-l-2 border-muted space-y-5">
            {reports.map((report) => (
              <div key={report.id} className="relative" data-testid={`report-${report.id}`}>
                {/* Timeline dot */}
                <div className={`absolute -left-[calc(1.25rem+1px)] top-4 w-4 h-4 rounded-full border-2 border-white shadow ${
                  report.status === "fast" ? "bg-emerald-500" :
                  report.status === "online" ? "bg-blue-500" :
                  report.status === "slow" ? "bg-amber-500" :
                  report.status === "offline" ? "bg-red-500" :
                  "bg-slate-400"
                }`} />
                <div className="bg-white border border-border rounded-2xl shadow-sm p-4 sm:p-5 ml-2">
                  <div className="flex justify-between items-start gap-4 mb-3">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <StatusBadge status={report.status} />
                      {report.waitMinutes && (
                        <span className="text-xs font-bold bg-muted text-foreground px-2.5 py-1 rounded-full flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {report.waitMinutes} min wait
                        </span>
                      )}
                    </div>
                    <div className="text-right text-sm shrink-0">
                      <div className="font-bold text-foreground text-xs">
                        {formatDistanceToNow(new Date(report.reportedAt), { addSuffix: true })}
                      </div>
                      <div className="text-muted-foreground text-xs mt-0.5">
                        {format(new Date(report.reportedAt), "MMM d, h:mm a")}
                      </div>
                    </div>
                  </div>

                  {report.note && (
                    <p className="text-sm text-foreground/80 bg-muted/50 px-3.5 py-2.5 rounded-xl italic mb-3 border border-border/50">
                      "{report.note}"
                    </p>
                  )}

                  <div className="flex items-center gap-2 text-xs font-semibold">
                    {report.isOfficial ? (
                      <>
                        <div className="w-5 h-5 rounded-full flex items-center justify-center"
                          style={{ background: "linear-gradient(135deg, #0038a8 0%, #001750 100%)" }}>
                          <ShieldCheck className="w-3 h-3 text-white" />
                        </div>
                        <span className="text-[#0038a8]">Barangay / Municipal Official</span>
                        <span className="px-1.5 py-0.5 rounded-full text-[9px] font-extrabold text-white"
                          style={{ background: "linear-gradient(135deg, #0038a8 0%, #001750 100%)" }}>
                          VERIFIED
                        </span>
                      </>
                    ) : (
                      <>
                        <div className="w-5 h-5 rounded-full bg-yellow-100 border border-yellow-300 flex items-center justify-center">
                          <Users className="w-3 h-3" style={{ color: "#7a5500" }} />
                        </div>
                        <span className="text-muted-foreground">Kababayan report</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white border border-dashed border-border rounded-2xl p-12 text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-muted mx-auto flex items-center justify-center">
              <History className="w-7 h-7 text-muted-foreground/40" />
            </div>
            <p className="font-bold text-foreground">No history yet</p>
            <p className="text-sm text-muted-foreground">Be the first to report this service's status.</p>
          </div>
        )}
      </div>

      {/* Floating Report Button */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-background/90 backdrop-blur-lg border-t border-border z-40">
        <div className="max-w-5xl mx-auto flex justify-center sm:justify-end">
          <Link href={`/report/${serviceId}`}>
            <Button
              size="lg"
              className="rounded-2xl shadow-xl h-14 px-8 text-base font-bold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 border-0 transition-all hover:shadow-2xl hover:-translate-y-0.5"
              data-testid="button-report-status"
            >
              <PlusCircle className="w-5 h-5 mr-2" />
              Report Status
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
