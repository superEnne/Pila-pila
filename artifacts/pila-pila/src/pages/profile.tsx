import { Link, useLocation } from "wouter";
import { useAuth, logout, updateUser, initials } from "@/lib/auth";
import { useGetActivityFeed } from "@workspace/api-client-react";
import { User as UserIcon, Mail, Calendar, MapPin, LogOut, Shield, Bell, ClipboardList, Award } from "lucide-react";
import { PH_REGIONS } from "@/lib/regions";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { formatDistanceToNow } from "date-fns";

export default function Profile() {
  const user = useAuth();
  const [, navigate] = useLocation();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name ?? "");
  const [region, setRegion] = useState(user?.region ?? "NCR");
  const { data: feed } = useGetActivityFeed();

  if (!user) {
    return (
      <div className="max-w-md mx-auto text-center py-16 space-y-4">
        <div className="ph-icon-blue w-16 h-16 rounded-2xl mx-auto flex items-center justify-center">
          <UserIcon className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-2xl font-extrabold">You're not signed in</h1>
        <p className="text-muted-foreground">Sign in to view your profile and activity.</p>
        <Link href="/login" className="inline-flex items-center gap-2 h-11 px-6 rounded-xl text-white font-bold" style={{ background: "#0038a8" }}>
          Sign in
        </Link>
      </div>
    );
  }

  // Filter mock "user reports" — pretend the latest 4 belong to this user
  const myReports = (feed ?? []).slice(0, 4);

  function save() {
    updateUser({ name, region });
    setEditing(false);
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
      {/* Banner card */}
      <div className="relative rounded-3xl overflow-hidden shadow-lg text-white"
        style={{ background: `linear-gradient(135deg, ${user.avatarColor} 0%, #001e6e 70%, #0038a8 100%)` }}>
        <div className="hero-pattern absolute inset-0" />
        <div className="relative z-10 p-8 flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <div className="w-20 h-20 rounded-2xl bg-white/15 backdrop-blur border-2 border-white/40 flex items-center justify-center text-3xl font-extrabold shadow-lg">
            {initials(user.name)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-3xl font-extrabold tracking-tight truncate">{user.name}</h1>
              {user.role === "admin" && (
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-yellow-400 text-yellow-900 flex items-center gap-1">
                  <Shield className="w-3 h-3" /> Official
                </span>
              )}
            </div>
            <p className="text-blue-100 text-sm flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="inline-flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" /> {user.email}</span>
              <span className="inline-flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> {user.region}</span>
              <span className="inline-flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> Joined {new Date(user.joinedAt).toLocaleDateString()}</span>
            </p>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        {/* Stats */}
        <div className="bg-white border border-border rounded-2xl p-5 ph-surface-blue">
          <div className="ph-icon-blue w-11 h-11 rounded-xl flex items-center justify-center mb-3">
            <ClipboardList className="w-5 h-5 text-white" />
          </div>
          <p className="text-3xl font-extrabold">{myReports.length}</p>
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mt-1">Reports submitted</p>
        </div>
        <div className="bg-white border border-border rounded-2xl p-5 ph-surface-warm">
          <div className="ph-icon-yellow w-11 h-11 rounded-xl flex items-center justify-center mb-3">
            <Award className="w-5 h-5" style={{ color: "#0038a8" }} />
          </div>
          <p className="text-3xl font-extrabold">Level 2</p>
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mt-1">Community contributor</p>
        </div>
        <div className="bg-white border border-border rounded-2xl p-5">
          <div className="ph-icon-red w-11 h-11 rounded-xl flex items-center justify-center mb-3">
            <Bell className="w-5 h-5 text-white" />
          </div>
          <p className="text-3xl font-extrabold">Live</p>
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mt-1">Notifications on</p>
        </div>
      </div>

      {/* Edit profile */}
      <div className="bg-white border border-border rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-extrabold tracking-tight">Account info</h2>
          {!editing ? (
            <button onClick={() => setEditing(true)} className="text-sm font-bold px-3 py-1.5 rounded-full border border-border hover:border-[#0038a8] hover:text-[#0038a8] transition-colors">
              Edit
            </button>
          ) : (
            <div className="flex gap-2">
              <button onClick={() => { setName(user.name); setRegion(user.region ?? "NCR"); setEditing(false); }} className="text-sm font-bold px-3 py-1.5 rounded-full border border-border">Cancel</button>
              <button onClick={save} className="text-sm font-bold px-3 py-1.5 rounded-full text-white" style={{ background: "#0038a8" }}>Save</button>
            </div>
          )}
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Name</label>
            {editing ? (
              <Input value={name} onChange={(e) => setName(e.target.value)} className="mt-1 h-11 rounded-xl" />
            ) : (
              <p className="mt-1 font-semibold">{user.name}</p>
            )}
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Email</label>
            <p className="mt-1 font-semibold">{user.email}</p>
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Region</label>
            {editing ? (
              <select value={region} onChange={(e) => setRegion(e.target.value)} className="mt-1 w-full h-11 px-3 rounded-xl border border-border bg-white text-sm">
                {PH_REGIONS.map((r) => <option key={r.code} value={r.code}>{r.code} — {r.name}</option>)}
              </select>
            ) : (
              <p className="mt-1 font-semibold">{user.region}</p>
            )}
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Role</label>
            <p className="mt-1 font-semibold capitalize">{user.role}</p>
          </div>
        </div>
      </div>

      {/* Recent activity */}
      <div className="bg-white border border-border rounded-2xl p-6 space-y-4">
        <h2 className="text-xl font-extrabold tracking-tight">Recent activity</h2>
        {myReports.length === 0 ? (
          <p className="text-muted-foreground text-sm">No activity yet — submit your first report from any service page!</p>
        ) : (
          <div className="space-y-2">
            {myReports.map((r) => (
              <Link key={r.id} href={`/services/${r.serviceId}`}
                className="flex items-center justify-between p-3 rounded-xl border border-border/50 hover:border-[#0038a8]/30 hover:bg-accent/40 transition-all">
                <div className="min-w-0">
                  <p className="font-bold text-sm truncate">{r.serviceName}</p>
                  <p className="text-xs text-muted-foreground truncate">{r.barangayName}, {r.barangayCity}</p>
                </div>
                <span className="text-xs text-muted-foreground font-semibold shrink-0 ml-3">
                  {formatDistanceToNow(new Date(r.reportedAt), { addSuffix: true })}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>

      <button onClick={() => { logout(); navigate("/"); }}
        className="flex items-center gap-2 mx-auto text-sm font-semibold text-red-600 hover:text-red-700">
        <LogOut className="w-4 h-4" /> Sign out
      </button>
    </div>
  );
}
