import { Link } from "wouter";
import { useGetSummary, useGetActivityFeed } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/status-badge";
import { MapPin, Clock, Search, ChevronRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDistanceToNow } from "date-fns";

export default function Home() {
  const { data: summary, isLoading: isLoadingSummary } = useGetSummary();
  const { data: feed, isLoading: isLoadingFeed } = useGetActivityFeed();

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Hero / Command Center */}
      <section className="bg-primary text-primary-foreground rounded-2xl p-6 md:p-10 shadow-lg relative overflow-hidden">
        <div className="relative z-10 space-y-4 max-w-2xl">
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight">
            Check the line before you leave.
          </h1>
          <p className="text-primary-foreground/90 text-lg md:text-xl">
            Real-time status updates for Barangay Halls and LGU services, powered by the community.
          </p>
          <div className="pt-4 flex flex-col sm:flex-row gap-3">
            <Link href="/barangays" className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 bg-background text-primary hover:bg-background/90 h-11 px-8 shadow-sm">
              <Search className="mr-2 h-4 w-4" />
              Find your Barangay
            </Link>
          </div>
        </div>
        {/* Decorative background element */}
        <div className="absolute top-0 right-0 -translate-y-1/4 translate-x-1/4 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none" />
      </section>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Summary Stats */}
        <div className="md:col-span-1 space-y-6">
          <div>
            <h2 className="text-xl font-bold mb-4 tracking-tight">System Status</h2>
            {isLoadingSummary ? (
              <div className="space-y-4">
                <Skeleton className="h-24 w-full rounded-xl" />
                <Skeleton className="h-24 w-full rounded-xl" />
              </div>
            ) : summary ? (
              <div className="grid grid-cols-2 gap-3">
                <Card className="shadow-sm border-none bg-card hover-elevate">
                  <CardContent className="p-4 flex flex-col items-center justify-center text-center space-y-1">
                    <span className="text-3xl font-bold text-primary">{summary.totalBarangays}</span>
                    <span className="text-xs text-muted-foreground uppercase font-medium tracking-wider">Barangays</span>
                  </CardContent>
                </Card>
                <Card className="shadow-sm border-none bg-card hover-elevate">
                  <CardContent className="p-4 flex flex-col items-center justify-center text-center space-y-1">
                    <span className="text-3xl font-bold text-primary">{summary.totalServices}</span>
                    <span className="text-xs text-muted-foreground uppercase font-medium tracking-wider">Services</span>
                  </CardContent>
                </Card>
                <Card className="shadow-sm border-none bg-card hover-elevate col-span-2">
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="space-y-1 text-left">
                      <span className="text-2xl font-bold text-primary">{summary.totalReports}</span>
                      <p className="text-xs text-muted-foreground uppercase font-medium tracking-wider">Total Reports</p>
                    </div>
                    <div className="flex gap-1.5 flex-wrap justify-end max-w-[50%]">
                      {summary.onlineCount > 0 && <span className="w-3 h-3 rounded-full bg-green-500" title={`${summary.onlineCount} Online`} />}
                      {summary.fastCount > 0 && <span className="w-3 h-3 rounded-full bg-teal-500" title={`${summary.fastCount} Fast`} />}
                      {summary.slowCount > 0 && <span className="w-3 h-3 rounded-full bg-amber-500" title={`${summary.slowCount} Slow`} />}
                      {summary.offlineCount > 0 && <span className="w-3 h-3 rounded-full bg-red-500" title={`${summary.offlineCount} Offline`} />}
                      {summary.closedCount > 0 && <span className="w-3 h-3 rounded-full bg-gray-400" title={`${summary.closedCount} Closed`} />}
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : null}
          </div>
        </div>

        {/* Activity Feed */}
        <div className="md:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold tracking-tight">Live Updates</h2>
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary"></span>
              </span>
              Real-time
            </div>
          </div>
          
          <div className="space-y-3">
            {isLoadingFeed ? (
              Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-28 w-full rounded-xl" />
              ))
            ) : feed && feed.length > 0 ? (
              feed.map((item) => (
                <Link key={item.id} href={`/services/${item.serviceId}`}>
                  <Card className="transition-all hover:-translate-y-0.5 hover:shadow-md cursor-pointer border-muted/50 bg-card overflow-hidden">
                    <CardContent className="p-4 sm:p-5">
                      <div className="flex justify-between items-start gap-4">
                        <div className="space-y-1 min-w-0 flex-1">
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <MapPin className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">{item.barangayName}, {item.barangayCity}</span>
                          </div>
                          <h3 className="font-semibold text-base sm:text-lg truncate text-foreground">{item.serviceName}</h3>
                          {item.note && (
                            <p className="text-sm text-muted-foreground italic line-clamp-2 mt-2">
                              "{item.note}"
                            </p>
                          )}
                        </div>
                        <div className="flex flex-col items-end gap-2 shrink-0">
                          <StatusBadge status={item.status} />
                          {item.waitMinutes && (
                            <span className="text-xs font-medium bg-muted px-2 py-1 rounded-md text-foreground flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {item.waitMinutes} min
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="mt-4 pt-3 border-t border-border/50 flex justify-between items-center text-xs text-muted-foreground">
                        <span>Reported by {item.reporterName || "Anonymous"}</span>
                        <span>{formatDistanceToNow(new Date(item.reportedAt), { addSuffix: true })}</span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))
            ) : (
              <Card className="bg-muted/30 border-dashed">
                <CardContent className="p-10 flex flex-col items-center justify-center text-center space-y-3">
                  <Activity className="w-10 h-10 text-muted-foreground/50" />
                  <p className="text-muted-foreground font-medium">No recent activity</p>
                  <p className="text-sm text-muted-foreground">Be the first to report a status today.</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
