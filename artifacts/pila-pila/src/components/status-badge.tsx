import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: string | null | undefined;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  if (!status) {
    return <Badge variant="outline" className={cn("text-muted-foreground bg-muted/50", className)}>Unknown</Badge>;
  }

  const normalizedStatus = status.toLowerCase();

  switch (normalizedStatus) {
    case "online":
      return <Badge className={cn("bg-green-100 text-green-800 hover:bg-green-100/80 border-green-200", className)}>Online</Badge>;
    case "fast":
      return <Badge className={cn("bg-teal-100 text-teal-800 hover:bg-teal-100/80 border-teal-200", className)}>Fast</Badge>;
    case "slow":
      return <Badge className={cn("bg-amber-100 text-amber-800 hover:bg-amber-100/80 border-amber-200", className)}>Slow</Badge>;
    case "offline":
      return <Badge className={cn("bg-red-100 text-red-800 hover:bg-red-100/80 border-red-200", className)}>Offline</Badge>;
    case "closed":
      return <Badge className={cn("bg-gray-100 text-gray-800 hover:bg-gray-100/80 border-gray-200", className)}>Closed</Badge>;
    default:
      return <Badge variant="outline" className={className}>{status}</Badge>;
  }
}
