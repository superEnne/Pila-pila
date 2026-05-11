import { useState } from "react";
import { Link } from "wouter";
import { useListBarangays } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Search, MapPin, ChevronRight, Building2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useDebounce } from "@/hooks/use-debounce";

export default function Barangays() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);

  const { data: barangays, isLoading } = useListBarangays({ search: debouncedSearch });

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Barangay Directory</h1>
        <p className="text-muted-foreground">Find your local government office to check their status.</p>
      </div>

      <div className="relative max-w-xl">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input 
          placeholder="Search by barangay name or city..." 
          className="pl-10 h-12 text-base rounded-xl bg-card border-muted-foreground/20"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full rounded-xl" />
          ))
        ) : barangays && barangays.length > 0 ? (
          barangays.map((barangay) => (
            <Link key={barangay.id} href={`/barangays/${barangay.id}`}>
              <Card className="hover:border-primary/50 transition-colors cursor-pointer group h-full">
                <CardContent className="p-5 flex flex-col h-full justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-lg line-clamp-1 group-hover:text-primary transition-colors">
                        {barangay.name}
                      </h3>
                      <Building2 className="w-5 h-5 text-muted-foreground/50 shrink-0" />
                    </div>
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <MapPin className="w-4 h-4 shrink-0" />
                      <span className="truncate">{barangay.city}, {barangay.province}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm pt-4 border-t border-border/50 mt-auto">
                    <span className="font-medium text-foreground bg-muted px-2.5 py-1 rounded-md">
                      {barangay.serviceCount} services
                    </span>
                    <span className="text-primary font-medium flex items-center group-hover:translate-x-1 transition-transform">
                      View details <ChevronRight className="w-4 h-4 ml-0.5" />
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))
        ) : (
          <div className="col-span-full py-12 text-center space-y-3">
            <div className="mx-auto w-16 h-16 rounded-full bg-muted flex items-center justify-center">
              <Search className="w-8 h-8 text-muted-foreground/50" />
            </div>
            <h3 className="text-lg font-medium">No barangays found</h3>
            <p className="text-muted-foreground max-w-sm mx-auto">
              We couldn't find any barangays matching "{search}". Try checking your spelling or searching for a city.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
