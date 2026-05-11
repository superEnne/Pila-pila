import { useState } from "react";
import { Link } from "wouter";
import { useAuth } from "@/lib/auth";
import { useGetBarangay, useListBarangayServices, useSubmitReport, useListServiceReports, getListServiceReportsQueryKey, getListBarangayServicesQueryKey, getGetActivityFeedQueryKey, getGetSummaryQueryKey, getGetBarangayQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Shield, Building2, AlertTriangle, CheckCircle2, Send, ClipboardList, Activity, Clock, Zap, Wifi, TrendingDown, WifiOff, Moon, Landmark, Home as HomeIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/status-badge";
import { OfficialBadge } from "@/components/official-badge";
import { formatDistanceToNow } from "date-fns";

const STATUS_OPTIONS = [
  { value: "fast", label: "Fast", icon: Zap },
  { value: "online", label: "Online", icon: Wifi },
  { value: "slow", label: "Slow", icon: TrendingDown },
  { value: "offline", label: "Offline", icon: WifiOff },
  { value: "closed", label: "Closed", icon: Moon },
] as const;

export default function Admin() {
  const user = useAuth();
  const qc = useQueryClient();
  const [serviceId, setServiceId] = useState<number | null>(null);
  const [status, setStatus] = useState<string>("online");
  const [waitMinutes, setWaitMinutes] = useState<string>("");
  const [note, setNote] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const officeId = user?.assignedBarangayId;
  const { data: office } = useGetBarangay(officeId ?? 0, { query: { enabled: !!officeId, queryKey: getGetBarangayQueryKey(officeId ?? 0) } });
  const { data: services, isLoading: ls } = useListBarangayServices(officeId ?? 0, { query: { enabled: !!officeId, queryKey: getListBarangayServicesQueryKey(officeId ?? 0) } });
  const { data: serviceReports } = useListServiceReports(serviceId ?? 0, { query: { enabled: !!serviceId, queryKey: getListServiceReportsQueryKey(serviceId ?? 0) } });
  const submit = useSubmitReport();

  if (!user || user.role !== "admin") {
    return (
      <div className="max-w-md mx-auto text-center py-16 space-y-4">
        <div className="ph-icon-red w-16 h-16 rounded-2xl mx-auto flex items-center justify-center">
          <AlertTriangle className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-2xl font-extrabold">Restricted area</h1>
        <p className="text-muted-foreground">The Admin Panel is for verified barangay or municipal officials only.</p>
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

  if (!officeId) {
    return (
      <div className="max-w-md mx-auto text-center py-16 space-y-4">
        <div className="ph-icon-yellow w-16 h-16 rounded-2xl mx-auto flex items-center justify-center">
          <AlertTriangle className="w-8 h-8" style={{ color: "#0038a8" }} />
        </div>
        <h1 className="text-2xl font-extrabold">No office assigned</h1>
        <p className="text-muted-foreground">Your official account isn't linked to an office. Please re-register and pick the office you manage.</p>
      </div>
    );
  }

  const isMuni = office?.type === "municipality";

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!serviceId || !officeId) return;
    submit.mutate(
      {
        serviceId,
        data: {
          status,
          waitMinutes: waitMinutes ? Number(waitMinutes) : undefined,
          note: note || undefined,
          reporterName: user!.name,
          isOfficial: true,
          officialBarangayId: officeId,
        },
      },
      {
        onSuccess: () => {
          setToast(`✓ Verified update posted for ${office?.name}.`);
          setNote("");
          setWaitMinutes("");
          qc.invalidateQueries({ queryKey: getListServiceReportsQueryKey(serviceId) });
          qc.invalidateQueries({ queryKey: getListBarangayServicesQueryKey(officeId) });
          qc.invalidateQueries({ queryKey: getGetActivityFeedQueryKey() });
          qc.invalidateQueries({ queryKey: getGetSummaryQueryKey() });
          setTimeout(() => setToast(null), 3500);
        },
        onError: () => setToast("✗ Failed to post update — please try again."),
      },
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
            <div className={`${isMuni ? "ph-icon-red" : "ph-icon-blue"} w-14 h-14 rounded-2xl flex items-center justify-center shrink-0`}>
              {isMuni ? <Landmark className="w-7 h-7 text-white" /> : <HomeIcon className="w-7 h-7 text-white" />}
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <OfficialBadge />
                <span className="inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full bg-yellow-400 text-yellow-900">
                  <Shield className="w-3 h-3" /> Official Access
                </span>
              </div>
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                {office?.name ?? user.assignedBarangayName ?? "Your Office"}
              </h1>
              <p className="text-blue-100 mt-0.5">
                {office ? `${office.city}, ${office.province} · ${office.region}` : "Loading office details..."}
              </p>
              <p className="text-blue-200 text-sm mt-2">
                Welcome back, <span className="font-bold text-white">{user.name}</span>. Status updates you post here are tagged
                <span className="font-bold text-yellow-300"> Official Verified</span>.
              </p>
            </div>
          </div>
        </div>
      </section>

      {toast && (
        <div className="rounded-xl px-4 py-3 font-bold flex items-center gap-2 animate-in fade-in slide-in-from-top-2"
          style={{ background: "linear-gradient(135deg, #fcd116 0%, #d4a017 100%)", color: "#3a2a00" }}>
          <CheckCircle2 className="w-4 h-4" /> {toast}
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-5">
        {/* Office services list (left) */}
        <div className="lg:col-span-2 bg-white border border-border rounded-2xl p-5 ph-surface-blue space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold tracking-tight flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-[#0038a8]" />
              Services at your office
            </h2>
            <span className="text-xs font-bold text-muted-foreground">{services?.length ?? 0}</span>
          </div>

          <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1">
            {ls ? (
              Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 rounded-xl" />)
            ) : (services ?? []).length === 0 ? (
              <p className="text-sm text-muted-foreground p-4 text-center">No services registered for this office.</p>
            ) : (services ?? []).map((s) => {
              const active = serviceId === s.id;
              return (
                <button key={s.id} type="button" onClick={() => setServiceId(s.id)}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 text-left transition-all ${
                    active ? "border-[#0038a8] bg-white shadow-md" : "border-transparent bg-white hover:border-[#0038a8]/30"
                  }`}>
                  <div className="ph-icon-blue w-9 h-9 rounded-xl flex items-center justify-center shrink-0">
                    <ClipboardList className="w-4 h-4 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm truncate">{s.name}</p>
                    <p className="text-[11px] text-muted-foreground truncate">{s.category}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <StatusBadge status={s.latestStatus} className="text-[10px] px-1.5 py-0.5" showIcon={false} />
                    <span className="text-[10px] text-muted-foreground font-semibold">{s.reportCount} report{s.reportCount === 1 ? "" : "s"}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Status update form + recent (right) */}
        <div className="bg-white border border-border rounded-2xl p-5 ph-surface-warm space-y-4">
          <h2 className="text-lg font-extrabold tracking-tight flex items-center gap-2">
            <Send className="w-5 h-5 text-[#ce1126]" />
            Post verified update
          </h2>

          {!serviceId ? (
            <div className="p-6 rounded-xl bg-white border-2 border-dashed border-border text-center text-sm text-muted-foreground">
              Pick a service from the list to post a verified status update.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Status</label>
                <div className="grid grid-cols-5 gap-1.5 mt-1.5">
                  {STATUS_OPTIONS.map((o) => {
                    const Icon = o.icon;
                    const active = status === o.value;
                    return (
                      <button key={o.value} type="button" onClick={() => setStatus(o.value)}
                        className={`flex flex-col items-center gap-1 py-2 rounded-lg border-2 text-[10px] font-bold transition-all ${
                          active ? "border-[#0038a8] bg-white shadow-sm" : "border-transparent bg-white/70 hover:border-[#0038a8]/30"
                        }`}>
                        <Icon className="w-3.5 h-3.5" />
                        {o.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Wait (min)</label>
                  <Input type="number" min={0} value={waitMinutes} onChange={(e) => setWaitMinutes(e.target.value)}
                    placeholder="e.g. 25" className="mt-1 h-10 rounded-xl bg-white" />
                </div>
                <div className="flex items-end">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#0038a8] bg-blue-50 border border-blue-200 rounded-lg px-2 py-2 w-full">
                    <Clock className="w-3 h-3" /> Optional
                  </div>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Note (optional)</label>
                <Input value={note} onChange={(e) => setNote(e.target.value)}
                  placeholder="Any context for citizens..."
                  className="mt-1 h-10 rounded-xl bg-white" />
              </div>

              <button type="submit" disabled={submit.isPending}
                className="w-full h-11 rounded-xl text-white font-bold shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                style={{ background: "linear-gradient(135deg, #0038a8 0%, #001750 100%)" }}>
                <Send className="w-4 h-4" />
                {submit.isPending ? "Posting..." : "Post Verified Update"}
              </button>
            </form>
          )}

          {serviceId && (
            <div className="space-y-2 pt-2 border-t border-border/60">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5" /> Recent reports for this service
              </p>
              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {(serviceReports ?? []).slice(0, 6).map((r) => (
                  <div key={r.id} className="flex items-center justify-between gap-2 p-2 rounded-lg bg-white border border-border/50">
                    <div className="flex items-center gap-2 min-w-0">
                      <StatusBadge status={r.status} className="text-[9px] px-1.5 py-0.5" showIcon={false} />
                      {r.isOfficial && <OfficialBadge compact />}
                      <span className="text-[11px] text-muted-foreground truncate">
                        {r.isOfficial ? "Barangay / Municipal Official" : "Kababayan report"} · {formatDistanceToNow(new Date(r.reportedAt), { addSuffix: true })}
                      </span>
                    </div>
                  </div>
                ))}
                {(serviceReports ?? []).length === 0 && (
                  <p className="text-xs text-muted-foreground text-center py-2">No reports yet for this service.</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 flex items-start gap-3 text-sm">
        <Shield className="w-5 h-5 text-[#0038a8] shrink-0 mt-0.5" />
        <div>
          <p className="font-bold text-[#0038a8]">Scoped admin access</p>
          <p className="text-blue-900/80">You can only post verified updates for <strong>{office?.name ?? user.assignedBarangayName}</strong>. Other offices are managed by their own assigned officials.</p>
        </div>
      </div>
    </div>
  );
}
