import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "../../lib/supabase";

export default function SignInPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setError(error.message);
    } else {
      navigate("/");
    }
    setLoading(false);
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "'Inter', system-ui, sans-serif" }}>
      {/* Left panel — brand */}
      <div style={{
        flex: "0 0 45%", background: "linear-gradient(145deg, #0f172a 0%, #1e3a8a 60%, #1d4ed8 100%)",
        display: "flex", flexDirection: "column", justifyContent: "space-between",
        padding: "48px", position: "relative", overflow: "hidden",
      }}>
        {/* Decorative circles */}
        <div style={{ position: "absolute", top: "-80px", right: "-80px", width: "360px", height: "360px", borderRadius: "50%", backgroundColor: "rgba(255,255,255,0.04)" }} />
        <div style={{ position: "absolute", bottom: "-120px", left: "-60px", width: "420px", height: "420px", borderRadius: "50%", backgroundColor: "rgba(255,255,255,0.03)" }} />

        <div style={{ position: "relative", zIndex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "64px" }}>
            <div style={{ width: "36px", height: "36px", backgroundColor: "#3b82f6", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px" }}>S</div>
            <span style={{ fontSize: "20px", fontWeight: 800, color: "white", letterSpacing: "-0.02em" }}>ServiSend</span>
          </div>
          <h1 style={{ fontSize: "40px", fontWeight: 900, color: "white", lineHeight: 1.1, letterSpacing: "-0.03em", marginBottom: "20px" }}>
            Run your business.<br />Not your inbox.
          </h1>
          <p style={{ fontSize: "17px", color: "rgba(255,255,255,0.6)", lineHeight: 1.7, maxWidth: "340px" }}>
            The all-in-one platform for local service businesses — from website to jobs to customer SMS.
          </p>
        </div>

        <div style={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", gap: "16px" }}>
          {[
            { icon: "🌐", text: "Premium website, built for you" },
            { icon: "💬", text: "Automated SMS follow-ups" },
            { icon: "📋", text: "Jobs, customers & schedule in one place" },
          ].map((f) => (
            <div key={f.text} style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{ width: "36px", height: "36px", borderRadius: "8px", backgroundColor: "rgba(255,255,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px", flexShrink: 0 }}>{f.icon}</div>
              <span style={{ color: "rgba(255,255,255,0.75)", fontSize: "14px", fontWeight: 500 }}>{f.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel — form */}
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: "#f8fafc", padding: "48px" }}>
        <div style={{ width: "100%", maxWidth: "400px" }}>
          <h2 style={{ fontSize: "28px", fontWeight: 800, color: "#0f172a", letterSpacing: "-0.02em", marginBottom: "8px" }}>Welcome back</h2>
          <p style={{ fontSize: "15px", color: "#64748b", marginBottom: "36px" }}>Sign in to your ServiSend account</p>

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <Field label="Email address">
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com" style={inp}
                onFocus={(e) => (e.target.style.borderColor = "#2563eb")}
                onBlur={(e) => (e.target.style.borderColor = "#e2e8f0")} />
            </Field>
            <Field label="Password">
              <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••" style={inp}
                onFocus={(e) => (e.target.style.borderColor = "#2563eb")}
                onBlur={(e) => (e.target.style.borderColor = "#e2e8f0")} />
            </Field>
            {error && (
              <div style={{ backgroundColor: "#fef2f2", border: "1px solid #fecaca", borderRadius: "8px", padding: "10px 14px", fontSize: "13px", color: "#dc2626" }}>
                {error}
              </div>
            )}
            <button type="submit" disabled={loading} style={{
              backgroundColor: "#2563eb", color: "white", border: "none",
              borderRadius: "10px", padding: "14px", fontSize: "15px",
              fontWeight: 700, cursor: "pointer", marginTop: "4px",
              opacity: loading ? 0.7 : 1, transition: "opacity 0.15s, transform 0.1s",
            }}
              onMouseEnter={(e) => { if (!loading) e.currentTarget.style.backgroundColor = "#1d4ed8"; }}
              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "#2563eb"; }}
            >
              {loading ? "Signing in..." : "Sign In →"}
            </button>
          </form>

          <p style={{ marginTop: "24px", textAlign: "center", fontSize: "14px", color: "#94a3b8" }}>
            Don't have an account?{" "}
            <Link to="/signup" style={{ color: "#2563eb", fontWeight: 600, textDecoration: "none" }}>Sign up</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#374151", marginBottom: "6px" }}>{label}</label>
      {children}
    </div>
  );
}

const inp: React.CSSProperties = {
  width: "100%", padding: "12px 14px", border: "1.5px solid #e2e8f0",
  borderRadius: "10px", fontSize: "15px", outline: "none",
  backgroundColor: "white", color: "#0f172a", boxSizing: "border-box",
  transition: "border-color 0.15s",
};
