import { useState } from "react";
import { Link, useLocation } from "wouter";
import { UserPlus, Mail, Lock, User as UserIcon, AlertCircle, Shield } from "lucide-react";
import { Input } from "@/components/ui/input";
import { register } from "@/lib/auth";
import { PH_REGIONS } from "@/lib/regions";

export default function Register() {
  const [, navigate] = useLocation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [region, setRegion] = useState("NCR");
  const [isAdmin, setIsAdmin] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    if (password.length < 4) { setErr("Password must be at least 4 characters."); return; }
    const res = register({ name, email, password, role: isAdmin ? "admin" : "citizen", region });
    if (!res.ok) { setErr(res.error); return; }
    navigate(res.user.role === "admin" ? "/admin" : "/dashboard");
  }

  return (
    <div className="max-w-md mx-auto py-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="ph-glow-border bg-white rounded-3xl shadow-xl overflow-hidden">
        <div className="ph-stripe-tri h-2 w-full" />
        <div className="p-8 space-y-6 ph-surface-warm">
          <div className="text-center space-y-2">
            <div className="ph-icon-red w-14 h-14 rounded-2xl mx-auto flex items-center justify-center">
              <UserPlus className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">Join the community</h1>
            <p className="text-sm text-muted-foreground">Help your kababayan by tracking and reporting wait times.</p>
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Full name</label>
              <div className="relative">
                <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input required value={name} onChange={(e) => setName(e.target.value)}
                  placeholder="Juan Dela Cruz" className="pl-10 h-11 rounded-xl bg-white" data-testid="input-name" />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                  placeholder="juan@example.com" className="pl-10 h-11 rounded-xl bg-white" />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 4 characters" className="pl-10 h-11 rounded-xl bg-white" />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Your region</label>
              <select value={region} onChange={(e) => setRegion(e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-border bg-white text-sm font-medium">
                {PH_REGIONS.map((r) => <option key={r.code} value={r.code}>{r.code} — {r.name}</option>)}
              </select>
            </div>

            <label className="flex items-start gap-3 p-3 rounded-xl bg-yellow-50 border border-yellow-200 cursor-pointer">
              <input type="checkbox" checked={isAdmin} onChange={(e) => setIsAdmin(e.target.checked)} className="mt-0.5" data-testid="checkbox-admin" />
              <div className="text-sm">
                <p className="font-bold text-yellow-900 flex items-center gap-1.5"><Shield className="w-3.5 h-3.5" /> I'm a government official</p>
                <p className="text-xs text-yellow-800">Unlocks the Admin Panel for managing offices and services.</p>
              </div>
            </label>

            {err && (
              <div className="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" /> {err}
              </div>
            )}

            <button type="submit"
              className="w-full h-11 rounded-xl text-white font-bold shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all"
              style={{ background: "linear-gradient(135deg, #ce1126 0%, #9a0d1e 100%)" }}
              data-testid="button-register">
              Create account
            </button>
          </form>

          <p className="text-center text-sm">
            Already a member?{" "}
            <Link href="/login" className="font-bold" style={{ color: "#0038a8" }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
