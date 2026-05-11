import { Bell, Check, Trash2, AlertTriangle, Info, MessageSquare, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { useNotifications, markAllRead, markRead, clearAll } from "@/lib/notifications";
import { formatDistanceToNow } from "date-fns";

const KIND_META: Record<string, { icon: React.ElementType; bg: string; iconColor: string }> = {
  report: { icon: MessageSquare, bg: "ph-icon-blue", iconColor: "text-white" },
  alert: { icon: AlertTriangle, bg: "ph-icon-red", iconColor: "text-white" },
  system: { icon: Info, bg: "ph-icon-yellow", iconColor: "text-[#0038a8]" },
};

export default function Notifications() {
  const items = useNotifications();
  const unread = items.filter((n) => !n.read).length;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
      {/* Header */}
      <section className="relative rounded-3xl overflow-hidden shadow-xl text-white"
        style={{ background: "linear-gradient(135deg, #ce1126 0%, #9a0d1e 100%)" }}>
        <div className="absolute inset-0 ph-mesh opacity-50" />
        <div className="relative z-10 p-8 flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="ph-icon-yellow w-14 h-14 rounded-2xl flex items-center justify-center shrink-0">
              <Bell className="w-7 h-7" style={{ color: "#0038a8" }} />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight">Notifications</h1>
              <p className="text-red-100 mt-1">
                {unread > 0 ? `${unread} unread message${unread === 1 ? "" : "s"}` : "You're all caught up!"}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={markAllRead} disabled={unread === 0}
              className="inline-flex items-center gap-2 h-10 px-4 rounded-full text-sm font-bold bg-white/15 backdrop-blur border border-white/30 hover:bg-white/25 disabled:opacity-40 disabled:cursor-not-allowed transition-all">
              <Check className="w-4 h-4" /> Mark all read
            </button>
            <button onClick={clearAll}
              className="inline-flex items-center gap-2 h-10 px-4 rounded-full text-sm font-bold bg-white/15 backdrop-blur border border-white/30 hover:bg-white/25 transition-all">
              <Trash2 className="w-4 h-4" /> Clear
            </button>
          </div>
        </div>
      </section>

      {/* List */}
      {items.length === 0 ? (
        <div className="bg-white border border-dashed border-border rounded-2xl p-16 text-center space-y-3">
          <div className="ph-icon-blue w-16 h-16 rounded-2xl mx-auto flex items-center justify-center">
            <Bell className="w-7 h-7 text-white" />
          </div>
          <h3 className="font-bold">Nothing here yet</h3>
          <p className="text-sm text-muted-foreground">When you submit reports or there are community alerts, they'll show up here.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((n) => {
            const meta = KIND_META[n.kind]!;
            const Icon = meta.icon;
            return (
              <div key={n.id}
                onClick={() => markRead(n.id)}
                className={`group flex items-start gap-4 p-4 rounded-2xl border cursor-pointer transition-all
                  ${n.read ? "bg-white border-border/60" : "bg-white border-[#0038a8]/30 shadow-sm"}`}>
                <div className={`${meta.bg} w-11 h-11 rounded-xl flex items-center justify-center shrink-0`}>
                  <Icon className={`w-5 h-5 ${meta.iconColor}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-bold flex items-center gap-2">
                        {!n.read && <span className="w-2 h-2 rounded-full" style={{ background: "#0038a8" }} />}
                        {n.title}
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">{n.body}</p>
                    </div>
                    <span className="text-xs font-semibold text-muted-foreground shrink-0">
                      {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                    </span>
                  </div>
                  {n.href && (
                    <Link href={n.href} className="inline-flex items-center gap-1 mt-2 text-xs font-bold text-[#0038a8]">
                      View <ArrowRight className="w-3 h-3" />
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
