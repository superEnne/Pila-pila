import { useParams } from "wouter";
import { Link } from "wouter";
import { useGetBarangay, useListBarangayServices, getGetBarangayQueryKey, getListBarangayServicesQueryKey } from "@workspace/api-client-react";
import { StatusBadge } from "@/components/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { MapPin, ArrowLeft, Clock, FileText, ChevronRight, Building2, ClipboardList } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

const CATEGORY_COLORS: Record<string, string> = {
  clearance: "bg-blue-50 text-blue-700",
  id: "bg-red-50 text-red-700",
  permit: "bg-amber-50 text-amber-700",
  certificate: "bg-emerald-50 text-emerald-700",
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
      <Link href="/barangays" className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors">
        <ArrowLeft className="w-4 h-4" />
        Back to Directory
      </Link>

      {/* Barangay header card */}
      {isLoadingBarangay ? (
        <div className="space-y-3">
          <Skeleton className="h-48 w-full rounded-3xl" />
        </div>
      ) : barangay ? (
        <div className="text-white rounded-3xl p-8 md:p-10 shadow-xl relative overflow-hidden"
          style={{ background: "linear-gradient(135deg, #0038a8 0%, #001e6e 45%, #8b0015 80%, #ce1126 100%)" }}>
          <div className="hero-pattern absolute inset-0 pointer-events-none" />
          <div className="absolute -right-6 -top-6 opacity-10 pointer-events-none">
            <PhSunLarge className="w-52 h-52 text-yellow-300" />
          </div>
          <div className="relative z-10 flex items-start gap-5">
            <div className="w-14 h-14 rounded-2xl bg-white/15 backdrop-blur-sm border border-white/25 flex items-center justify-center shrink-0 shadow-lg">
              <Building2 className="w-7 h-7 text-white" />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
                {barangay.name}
              </h1>
              <div className="flex items-center gap-2 text-blue-100 text-sm font-medium">
                <MapPin className="w-4 h-4 shrink-0" />
                <span>
                  {barangay.address && <>{barangay.address} &middot; </>}
                  {barangay.city}, {barangay.province}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-blue-200 text-xs font-semibold pt-1">
                <ClipboardList className="w-3.5 h-3.5" />
                {barangay.serviceCount} services available
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-12">
          <h1 className="text-2xl font-bold text-foreground">Barangay not found</h1>
        </div>
      )}

      {/* Services */}
      <div className="space-y-4">
        <h2 className="text-xl font-extrabold tracking-tight">Available Services</h2>

        <div className="grid grid-cols-1 gap-3">
          {isLoadingServices ? (
            Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-32 w-full rounded-2xl" />
            ))
          ) : services && services.length > 0 ? (
            services.map((service) => (
              <Link key={service.id} href={`/services/${service.id}`} data-testid={`card-service-${service.id}`}>
                <div className="group bg-white border border-border rounded-2xl shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer overflow-hidden flex">
                  <div className={`w-1.5 shrink-0 ${
                    service.latestStatus === "fast" ? "bg-emerald-500" :
                    service.latestStatus === "online" ? "bg-blue-500" :
                    service.latestStatus === "slow" ? "bg-amber-500" :
                    service.latestStatus === "offline" ? "bg-red-600" :
                    service.latestStatus === "closed" ? "bg-slate-400" :
                    "bg-border"
                  }`} />
                  <div className="flex-1 p-5">
                    <div className="flex flex-col sm:flex-row justify-between gap-4">
                      <div className="space-y-1.5 flex-1 min-w-0">
                        <span className={`inline-block text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${CATEGORY_COLORS[service.category] || "bg-muted text-muted-foreground"}`}>
                          {service.category}
                        </span>
                        <h3 className="font-bold text-lg group-hover:text-primary transition-colors leading-tight">
                          {service.name}
                        </h3>
                        {service.description && (
                          <p className="text-sm text-muted-foreground line-clamp-1">{service.description}</p>
                        )}
                        {service.operatingHours && (
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium">
                            <Clock className="w-3.5 h-3.5 shrink-0" />
                            {service.operatingHours}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-3 shrink-0">
                        <StatusBadge status={service.latestStatus} />
                        {service.latestWaitMinutes && (
                          <span className="text-xs font-bold bg-muted text-foreground px-2.5 py-1 rounded-full flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            ~{service.latestWaitMinutes} min
                          </span>
                        )}
                        {service.latestReportedAt ? (
                          <span className="text-xs text-muted-foreground hidden sm:block">
                            {formatDistanceToNow(new Date(service.latestReportedAt), { addSuffix: true })}
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground hidden sm:block">No updates yet</span>
                        )}
                        <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all sm:hidden" />
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))
          ) : (
            <div className="bg-white border border-dashed border-border rounded-2xl p-12 text-center space-y-3">
              <div className="ph-icon-red w-14 h-14 rounded-2xl mx-auto flex items-center justify-center">
                <FileText className="w-7 h-7 text-white" />
              </div>
              <p className="font-bold text-foreground">No services listed</p>
              <p className="text-sm text-muted-foreground">Check back later or contact the barangay hall directly.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
