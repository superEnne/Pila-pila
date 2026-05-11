import { useState } from "react";
import { Link, useLocation } from "wouter";
import { LogIn, Mail, Lock, AlertCircle, Shield } from "lucide-react";
import { Input } from "@/components/ui/input";
import { login } from "@/lib/auth";

export default function Login() {
  const [, navigate] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    const res = login(email, password);
    if (!res.ok) { setErr(res.error); return; }
    navigate(res.user.role === "admin" ? "/admin" : "/dashboard");
  }

  return (
    <div className="max-w-md mx-auto py-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="ph-glow-border bg-white rounded-3xl shadow-xl overflow-hidden">
        <div className="ph-stripe-tri h-2 w-full" />
        <div className="p-8 space-y-6 ph-surface-blue">
          <div className="text-center space-y-2">
            <div className="ph-icon-blue w-14 h-14 rounded-2xl mx-auto flex items-center justify-center">
              <LogIn className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">Welcome back</h1>
            <p className="text-sm text-muted-foreground">Sign in to track your reports and get personalized updates.</p>
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                  placeholder="juan@example.com" className="pl-10 h-11 rounded-xl bg-white" data-testid="input-email" />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••" className="pl-10 h-11 rounded-xl bg-white" data-testid="input-password" />
              </div>
            </div>

            {err && (
              <div className="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" /> {err}
              </div>
            )}

            <button type="submit"
              className="w-full h-11 rounded-xl text-white font-bold shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all"
              style={{ background: "linear-gradient(135deg, #0038a8 0%, #002478 100%)" }}
              data-testid="button-login">
              Sign in
            </button>
          </form>

          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-border" />
            <span className="text-xs font-semibold text-muted-foreground">OR</span>
            <div className="flex-1 h-px bg-border" />
          </div>

          <p className="text-center text-sm">
            New to Pila-Pila?{" "}
            <Link href="/register" className="font-bold" style={{ color: "#0038a8" }}>
              Create an account
            </Link>
          </p>

          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 text-xs text-yellow-900 flex gap-2">
            <Shield className="w-4 h-4 shrink-0 mt-0.5" />
            <span><strong>Demo mode:</strong> Accounts are stored locally in your browser. Pick "Government Official" when registering to access the Admin Panel.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
