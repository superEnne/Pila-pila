import { cn } from "@/lib/utils";
import { Zap, Wifi, TrendingDown, WifiOff, Moon, HelpCircle } from "lucide-react";

interface StatusBadgeProps {
  status: string | null | undefined;
  className?: string;
  showIcon?: boolean;
}

const STATUS_CONFIG: Record<string, { label: string; icon: React.ElementType; classes: string; dot: string }> = {
  fast: {
    label: "Fast",
    icon: Zap,
    classes: "bg-emerald-500 text-white border-emerald-600",
    dot: "bg-emerald-400",
  },
  online: {
    label: "Online",
    icon: Wifi,
    classes: "bg-blue-500 text-white border-blue-600",
    dot: "bg-blue-400",
  },
  slow: {
    label: "Slow",
    icon: TrendingDown,
    classes: "bg-amber-500 text-white border-amber-600",
    dot: "bg-amber-400",
  },
  offline: {
    label: "Offline",
    icon: WifiOff,
    classes: "bg-red-500 text-white border-red-600",
    dot: "bg-red-400",
  },
  closed: {
    label: "Closed",
    icon: Moon,
    classes: "bg-slate-500 text-white border-slate-600",
    dot: "bg-slate-400",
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
    <span className={cn(
      "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border shadow-sm",
      config.classes,
      className
    )}>
      {showIcon && <Icon className="w-3 h-3" />}
      {config.label}
    </span>
  );
}

export function StatusDot({ status }: { status: string | null | undefined }) {
  const normalized = status?.toLowerCase();
  const config = normalized ? STATUS_CONFIG[normalized] : null;
  return (
    <span className={cn(
      "inline-block w-2.5 h-2.5 rounded-full",
      config ? config.dot : "bg-muted-foreground/40"
    )} />
  );
}
