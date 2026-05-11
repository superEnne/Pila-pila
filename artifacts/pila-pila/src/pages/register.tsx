import { useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import { UserPlus, Mail, Lock, User as UserIcon, AlertCircle, Shield, Building2, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { register } from "@/lib/auth";
import { PH_REGIONS } from "@/lib/regions";
import { useListBarangays } from "@workspace/api-client-react";

export default function Register() {
  const [, navigate] = useLocation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [region, setRegion] = useState("NCR");
  const [isAdmin, setIsAdmin] = useState(false);
  const [officeSearch, setOfficeSearch] = useState("");
  const [officeId, setOfficeId] = useState<number | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const { data: offices } = useListBarangays(isAdmin ? { region, search: officeSearch || undefined } : undefined);
  const officeList = useMemo(() => (offices ?? []).slice(0, 8), [offices]);
  const selectedOffice = useMemo(() => (offices ?? []).find((o) => o.id === officeId), [offices, officeId]);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    if (password.length < 4) { setErr("Password must be at least 4 characters."); return; }
    if (isAdmin && !selectedOffice) { setErr("Please pick the office you'll be managing."); return; }
    const res = register({
      name, email, password, region,
      role: isAdmin ? "admin" : "citizen",
      assignedBarangayId: selectedOffice?.id,
      assignedBarangayName: selectedOffice?.name,
      assignedBarangayType: (selectedOffice?.type as "barangay" | "municipality" | undefined),
    });
    if (!res.ok) { setErr(res.error); return; }
    navigate(res.user.role === "admin" ? "/admin" : "/dashboard");
  }

  return (
    <div className="max-w-md mx-auto py-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="ph-glow-border bg-white rounded-3xl shadow-xl overflow-hidden">
        <div className="ph-stripe-tri h-2 w-full" />
        <div className="p-8 space-y-5 ph-surface-warm">
          <div className="text-center space-y-2">
            <div className="ph-icon-red w-14 h-14 rounded-2xl mx-auto flex items-center justify-center">
              <UserPlus className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">Join the community</h1>
            <p className="text-sm text-muted-foreground">Help your kababayan by tracking and reporting wait times.</p>
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            <Field label="Full name" icon={UserIcon}>
              <Input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Juan Dela Cruz" className="pl-10 h-11 rounded-xl bg-white" data-testid="input-name" />
            </Field>
            <Field label="Email" icon={Mail}>
              <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="juan@example.com" className="pl-10 h-11 rounded-xl bg-white" />
            </Field>
            <Field label="Password" icon={Lock}>
              <Input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 4 characters" className="pl-10 h-11 rounded-xl bg-white" />
            </Field>
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Your region</label>
              <select value={region} onChange={(e) => { setRegion(e.target.value); setOfficeId(null); }}
                className="w-full h-11 px-3 rounded-xl border border-border bg-white text-sm font-medium">
                {PH_REGIONS.map((r) => <option key={r.code} value={r.code}>{r.code} — {r.name}</option>)}
              </select>
            </div>

            <label className="flex items-start gap-3 p-3 rounded-xl bg-yellow-50 border border-yellow-200 cursor-pointer">
              <input type="checkbox" checked={isAdmin} onChange={(e) => { setIsAdmin(e.target.checked); setOfficeId(null); }} className="mt-0.5" data-testid="checkbox-admin" />
              <div className="text-sm">
                <p className="font-bold text-yellow-900 flex items-center gap-1.5"><Shield className="w-3.5 h-3.5" /> I'm a barangay or municipal official</p>
                <p className="text-xs text-yellow-800">You'll be able to post Verified status updates for your assigned office only.</p>
              </div>
            </label>

            {isAdmin && (
              <div className="space-y-2 p-3 rounded-xl border-2 border-[#0038a8]/30 bg-blue-50/30 animate-in fade-in slide-in-from-top-2 duration-300">
                <label className="text-xs font-bold uppercase tracking-wider text-[#0038a8] flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5" /> Pick the office you officially manage
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input value={officeSearch} onChange={(e) => setOfficeSearch(e.target.value)}
                    placeholder={`Search offices in ${region}...`}
                    className="pl-9 h-10 rounded-xl bg-white" />
                </div>
                <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
                  {officeList.length === 0 && (
                    <p className="text-xs text-muted-foreground py-3 text-center">No offices found in {region}.</p>
                  )}
                  {officeList.map((o) => {
                    const active = officeId === o.id;
                    return (
                      <button key={o.id} type="button" onClick={() => setOfficeId(o.id)}
                        className={`w-full flex items-center gap-2.5 p-2.5 rounded-lg border-2 text-left transition-all ${
                          active ? "border-[#0038a8] bg-white shadow-sm" : "border-transparent bg-white/70 hover:border-[#0038a8]/30"
                        }`}>
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${o.type === "municipality" ? "ph-icon-red" : "ph-icon-blue"}`}>
                          <Building2 className="w-3.5 h-3.5 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-xs truncate">{o.name}</p>
                          <p className="text-[10px] text-muted-foreground truncate">{o.city}, {o.region}</p>
                        </div>
                        {active && <span className="text-[10px] font-bold text-[#0038a8]">SELECTED</span>}
                      </button>
                    );
                  })}
                </div>
                {selectedOffice && (
                  <p className="text-xs font-semibold text-[#0038a8]">
                    ✓ You'll manage: <span className="font-extrabold">{selectedOffice.name}</span>
                  </p>
                )}
              </div>
            )}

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

function Field({ label, icon: Icon, children }: { label: string; icon: React.ElementType; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{label}</label>
      <div className="relative">
        <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        {children}
      </div>
    </div>
  );
}
