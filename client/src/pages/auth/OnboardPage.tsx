import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../lib/api";
import { supabase } from "../../lib/supabase";
import { useAuthStore } from "../../store/auth";

const TRADES = [
  { value: "plumber", label: "Plomero / Plumber" },
  { value: "cleaner", label: "Limpieza / Cleaning" },
  { value: "contractor", label: "Contratista / Contractor" },
  { value: "electrician", label: "Electricista / Electrician" },
  { value: "hvac", label: "HVAC" },
  { value: "landscaper", label: "Jardinería / Landscaping" },
  { value: "painter", label: "Pintor / Painter" },
  { value: "other", label: "Otro / Other" },
];

export default function OnboardPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    trade_type: "plumber",
    slug: "",
    owner_phone: "",
    owner_email: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function set(field: string, value: string) {
    setForm((f) => {
      const next = { ...f, [field]: value };
      if (field === "name") {
        next.slug = value
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");
      }
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await api.post("/businesses/onboard", form);
      const { data } = await supabase.auth.refreshSession();
      if (data.session) {
        useAuthStore.getState().setSession(data.session);
      }
      navigate("/dashboard");
    } catch (err: any) {
      setError(err.response?.data?.detail ?? "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", fontFamily: "'Inter', system-ui, sans-serif" }}>
      {/* Left panel */}
      <div style={{
        flex: "0 0 40%", background: "linear-gradient(145deg, #0f172a 0%, #1e3a8a 100%)",
        display: "flex", flexDirection: "column", justifyContent: "center",
        padding: "48px", position: "relative", overflow: "hidden",
      }}>
        <div style={{ position: "absolute", top: "-60px", right: "-60px", width: "300px", height: "300px", borderRadius: "50%", backgroundColor: "rgba(255,255,255,0.04)" }} />
        <div style={{ position: "absolute", bottom: "-100px", left: "-40px", width: "360px", height: "360px", borderRadius: "50%", backgroundColor: "rgba(255,255,255,0.03)" }} />
        <div style={{ position: "relative", zIndex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "48px" }}>
            <div style={{ width: "36px", height: "36px", backgroundColor: "#2563eb", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px", fontWeight: 800, color: "white" }}>S</div>
            <span style={{ fontSize: "20px", fontWeight: 800, color: "white", letterSpacing: "-0.02em" }}>ServiSend</span>
          </div>
          <h1 style={{ fontSize: "36px", fontWeight: 900, color: "white", lineHeight: 1.1, letterSpacing: "-0.03em", marginBottom: "16px" }}>
            One last step.
          </h1>
          <p style={{ fontSize: "16px", color: "rgba(255,255,255,0.6)", lineHeight: 1.7, marginBottom: "40px" }}>
            Tell us about your business so we can set up your dashboard, website, and automated messaging.
          </p>
          {[
            "Your website goes live at /site/your-slug",
            "New leads land in your Jobs dashboard automatically",
            "SMS follow-ups send themselves",
          ].map((s) => (
            <div key={s} style={{ display: "flex", alignItems: "flex-start", gap: "10px", marginBottom: "14px" }}>
              <span style={{ color: "#22c55e", fontWeight: 800, flexShrink: 0 }}>✓</span>
              <span style={{ color: "rgba(255,255,255,0.65)", fontSize: "14px" }}>{s}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: "#f8fafc", padding: "48px" }}>
        <div style={{ width: "100%", maxWidth: "420px" }}>
          <h2 style={{ fontSize: "26px", fontWeight: 800, color: "#0f172a", letterSpacing: "-0.02em", marginBottom: "6px" }}>Set up your business</h2>
          <p style={{ fontSize: "14px", color: "#64748b", marginBottom: "32px" }}>This takes about 60 seconds.</p>

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            <Field label="Business Name *">
              <input required value={form.name} onChange={(e) => set("name", e.target.value)}
                placeholder="Garcia Plumbing" style={inp}
                onFocus={(e) => (e.target.style.borderColor = "#2563eb")}
                onBlur={(e) => (e.target.style.borderColor = "#e2e8f0")} />
            </Field>

            <Field label="Trade Type">
              <select value={form.trade_type} onChange={(e) => set("trade_type", e.target.value)} style={inp}>
                {TRADES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </Field>

            <Field label="Website URL Slug *">
              <div style={{ display: "flex", border: "1.5px solid #e2e8f0", borderRadius: "10px", overflow: "hidden", transition: "border-color 0.15s" }}
                onFocusCapture={(e) => (e.currentTarget.style.borderColor = "#2563eb")}
                onBlurCapture={(e) => (e.currentTarget.style.borderColor = "#e2e8f0")}
              >
                <span style={{ padding: "11px 12px", backgroundColor: "#f8fafc", color: "#94a3b8", fontSize: "13px", borderRight: "1px solid #e2e8f0", whiteSpace: "nowrap", flexShrink: 0 }}>/site/</span>
                <input required value={form.slug}
                  onChange={(e) => set("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                  placeholder="garcia-plumbing"
                  style={{ flex: 1, padding: "11px 14px", border: "none", outline: "none", fontSize: "14px", color: "#0f172a", backgroundColor: "white", fontFamily: "inherit" }} />
              </div>
            </Field>

            <Field label="Your Mobile Number (for lead alerts)">
              <input type="tel" value={form.owner_phone} onChange={(e) => set("owner_phone", e.target.value)}
                placeholder="+1 (555) 000-0000" style={inp}
                onFocus={(e) => (e.target.style.borderColor = "#2563eb")}
                onBlur={(e) => (e.target.style.borderColor = "#e2e8f0")} />
            </Field>

            <Field label="Your Email (for lead alerts)">
              <input type="email" value={form.owner_email} onChange={(e) => set("owner_email", e.target.value)}
                placeholder="you@yourbusiness.com" style={inp}
                onFocus={(e) => (e.target.style.borderColor = "#2563eb")}
                onBlur={(e) => (e.target.style.borderColor = "#e2e8f0")} />
              <p style={{ fontSize: "12px", color: "#94a3b8", marginTop: "5px" }}>
                We'll text and email you when a new customer submits your contact form.
              </p>
            </Field>

            {error && (
              <div style={{ backgroundColor: "#fef2f2", border: "1px solid #fecaca", borderRadius: "8px", padding: "10px 14px", fontSize: "13px", color: "#dc2626" }}>
                {error}
              </div>
            )}

            <button type="submit" disabled={loading} style={{
              backgroundColor: "#2563eb", color: "white", border: "none",
              padding: "14px", borderRadius: "10px", fontSize: "15px",
              fontWeight: 700, cursor: "pointer", marginTop: "4px",
              opacity: loading ? 0.7 : 1,
            }}
              onMouseEnter={(e) => { if (!loading) e.currentTarget.style.backgroundColor = "#1d4ed8"; }}
              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "#2563eb"; }}
            >
              {loading ? "Setting up…" : "Launch My Dashboard →"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label style={{ display: "block", fontSize: "12px", fontWeight: 700, letterSpacing: "0.04em", textTransform: "uppercase", color: "#64748b", marginBottom: "7px" }}>{label}</label>
      {children}
    </div>
  );
}

const inp: React.CSSProperties = {
  width: "100%", padding: "11px 14px", border: "1.5px solid #e2e8f0",
  borderRadius: "10px", fontSize: "14px", outline: "none",
  backgroundColor: "white", color: "#0f172a", boxSizing: "border-box",
  transition: "border-color 0.15s", fontFamily: "inherit",
};
