import { useState, useMemo } from "react";
import { Link } from "wouter";
import { useListBarangays } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, MapPin, ChevronRight, Building2, ClipboardList, X, Landmark, Home as HomeIcon } from "lucide-react";
import { useDebounce } from "@/hooks/use-debounce";
import { PH_REGIONS, REGION_GROUPS } from "@/lib/regions";

type TypeFilter = "" | "barangay" | "municipality";

export default function Barangays() {
  const [search, setSearch] = useState("");
  const [selectedRegion, setSelectedRegion] = useState<string>("");
  const [selectedType, setSelectedType] = useState<TypeFilter>("");
  const [selectedGroup, setSelectedGroup] = useState<string>("");
  const debouncedSearch = useDebounce(search, 300);

  const { data: barangays, isLoading } = useListBarangays({
    search: debouncedSearch,
    region: selectedRegion || undefined,
    type: (selectedType || undefined) as any,
  });

  const filtered = useMemo(() => {
    if (!barangays) return [];
    return barangays.filter((b) => {
      if (selectedGroup) {
        const meta = PH_REGIONS.find((r) => r.code === b.region);
        if (!meta || meta.group !== selectedGroup) return false;
      }
      return true;
    });
  }, [barangays, selectedGroup]);

  const regionCounts = useMemo(() => {
    const m = new Map<string, number>();
    if (!barangays) return m;
    for (const b of barangays) m.set(b.region, (m.get(b.region) ?? 0) + 1);
    return m;
  }, [barangays]);

  const muniCount = filtered.filter((b) => b.type === "municipality").length;
  const brgyCount = filtered.filter((b) => b.type === "barangay").length;
  const hasFilters = selectedRegion || selectedType || selectedGroup || debouncedSearch;

  function clearFilters() {
    setSearch("");
    setSelectedRegion("");
    setSelectedType("");
    setSelectedGroup("");
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Hero header — PH themed */}
      <section className="relative rounded-3xl overflow-hidden shadow-xl text-white"
        style={{ background: "linear-gradient(135deg, #0038a8 0%, #002478 50%, #ce1126 100%)" }}>
        <div className="absolute inset-0 ph-mesh opacity-50" />
        <div className="absolute inset-0 hero-pattern opacity-30" />
        <div className="relative z-10 p-7 md:p-10 flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <div className="ph-icon-yellow w-16 h-16 rounded-2xl flex items-center justify-center shrink-0">
            <Landmark className="w-8 h-8" style={{ color: "#0038a8" }} />
          </div>
          <div className="flex-1">
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Office Directory</h1>
            <p className="text-blue-100 text-base mt-1">
              {isLoading ? "Loading..." : `${barangays?.length ?? 0} barangay & municipal offices nationwide`}
            </p>
          </div>
          <div className="flex gap-3 sm:flex-col sm:items-end">
            <div className="px-4 py-2 rounded-2xl bg-white/15 backdrop-blur border border-white/25">
              <p className="text-xs font-bold uppercase tracking-wider text-blue-100">Municipal</p>
              <p className="text-2xl font-extrabold tabular-nums">{muniCount || (barangays ?? []).filter((b) => b.type === "municipality").length}</p>
            </div>
            <div className="px-4 py-2 rounded-2xl bg-white/15 backdrop-blur border border-white/25">
              <p className="text-xs font-bold uppercase tracking-wider text-blue-100">Barangay</p>
              <p className="text-2xl font-extrabold tabular-nums">{brgyCount || (barangays ?? []).filter((b) => b.type === "barangay").length}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Search + type filter */}
      <div className="bg-white border border-border rounded-2xl p-4 ph-surface-blue space-y-4 shadow-sm">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search office, city, province, or region..."
              className="pl-11 h-12 text-base rounded-xl bg-white border-border shadow-sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              data-testid="input-search"
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setSelectedType(selectedType === "municipality" ? "" : "municipality")}
              className={`flex items-center gap-2 h-12 px-4 rounded-xl text-sm font-bold transition-all border-2 ${
                selectedType === "municipality" ? "text-white border-transparent shadow-md" : "bg-white text-foreground border-border hover:border-[#ce1126]/40"
              }`}
              style={selectedType === "municipality" ? { background: "linear-gradient(135deg, #ce1126 0%, #9a0d1e 100%)" } : {}}
              data-testid="filter-municipal"
            >
              <Landmark className="w-4 h-4" /> Municipal
            </button>
            <button
              onClick={() => setSelectedType(selectedType === "barangay" ? "" : "barangay")}
              className={`flex items-center gap-2 h-12 px-4 rounded-xl text-sm font-bold transition-all border-2 ${
                selectedType === "barangay" ? "text-white border-transparent shadow-md" : "bg-white text-foreground border-border hover:border-[#0038a8]/40"
              }`}
              style={selectedType === "barangay" ? { background: "linear-gradient(135deg, #0038a8 0%, #002478 100%)" } : {}}
              data-testid="filter-barangay"
            >
              <HomeIcon className="w-4 h-4" /> Barangay
            </button>
          </div>
        </div>

        {/* Group chips: Luzon / Visayas / Mindanao */}
        <div className="flex flex-wrap gap-2">
          {REGION_GROUPS.map((g) => (
            <button
              key={g}
              onClick={() => { setSelectedGroup(selectedGroup === g ? "" : g); }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border-2 transition-all ${
                selectedGroup === g ? "text-white border-transparent shadow-sm" : "bg-white text-foreground border-border hover:border-[#0038a8]/40"
              }`}
              style={selectedGroup === g ? { background: g === "Luzon" ? "#0038a8" : g === "Visayas" ? "#d4a017" : "#ce1126" } : {}}
            >
              {g}
            </button>
          ))}
          <span className="w-px bg-border self-stretch mx-1" />
          {PH_REGIONS.filter((r) => !selectedGroup || r.group === selectedGroup).map((r) => {
            const c = regionCounts.get(r.code) ?? 0;
            const active = selectedRegion === r.code;
            return (
              <button
                key={r.code}
                onClick={() => setSelectedRegion(active ? "" : r.code)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border-2 transition-all ${
                  active ? "text-white border-transparent shadow-sm" : "bg-white text-foreground border-border hover:border-[#0038a8]/40"
                }`}
                style={active ? { background: r.color } : {}}
              >
                {r.code}
                <span className={`ml-1.5 text-[10px] px-1.5 py-0.5 rounded ${active ? "bg-white/25" : "bg-muted text-muted-foreground"}`}>{c}</span>
              </button>
            );
          })}
        </div>

        {hasFilters && (
          <div className="flex items-center gap-2 pt-1">
            <span className="text-xs font-semibold text-muted-foreground">Active filters</span>
            <button onClick={clearFilters}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#ce1126] hover:underline">
              <X className="w-3 h-3" /> Clear all
            </button>
            <span className="ml-auto text-xs font-bold text-muted-foreground">{filtered.length} result{filtered.length === 1 ? "" : "s"}</span>
          </div>
        )}
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading ? (
          Array.from({ length: 9 }).map((_, i) => <Skeleton key={i} className="h-44 w-full rounded-2xl" />)
        ) : filtered.length > 0 ? (
          filtered.map((b) => {
            const isMuni = b.type === "municipality";
            const meta = PH_REGIONS.find((r) => r.code === b.region);
            return (
              <Link key={b.id} href={`/barangays/${b.id}`} data-testid={`card-barangay-${b.id}`}>
                <div className="group relative h-full bg-white border border-border rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer overflow-hidden">
                  {/* Decorative PH colorway corner */}
                  <div className="absolute -right-10 -top-10 w-32 h-32 rounded-full opacity-10 group-hover:opacity-20 transition-opacity"
                    style={{ background: isMuni
                      ? "radial-gradient(circle, #ce1126 0%, transparent 70%)"
                      : "radial-gradient(circle, #0038a8 0%, transparent 70%)" }} />
                  <div className="absolute -left-8 -bottom-8 w-24 h-24 rounded-full opacity-10"
                    style={{ background: "radial-gradient(circle, #fcd116 0%, transparent 70%)" }} />

                  {/* PH flag accent strip */}
                  <div className="ph-stripe-tri h-1.5 w-full" />

                  <div className="relative z-10 p-5 flex flex-col gap-3 h-[calc(100%-6px)]">
                    {/* Top row: 3D icon + type badge */}
                    <div className="flex items-start justify-between gap-2">
                      <div className={`${isMuni ? "ph-icon-red" : "ph-icon-blue"} w-12 h-12 rounded-xl flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform`}>
                        {isMuni ? <Landmark className="w-5 h-5 text-white" /> : <HomeIcon className="w-5 h-5 text-white" />}
                      </div>
                      <div className="flex flex-col items-end gap-1.5">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full"
                          style={{
                            background: isMuni ? "rgba(206,17,38,0.1)" : "rgba(0,56,168,0.1)",
                            color: isMuni ? "#ce1126" : "#0038a8",
                          }}>
                          {isMuni ? "Municipal" : "Barangay"}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full text-white shadow-sm"
                          style={{ background: meta?.color ?? "#64748b" }}>
                          {b.region}
                        </span>
                      </div>
                    </div>

                    <div className="flex-1">
                      <h3 className="font-extrabold text-base text-foreground group-hover:text-[#0038a8] transition-colors leading-tight line-clamp-2">
                        {b.name}
                      </h3>
                      <div className="flex items-center gap-1.5 text-sm text-muted-foreground mt-1.5">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{b.city}, {b.province}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-border/50 pt-3">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
                        <ClipboardList className="w-3.5 h-3.5" />
                        {b.serviceCount} {b.serviceCount === 1 ? "service" : "services"}
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-foreground/60 group-hover:text-[#0038a8] group-hover:translate-x-0.5 transition-all" />
                    </div>
                  </div>
                </div>
              </Link>
            );
          })
        ) : (
          <div className="col-span-full py-16 text-center space-y-4">
            <div className="ph-icon-blue w-16 h-16 rounded-2xl mx-auto flex items-center justify-center">
              <Search className="w-8 h-8 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-foreground">No offices found</h3>
              <p className="text-muted-foreground text-sm mt-1 max-w-sm mx-auto">
                Try a different search term or clear your filters.
              </p>
            </div>
            <button
              onClick={clearFilters}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary bg-white border border-border rounded-full px-4 py-2 shadow-sm hover:shadow-md transition-all"
            >
              <X className="w-3.5 h-3.5" /> Clear filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
