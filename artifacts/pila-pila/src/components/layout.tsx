import { Link, useLocation } from "wouter";
import { Home, MapPin } from "lucide-react";

interface LayoutProps {
  children: React.ReactNode;
}

function PhSunIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="3.5" fill="currentColor" />
      <line x1="12" y1="1.5" x2="12" y2="5.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <line x1="12" y1="18.5" x2="12" y2="22.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <line x1="1.5" y1="12" x2="5.5" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <line x1="18.5" y1="12" x2="22.5" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <line x1="4.22" y1="4.22" x2="7.05" y2="7.05" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <line x1="16.95" y1="16.95" x2="19.78" y2="19.78" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <line x1="4.22" y1="19.78" x2="7.05" y2="16.95" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <line x1="16.95" y1="7.05" x2="19.78" y2="4.22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function Layout({ children }: LayoutProps) {
  const [location] = useLocation();

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background">
      <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-white/90 backdrop-blur-md shadow-sm">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between max-w-5xl">
          <Link href="/" className="flex items-center gap-3 font-extrabold text-xl tracking-tight group">
            {/* Logo placeholder — 3D Philippine flag-inspired icon */}
            <div className="ph-logo-icon w-9 h-9 rounded-xl flex items-center justify-center transition-transform group-hover:scale-105">
              <PhSunIcon className="w-5 h-5 text-yellow-300" />
            </div>
            <span className="text-foreground">
              Pila
              <span className="text-[#ce1126]">-</span>
              <span style={{ color: "#0038a8" }}>Pila</span>
            </span>
          </Link>

          <nav className="flex items-center gap-1 text-sm font-semibold">
            <Link
              href="/"
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full transition-all ${
                location === "/"
                  ? "bg-[#0038a8] text-white shadow-sm"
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
                  ? "bg-[#0038a8] text-white shadow-sm"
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
        <span style={{ color: "#0038a8" }} className="font-bold">Pila-Pila</span>
        {" "}&mdash; Crowdsourced Barangay Queue Tracker &middot; Built for the Filipino community
      </footer>
    </div>
  );
}
