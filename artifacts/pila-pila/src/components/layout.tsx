import { Link, useLocation } from "wouter";
import { Search, MapPin, Activity, Home } from "lucide-react";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [location] = useLocation();

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-card shadow-sm">
        <div className="container mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-bold text-lg text-primary tracking-tight">
            <Activity className="w-5 h-5" />
            <span>Pila-Pila</span>
          </Link>
          <nav className="flex items-center gap-4 text-sm font-medium">
            <Link 
              href="/" 
              className={`flex items-center gap-1.5 transition-colors hover:text-primary ${location === "/" ? "text-primary" : "text-muted-foreground"}`}
            >
              <Home className="w-4 h-4" />
              <span className="hidden sm:inline">Home</span>
            </Link>
            <Link 
              href="/barangays" 
              className={`flex items-center gap-1.5 transition-colors hover:text-primary ${location.startsWith("/barangays") ? "text-primary" : "text-muted-foreground"}`}
            >
              <MapPin className="w-4 h-4" />
              <span className="hidden sm:inline">Directory</span>
            </Link>
          </nav>
        </div>
      </header>
      <main className="flex-1 container mx-auto px-4 py-6 md:py-8 max-w-4xl">
        {children}
      </main>
    </div>
  );
}
