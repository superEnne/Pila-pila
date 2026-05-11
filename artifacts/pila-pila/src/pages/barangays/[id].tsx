import { useParams } from "wouter";
import { Link } from "wouter";
import { useGetBarangay, useListBarangayServices, getGetBarangayQueryKey, getListBarangayServicesQueryKey } from "@workspace/api-client-react";
import { StatusBadge } from "@/components/status-badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { MapPin, ArrowLeft, Clock, FileText, ChevronRight } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function BarangayDetail() {
  const params = useParams();
  const barangayId = parseInt(params.id || "0", 10);

  const { data: barangay, isLoading: isLoadingBarangay } = useGetBarangay(barangayId, { 
    query: { enabled: !!barangayId, queryKey: getGetBarangayQueryKey(barangayId) } 
  });
  
  const { data: services, isLoading: isLoadingServices } = useListBarangayServices(barangayId, {
    query: { enabled: !!barangayId, queryKey: getListBarangayServicesQueryKey(barangayId) }
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div>
        <Link href="/barangays" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground mb-4 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to Directory
        </Link>

        {isLoadingBarangay ? (
          <div className="space-y-3">
            <Skeleton className="h-10 w-3/4 max-w-md" />
            <Skeleton className="h-5 w-1/2" />
          </div>
        ) : barangay ? (
          <div className="space-y-4">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">{barangay.name}</h1>
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-6 text-muted-foreground">
              <div className="flex items-start gap-2">
                <MapPin className="w-5 h-5 shrink-0 text-primary" />
                <span>
                  {barangay.address && <span className="block">{barangay.address}</span>}
                  <span>{barangay.city}, {barangay.province}</span>
                </span>
              </div>
            </div>
          </div>
        ) : (
          <h1 className="text-2xl font-bold">Barangay not found</h1>
        )}
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-bold tracking-tight border-b pb-2">Available Services</h2>
        
        <div className="grid grid-cols-1 gap-4">
          {isLoadingServices ? (
            Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-32 w-full rounded-xl" />
            ))
          ) : services && services.length > 0 ? (
            services.map((service) => (
              <Link key={service.id} href={`/services/${service.id}`}>
                <Card className="hover:border-primary/50 transition-all hover:shadow-md cursor-pointer group bg-card">
                  <CardContent className="p-5 sm:p-6">
                    <div className="flex flex-col sm:flex-row justify-between gap-4">
                      <div className="space-y-2 flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground bg-muted px-2 py-0.5 rounded">
                            {service.category}
                          </span>
                        </div>
                        <h3 className="font-semibold text-lg group-hover:text-primary transition-colors">{service.name}</h3>
                        {service.description && (
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {service.description}
                          </p>
                        )}
                        {service.operatingHours && (
                          <div className="flex items-center gap-1.5 text-sm text-muted-foreground mt-2">
                            <Clock className="w-4 h-4 shrink-0" />
                            <span>{service.operatingHours}</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-3 shrink-0 pt-4 sm:pt-0 border-t sm:border-0 border-border/50">
                        <StatusBadge status={service.latestStatus} className="text-sm px-3 py-1" />
                        
                        {service.latestWaitMinutes && (
                          <span className="text-sm font-medium bg-muted px-2.5 py-1 rounded-md flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5" />
                            ~{service.latestWaitMinutes} min wait
                          </span>
                        )}
                        
                        <div className="text-xs text-muted-foreground text-right mt-auto hidden sm:block">
                          {service.latestReportedAt ? (
                            `Updated ${formatDistanceToNow(new Date(service.latestReportedAt), { addSuffix: true })}`
                          ) : (
                            "No recent updates"
                          )}
                        </div>
                        <ChevronRight className="w-5 h-5 text-muted-foreground sm:hidden" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))
          ) : (
            <Card className="bg-muted/30 border-dashed">
              <CardContent className="p-10 flex flex-col items-center justify-center text-center space-y-3">
                <FileText className="w-10 h-10 text-muted-foreground/50" />
                <p className="text-muted-foreground font-medium">No services listed</p>
                <p className="text-sm text-muted-foreground">Check back later or contact the barangay hall directly.</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
