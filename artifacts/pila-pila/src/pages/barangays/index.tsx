import { useState, useMemo } from "react";
import { Link } from "wouter";
import { useListBarangays } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, MapPin, ChevronRight, Building2, ClipboardList, ChevronDown, X } from "lucide-react";
import { useDebounce } from "@/hooks/use-debounce";

const REGION_MAP: Record<string, string[]> = {
  "Metro Manila (NCR)": ["Metro Manila"],
  "Luzon": ["Bulacan", "Cavite", "Laguna", "Batangas", "Pampanga", "Benguet"],
  "Visayas": ["Cebu", "Iloilo", "Negros Occidental", "Leyte"],
  "Mindanao": ["Davao del Sur", "Misamis Oriental", "Zamboanga del Sur", "South Cotabato"],
};

export default function Barangays() {
  const [search, setSearch] = useState("");
  const [selectedProvince, setSelectedProvince] = useState<string>("");
  const [selectedRegion, setSelectedRegion] = useState<string>("");
  const [showFilters, setShowFilters] = useState(false);
  const debouncedSearch = useDebounce(search, 300);

  const { data: barangays, isLoading } = useListBarangays({ search: debouncedSearch });

  const { provinces } = useMemo(() => {
    if (!barangays) return { provinces: [], cities: [] };
    const provSet = new Set(barangays.map((b) => b.province));
    const citySet = new Set(barangays.map((b) => b.city));
    return {
      provinces: [...provSet].sort(),
      cities: [...citySet].sort(),
    };
  }, [barangays]);

  const filtered = useMemo(() => {
    if (!barangays) return [];
    return barangays.filter((b) => {
      if (selectedProvince && b.province !== selectedProvince) return false;
      if (selectedRegion) {
        const regionProvinces = REGION_MAP[selectedRegion] ?? [];
        if (!regionProvinces.includes(b.province)) return false;
      }
      return true;
    });
  }, [barangays, selectedProvince, selectedRegion]);

  const hasFilters = selectedProvince || selectedRegion || debouncedSearch;

  function clearFilters() {
    setSearch("");
    setSelectedProvince("");
    setSelectedRegion("");
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Page header */}
      <div className="space-y-1">
        <h1 className="text-3xl font-extrabold tracking-tight">Barangay Directory</h1>
        <p className="text-muted-foreground text-base">
          {isLoading ? "Loading..." : `${barangays?.length ?? 0} offices across the Philippines`}
        </p>
      </div>

      {/* Search + filter bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search barangay name, city, or province..."
            className="pl-11 h-12 text-base rounded-2xl bg-white border-border shadow-sm focus-visible:ring-primary"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            data-testid="input-search"
          />
        </div>
        <button
          onClick={() => setShowFilters((v) => !v)}
          className={`flex items-center gap-2 px-5 h-12 rounded-2xl border font-semibold text-sm transition-all shadow-sm ${showFilters || selectedProvince || selectedRegion ? "text-white border-transparent" : "bg-white border-border text-foreground hover:border-primary/40"}`}
          style={(showFilters || selectedProvince || selectedRegion) ? { background: "#0038a8" } : {}}
          data-testid="button-filters"
        >
          <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? "rotate-180" : ""}`} />
          Filters
          {(selectedProvince || selectedRegion) && (
            <span className="w-5 h-5 rounded-full bg-white/30 text-xs flex items-center justify-center font-bold">
              {(selectedProvince ? 1 : 0) + (selectedRegion ? 1 : 0)}
            </span>
          )}
        </button>
      </div>

      {/* Expanded filters */}
      {showFilters && (
        <div className="bg-white border border-border rounded-2xl p-5 shadow-sm space-y-4 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Region</label>
              <div className="flex flex-wrap gap-2">
                {Object.keys(REGION_MAP).map((region) => (
                  <button
                    key={region}
                    onClick={() => {
                      setSelectedRegion(selectedRegion === region ? "" : region);
                      setSelectedProvince("");
                    }}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
                      selectedRegion === region
                        ? "text-white border-transparent"
                        : "bg-white text-muted-foreground border-border hover:border-primary/40 hover:text-foreground"
                    }`}
                    style={selectedRegion === region ? { background: "#0038a8" } : {}}
                    data-testid={`filter-region-${region}`}
                  >
                    {region}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Province</label>
              <div className="relative">
                <select
                  value={selectedProvince}
                  onChange={(e) => {
                    setSelectedProvince(e.target.value);
                    setSelectedRegion("");
                  }}
                  className="w-full h-10 pl-3 pr-8 rounded-xl border border-border bg-white text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary appearance-none"
                  data-testid="select-province"
                >
                  <option value="">All provinces</option>
                  {provinces.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Active filter chips + count */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          {debouncedSearch && (
            <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full"
              style={{ background: "rgba(0,56,168,0.1)", color: "#0038a8" }}>
              Search: "{debouncedSearch}"
              <button onClick={() => setSearch("")}><X className="w-3 h-3" /></button>
            </span>
          )}
          {selectedRegion && (
            <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full"
              style={{ background: "rgba(206,17,38,0.1)", color: "#ce1126" }}>
              {selectedRegion}
              <button onClick={() => setSelectedRegion("")}><X className="w-3 h-3" /></button>
            </span>
          )}
          {selectedProvince && (
            <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full"
              style={{ background: "rgba(252,209,22,0.2)", color: "#7a6000" }}>
              {selectedProvince}
              <button onClick={() => setSelectedProvince("")}><X className="w-3 h-3" /></button>
            </span>
          )}
          {hasFilters && (
            <button onClick={clearFilters} className="text-xs font-semibold text-muted-foreground hover:text-foreground underline">
              Clear all
            </button>
          )}
        </div>
        {!isLoading && (
          <p className="text-sm text-muted-foreground font-medium">
            {filtered.length} {filtered.length === 1 ? "barangay" : "barangays"}
          </p>
        )}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading ? (
          Array.from({ length: 9 }).map((_, i) => (
            <Skeleton key={i} className="h-40 w-full rounded-2xl" />
          ))
        ) : filtered.length > 0 ? (
          filtered.map((barangay) => (
            <Link key={barangay.id} href={`/barangays/${barangay.id}`} data-testid={`card-barangay-${barangay.id}`}>
              <div className="group h-full bg-white border border-border rounded-2xl shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all cursor-pointer overflow-hidden">
                {/* Philippine flag top bar: blue | red */}
                <div className="h-1.5 w-full flex">
                  <div className="flex-1 transition-colors" style={{ background: "#0038a8" }} />
                  <div className="flex-1 transition-colors" style={{ background: "#ce1126" }} />
                </div>
                <div className="p-5 flex flex-col gap-4 h-[calc(100%-6px)]">
                  <div className="flex items-start justify-between gap-2">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-all"
                      style={{ background: "rgba(0,56,168,0.08)" }}>
                      <Building2 className="w-5 h-5" style={{ color: "#0038a8" }} />
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground/40 group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-base text-foreground group-hover:text-primary transition-colors leading-tight line-clamp-2">
                      {barangay.name}
                    </h3>
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground mt-1.5">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{barangay.city}, {barangay.province}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground border-t border-border/50 pt-3">
                    <ClipboardList className="w-3.5 h-3.5" />
                    {barangay.serviceCount} {barangay.serviceCount === 1 ? "service" : "services"}
                  </div>
                </div>
              </div>
            </Link>
          ))
        ) : (
          <div className="col-span-full py-16 text-center space-y-4">
            <div className="ph-icon-blue w-16 h-16 rounded-2xl mx-auto flex items-center justify-center">
              <Search className="w-8 h-8 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-foreground">No barangays found</h3>
              <p className="text-muted-foreground text-sm mt-1 max-w-sm mx-auto">
                Try a different search term or clear your filters.
              </p>
            </div>
            <button
              onClick={clearFilters}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary bg-white border border-border rounded-full px-4 py-2 shadow-sm hover:shadow-md transition-all"
            >
              <X className="w-3.5 h-3.5" />
              Clear filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
