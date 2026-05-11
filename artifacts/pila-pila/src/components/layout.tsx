import { Link, useLocation } from "wouter";
import { MapPin, Home, Zap } from "lucide-react";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [location] = useLocation();

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background">
      <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-white/80 backdrop-blur-md shadow-sm">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between max-w-5xl">
          <Link href="/" className="flex items-center gap-2.5 font-extrabold text-xl tracking-tight">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center shadow-md">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="bg-gradient-to-r from-blue-700 to-blue-500 bg-clip-text text-transparent">
              Pila-Pila
            </span>
          </Link>
          <nav className="flex items-center gap-1 text-sm font-semibold">
            <Link
              href="/"
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full transition-all ${
                location === "/"
                  ? "bg-primary text-white shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent"
              }`}
              data-testid="nav-home"
            >
              <Home className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Home</span>
            </Link>
            <Link
              href="/barangays"
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full transition-all ${
                location.startsWith("/barangays")
                  ? "bg-primary text-white shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent"
              }`}
              data-testid="nav-directory"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Directory</span>
            </Link>
          </nav>
        </div>
      </header>
      <main className="flex-1 container mx-auto px-4 py-6 md:py-10 max-w-5xl">
        {children}
      </main>
      <footer className="border-t border-border/40 py-5 text-center text-xs text-muted-foreground font-medium">
        Pila-Pila &mdash; Crowdsourced Barangay Queue Tracker &middot; Built for the Filipino community
      </footer>
    </div>
  );
}
