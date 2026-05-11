import { cn } from "@/lib/utils";
import { Zap, Wifi, TrendingDown, WifiOff, Moon, HelpCircle } from "lucide-react";

interface StatusBadgeProps {
  status: string | null | undefined;
  className?: string;
  showIcon?: boolean;
}

// Strict PH-flag colorway: blue (#0038a8), red (#ce1126), yellow (#fcd116), white.
const STATUS_CONFIG: Record<string, { label: string; icon: React.ElementType; bg: string; text: string; dot: string }> = {
  fast: {
    label: "Fast",
    icon: Zap,
    bg: "linear-gradient(135deg, #fcd116 0%, #d4a017 100%)",
    text: "#5a4500",
    dot: "#fcd116",
  },
  online: {
    label: "Online",
    icon: Wifi,
    bg: "linear-gradient(135deg, #3a6ee8 0%, #0038a8 100%)",
    text: "#ffffff",
    dot: "#3a6ee8",
  },
  slow: {
    label: "Slow",
    icon: TrendingDown,
    bg: "linear-gradient(135deg, #ffe066 0%, #fcd116 60%, #b88a00 100%)",
    text: "#5a4500",
    dot: "#fcd116",
  },
  offline: {
    label: "Offline",
    icon: WifiOff,
    bg: "linear-gradient(135deg, #e83a50 0%, #ce1126 100%)",
    text: "#ffffff",
    dot: "#ce1126",
  },
  closed: {
    label: "Closed",
    icon: Moon,
    bg: "linear-gradient(135deg, #475569 0%, #1e293b 100%)",
    text: "#ffffff",
    dot: "#94a3b8",
  },
};

export function StatusBadge({ status, className, showIcon = true }: StatusBadgeProps) {
  const normalized = status?.toLowerCase();
  const config = normalized ? STATUS_CONFIG[normalized] : null;

  if (!config) {
    return (
      <span className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border bg-muted text-muted-foreground border-border",
        className
      )}>
        <HelpCircle className="w-3 h-3" />
        Unknown
      </span>
    );
  }

  const Icon = config.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold shadow-sm border border-white/30",
        className
      )}
      style={{ background: config.bg, color: config.text }}
    >
      {showIcon && <Icon className="w-3 h-3" />}
      {config.label}
    </span>
  );
}

export function StatusDot({ status }: { status: string | null | undefined }) {
  const normalized = status?.toLowerCase();
  const config = normalized ? STATUS_CONFIG[normalized] : null;
  return (
    <span className={cn("inline-block w-2.5 h-2.5 rounded-full ring-2 ring-white shadow-sm")}
      style={{ background: config?.dot ?? "#cbd5e1" }} />
  );
}
