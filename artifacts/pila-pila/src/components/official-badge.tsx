import { ShieldCheck, Users } from "lucide-react";
import { cn } from "@/lib/utils";

export function OfficialBadge({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full font-extrabold text-white shadow-sm border border-white/30",
        compact ? "px-1.5 py-0.5 text-[9px]" : "px-2 py-0.5 text-[10px]",
        className,
      )}
      style={{ background: "linear-gradient(135deg, #0038a8 0%, #001750 100%)" }}
    >
      <ShieldCheck className={compact ? "w-2.5 h-2.5" : "w-3 h-3"} />
      Official Verified
    </span>
  );
}

export function CommunityBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border",
        className,
      )}
      style={{
        background: "rgba(252,209,22,0.15)",
        color: "#7a5500",
        borderColor: "rgba(252,209,22,0.5)",
      }}
    >
      <Users className="w-2.5 h-2.5" />
      Community
    </span>
  );
}
