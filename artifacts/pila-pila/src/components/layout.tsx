import { Link, useLocation } from "wouter";
import { Home, MapPin, BarChart3, Bell, LayoutDashboard, Shield, LogOut, User as UserIcon, LogIn, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth, logout, initials } from "@/lib/auth";
import { useNotifications } from "@/lib/notifications";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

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

const NAV_LINKS = [
  { href: "/", label: "Home", icon: Home, match: (l: string) => l === "/" },
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, match: (l: string) => l.startsWith("/dashboard") },
  { href: "/barangays", label: "Directory", icon: MapPin, match: (l: string) => l.startsWith("/barangays") },
  { href: "/reports", label: "Reports", icon: BarChart3, match: (l: string) => l.startsWith("/reports") },
];

export function Layout({ children }: LayoutProps) {
  const [location, navigate] = useLocation();
  const user = useAuth();
  const notifs = useNotifications();
  const unread = notifs.filter((n) => !n.read).length;
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [location]);

  return (
    <div className="min-h-[100dvh] flex flex-col relative">
      {/* Layered abstract PH-themed background — never plain white */}
      <div aria-hidden="true" className="fixed inset-0 -z-10 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 70% 55% at 0% 0%, rgba(0,56,168,0.28) 0%, transparent 60%)," +
            "radial-gradient(ellipse 60% 45% at 100% 12%, rgba(206,17,38,0.22) 0%, transparent 55%)," +
            "radial-gradient(ellipse 75% 55% at 90% 95%, rgba(252,209,22,0.30) 0%, transparent 60%)," +
            "radial-gradient(ellipse 55% 40% at 15% 90%, rgba(0,56,168,0.18) 0%, transparent 55%)," +
            "linear-gradient(160deg, #eef2ff 0%, #f7f3ff 35%, #fff5e0 70%, #ffe9ec 100%)",
        }} />
      {/* Big floating PH suns — soft blurred orbs for depth */}
      <div aria-hidden="true" className="fixed inset-0 -z-10 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 -left-32 w-[28rem] h-[28rem] rounded-full opacity-30 blur-3xl"
          style={{ background: "radial-gradient(circle, #0038a8 0%, transparent 70%)" }} />
        <div className="absolute top-1/3 -right-40 w-[32rem] h-[32rem] rounded-full opacity-25 blur-3xl"
          style={{ background: "radial-gradient(circle, #ce1126 0%, transparent 70%)" }} />
        <div className="absolute -bottom-40 left-1/4 w-[36rem] h-[36rem] rounded-full opacity-30 blur-3xl"
          style={{ background: "radial-gradient(circle, #fcd116 0%, transparent 70%)" }} />
      </div>
      {/* Decorative abstract icons floating in background */}
      <svg aria-hidden="true" className="fixed inset-0 -z-10 w-full h-full pointer-events-none opacity-[0.13]" preserveAspectRatio="xMidYMid slice" viewBox="0 0 1440 900">
        <defs>
          <pattern id="phsuns" x="0" y="0" width="240" height="240" patternUnits="userSpaceOnUse">
            <g fill="#0038a8">
              <circle cx="60" cy="60" r="6" />
              <g stroke="#0038a8" strokeWidth="2" strokeLinecap="round">
                <line x1="60" y1="40" x2="60" y2="48" />
                <line x1="60" y1="72" x2="60" y2="80" />
                <line x1="40" y1="60" x2="48" y2="60" />
                <line x1="72" y1="60" x2="80" y2="60" />
                <line x1="46" y1="46" x2="51" y2="51" />
                <line x1="69" y1="69" x2="74" y2="74" />
                <line x1="46" y1="74" x2="51" y2="69" />
                <line x1="69" y1="51" x2="74" y2="46" />
              </g>
            </g>
            <g fill="#ce1126">
              <circle cx="180" cy="180" r="4" />
              <g stroke="#ce1126" strokeWidth="1.6" strokeLinecap="round">
                <line x1="180" y1="166" x2="180" y2="172" />
                <line x1="180" y1="188" x2="180" y2="194" />
                <line x1="166" y1="180" x2="172" y2="180" />
                <line x1="188" y1="180" x2="194" y2="180" />
              </g>
            </g>
            <polygon points="180,40 186,55 200,55 188,64 192,78 180,70 168,78 172,64 160,55 174,55"
              fill="#fcd116" opacity="0.6" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#phsuns)" />
      </svg>

      <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-white/85 backdrop-blur-md shadow-sm">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between max-w-6xl">
          <Link href="/" className="flex items-center gap-3 font-extrabold text-xl tracking-tight group">
            <div className="ph-logo-icon w-9 h-9 rounded-xl flex items-center justify-center transition-transform group-hover:scale-105">
              <PhSunIcon className="w-5 h-5 text-yellow-300" />
            </div>
            <span className="text-foreground inline">
              Pila<span className="text-[#ce1126]">-</span><span style={{ color: "#0038a8" }}>Pila</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1 text-sm font-semibold">
            {NAV_LINKS.map((l) => {
              const Icon = l.icon;
              const active = l.match(location);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full transition-all ${
                    active
                      ? "bg-[#0038a8] text-white shadow-sm"
                      : "text-muted-foreground hover:text-foreground hover:bg-accent"
                  }`}
                  data-testid={`nav-${l.label.toLowerCase()}`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{l.label}</span>
                </Link>
              );
            })}
            {user?.role === "admin" && (
              <Link
                href="/admin"
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full transition-all ${
                  location.startsWith("/admin")
                    ? "bg-[#ce1126] text-white shadow-sm"
                    : "text-[#ce1126] hover:bg-red-50"
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                <span>Admin</span>
              </Link>
            )}
          </nav>

          <div className="flex items-center gap-2">
            {/* Notifications */}
            <Link
              href="/notifications"
              className="relative w-9 h-9 rounded-full bg-white border border-border hover:border-[#0038a8] hover:shadow-sm transition-all flex items-center justify-center"
              data-testid="nav-notifications"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4 text-foreground" />
              {unread > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold text-white flex items-center justify-center"
                  style={{ background: "#ce1126" }}>
                  {unread > 9 ? "9+" : unread}
                </span>
              )}
            </Link>

            {/* User menu / sign in */}
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger className="flex items-center gap-2 pl-1 pr-3 h-9 rounded-full bg-white border border-border hover:border-[#0038a8] hover:shadow-sm transition-all" data-testid="nav-user">
                  <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold"
                    style={{ background: user.avatarColor }}>
                    {initials(user.name)}
                  </div>
                  <span className="text-sm font-semibold hidden sm:inline">{user.name.split(" ")[0]}</span>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel className="font-bold flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold"
                      style={{ background: user.avatarColor }}>
                      {initials(user.name)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold truncate">{user.name}</p>
                      <p className="text-xs text-muted-foreground font-medium truncate">{user.email}</p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate("/profile")}>
                    <UserIcon className="w-4 h-4 mr-2" /> Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate("/dashboard")}>
                    <LayoutDashboard className="w-4 h-4 mr-2" /> Dashboard
                  </DropdownMenuItem>
                  {user.role === "admin" && (
                    <DropdownMenuItem onClick={() => navigate("/admin")}>
                      <Shield className="w-4 h-4 mr-2 text-[#ce1126]" /> Admin Panel
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => { logout(); navigate("/"); }}>
                    <LogOut className="w-4 h-4 mr-2" /> Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link
                href="/login"
                className="hidden sm:inline-flex items-center gap-1.5 h-9 px-4 rounded-full text-sm font-bold text-white shadow-sm hover:shadow-md transition-all"
                style={{ background: "#0038a8" }}
                data-testid="nav-login"
              >
                <LogIn className="w-3.5 h-3.5" />
                Sign in
              </Link>
            )}

            {/* Mobile menu */}
            <button
              onClick={() => setMobileOpen((v) => !v)}
              className="md:hidden w-9 h-9 rounded-full bg-white border border-border flex items-center justify-center"
              aria-label="Menu"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-border bg-white px-4 py-3 space-y-1">
            {NAV_LINKS.map((l) => {
              const Icon = l.icon;
              const active = l.match(location);
              return (
                <Link key={l.href} href={l.href}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold ${active ? "bg-[#0038a8] text-white" : "text-foreground hover:bg-accent"}`}>
                  <Icon className="w-4 h-4" /> {l.label}
                </Link>
              );
            })}
            {user?.role === "admin" && (
              <Link href="/admin" className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold text-[#ce1126] hover:bg-red-50">
                <Shield className="w-4 h-4" /> Admin Panel
              </Link>
            )}
            {!user && (
              <Link href="/login" className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-bold text-white" style={{ background: "#0038a8" }}>
                <LogIn className="w-4 h-4" /> Sign in
              </Link>
            )}
          </div>
        )}
      </header>

      <main className="flex-1 container mx-auto px-4 py-6 md:py-10 max-w-6xl">
        {children}
      </main>

      <footer className="border-t border-border/40 py-5 text-center text-xs text-muted-foreground font-medium">
        <span style={{ color: "#0038a8" }} className="font-bold">Pila-Pila</span>
        {" "}&mdash; Crowdsourced Barangay & Municipal Queue Tracker &middot; Built for the Filipino community
      </footer>
    </div>
  );
}
