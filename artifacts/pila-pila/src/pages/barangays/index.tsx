import { useState } from "react";
import { Link } from "wouter";
import { useListBarangays } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, MapPin, ChevronRight, Building2, ClipboardList } from "lucide-react";
import { useDebounce } from "@/hooks/use-debounce";

export default function Barangays() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);

  const { data: barangays, isLoading } = useListBarangays({ search: debouncedSearch });

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Page header */}
      <div className="space-y-1">
        <h1 className="text-3xl font-extrabold tracking-tight">Barangay Directory</h1>
        <p className="text-muted-foreground text-base">Find your local government office and check what's happening right now.</p>
      </div>

      {/* Search */}
      <div className="relative max-w-xl">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-muted-foreground" />
        <Input
          placeholder="Search barangay name, city, or province..."
          className="pl-11 h-12 text-base rounded-2xl bg-white border-border shadow-sm focus-visible:ring-primary"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          data-testid="input-search"
        />
      </div>

      {/* Count line */}
      {!isLoading && barangays && (
        <p className="text-sm text-muted-foreground font-medium">
          {barangays.length} {barangays.length === 1 ? "barangay" : "barangays"} found
          {debouncedSearch && <span> for <span className="text-foreground font-semibold">"{debouncedSearch}"</span></span>}
        </p>
      )}

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-40 w-full rounded-2xl" />
          ))
        ) : barangays && barangays.length > 0 ? (
          barangays.map((barangay) => (
            <Link key={barangay.id} href={`/barangays/${barangay.id}`} data-testid={`card-barangay-${barangay.id}`}>
              <div className="group h-full bg-white border border-border rounded-2xl shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all cursor-pointer overflow-hidden">
                {/* Top accent strip */}
                <div className="h-1.5 w-full bg-gradient-to-r from-blue-500 to-indigo-500 group-hover:from-blue-600 group-hover:to-indigo-600 transition-colors" />
                <div className="p-5 flex flex-col gap-4 h-[calc(100%-6px)]">
                  <div className="flex items-start justify-between gap-2">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center shrink-0 group-hover:bg-blue-100 transition-colors">
                      <Building2 className="w-5 h-5 text-blue-600" />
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
            <div className="w-16 h-16 rounded-2xl bg-muted mx-auto flex items-center justify-center">
              <Search className="w-8 h-8 text-muted-foreground/40" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-foreground">No barangays found</h3>
              <p className="text-muted-foreground text-sm mt-1 max-w-sm mx-auto">
                No results for "{search}". Try a different name or city.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
