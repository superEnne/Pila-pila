import { useParams, Link } from "wouter";
import { useGetService, useListServiceReports, getGetServiceQueryKey, getListServiceReportsQueryKey } from "@workspace/api-client-react";
import { StatusBadge } from "@/components/status-badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { MapPin, ArrowLeft, Clock, History, AlertCircle, PlusCircle } from "lucide-react";
import { formatDistanceToNow, format } from "date-fns";

export default function ServiceDetail() {
  const params = useParams();
  const serviceId = parseInt(params.id || "0", 10);

  const { data: service, isLoading: isLoadingService } = useGetService(serviceId, {
    query: { enabled: !!serviceId, queryKey: getGetServiceQueryKey(serviceId) }
  });

  const { data: reports, isLoading: isLoadingReports } = useListServiceReports(serviceId, {
    query: { enabled: !!serviceId, queryKey: getListServiceReportsQueryKey(serviceId) }
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-300 pb-20">
      <div>
        {service && (
          <Link href={`/barangays/${service.barangayId}`} className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground mb-4 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back to {service.barangayName}
          </Link>
        )}

        {isLoadingService ? (
          <div className="space-y-4">
            <Skeleton className="h-8 w-24 rounded-full" />
            <Skeleton className="h-10 w-full max-w-lg" />
            <Skeleton className="h-5 w-3/4 max-w-md" />
            <Skeleton className="h-24 w-full mt-6 rounded-xl" />
          </div>
        ) : service ? (
          <div className="space-y-6">
            <div className="space-y-3">
              <span className="inline-block text-xs font-semibold uppercase tracking-wider text-muted-foreground bg-muted px-2.5 py-1 rounded">
                {service.category}
              </span>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight">{service.name}</h1>
              <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 text-muted-foreground">
                <div className="flex items-center gap-1.5 font-medium">
                  <MapPin className="w-4 h-4 shrink-0" />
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
                <p className="text-foreground/80 pt-2 max-w-2xl text-lg">
                  {service.description}
                </p>
              )}
            </div>

            <Card className="bg-card shadow-md border-primary/20 overflow-hidden">
              <div className="bg-primary/5 px-6 py-3 border-b border-primary/10 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-primary" />
                <h3 className="font-semibold text-primary text-sm uppercase tracking-wider">Current Status</h3>
              </div>
              <CardContent className="p-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                  <div className="flex items-center gap-4">
                    <StatusBadge status={service.latestStatus || "unknown"} className="text-lg px-4 py-1.5" />
                    {service.latestWaitMinutes && (
                      <div className="flex flex-col">
                        <span className="text-sm text-muted-foreground font-medium uppercase tracking-wider">Wait Time</span>
                        <span className="text-xl font-bold">~{service.latestWaitMinutes} min</span>
                      </div>
                    )}
                  </div>
                  <div className="text-right w-full sm:w-auto text-sm text-muted-foreground bg-muted/50 rounded-lg p-3">
                    {service.latestReportedAt ? (
                      <>
                        <span className="block font-medium text-foreground mb-0.5">Last updated</span>
                        {formatDistanceToNow(new Date(service.latestReportedAt), { addSuffix: true })}
                      </>
                    ) : (
                      "No reports yet"
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          <h1 className="text-2xl font-bold">Service not found</h1>
        )}
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between border-b pb-2">
          <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
            <History className="w-5 h-5 text-muted-foreground" />
            Report History
          </h2>
          <span className="text-sm font-medium bg-muted px-2.5 py-0.5 rounded-full">
            {reports?.length || 0} updates
          </span>
        </div>
        
        <div className="space-y-4">
          {isLoadingReports ? (
            Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full rounded-xl" />
            ))
          ) : reports && reports.length > 0 ? (
            <div className="relative border-l-2 border-muted ml-4 md:ml-6 space-y-6 py-2">
              {reports.map((report, index) => (
                <div key={report.id} className="relative pl-6 md:pl-8">
                  <div className="absolute w-4 h-4 bg-background border-2 border-primary rounded-full -left-[9px] top-1" />
                  <Card className="shadow-sm">
                    <CardContent className="p-4 sm:p-5">
                      <div className="flex justify-between items-start gap-4 mb-3">
                        <div className="space-y-1">
                          <StatusBadge status={report.status} />
                          {report.waitMinutes && (
                            <div className="text-sm font-medium mt-1">
                              Wait time: {report.waitMinutes} minutes
                            </div>
                          )}
                        </div>
                        <div className="text-right text-sm">
                          <div className="font-semibold text-foreground">
                            {formatDistanceToNow(new Date(report.reportedAt), { addSuffix: true })}
                          </div>
                          <div className="text-muted-foreground text-xs mt-0.5">
                            {format(new Date(report.reportedAt), "MMM d, h:mm a")}
                          </div>
                        </div>
                      </div>
                      
                      {report.note && (
                        <p className="text-sm text-foreground/90 bg-muted/50 p-3 rounded-lg italic">
                          "{report.note}"
                        </p>
                      )}
                      
                      <div className="mt-3 text-xs text-muted-foreground font-medium flex items-center gap-1.5">
                        <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                          {(report.reporterName || "A")[0].toUpperCase()}
                        </div>
                        Reported by {report.reporterName || "Anonymous User"}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
          ) : (
            <Card className="bg-muted/30 border-dashed">
              <CardContent className="p-10 flex flex-col items-center justify-center text-center space-y-3">
                <History className="w-10 h-10 text-muted-foreground/50" />
                <p className="text-muted-foreground font-medium">No history available</p>
                <p className="text-sm text-muted-foreground">Be the first to report the status of this service.</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Floating Action Button for mobile, fixed bottom bar for desktop */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-background/80 backdrop-blur-lg border-t border-border z-40 flex justify-center">
        <div className="w-full max-w-4xl px-4 flex justify-end">
          <Link href={`/report/${serviceId}`}>
            <Button size="lg" className="rounded-full shadow-lg h-14 px-8 text-base font-bold animate-in slide-in-from-bottom-10">
              <PlusCircle className="w-5 h-5 mr-2" />
              Report Status
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
