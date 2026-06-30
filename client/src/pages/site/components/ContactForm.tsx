import { useState } from "react";
import type { Lang } from "../../../i18n";
import { t } from "../../../i18n";

interface Props {
  slug: string;
  color: string;
  lang?: Lang;
  dark?: boolean;
}

export default function ContactForm({ slug, color, lang = "es", dark = false }: Props) {
  const [form, setForm] = useState({
    name: "", phone: "", email: "", message: "", language_pref: lang,
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function set(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/v1/website/${slug}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Failed");
      setSubmitted(true);
    } catch {
      setError(t(lang, "error"));
    } finally {
      setLoading(false);
    }
  }

  if (submitted) {
    return (
      <div style={{
        textAlign: "center", padding: "40px 24px",
        background: "linear-gradient(135deg, #f0fdf4, #dcfce7)",
        borderRadius: "16px", border: "1px solid #bbf7d0",
      }}>
        <div style={{ fontSize: "48px", marginBottom: "12px" }}>✅</div>
        <p style={{ fontWeight: 700, fontSize: "18px", color: "#15803d", marginBottom: "6px" }}>
          {t(lang, "contact_success")}
        </p>
        <p style={{ color: "#16a34a", fontSize: "14px" }}>We'll be in touch shortly.</p>
      </div>
    );
  }

  const labelStyle: React.CSSProperties = {
    display: "block", fontSize: "12px", fontWeight: 600,
    textTransform: "uppercase", letterSpacing: "0.05em",
    color: dark ? "#9ca3af" : "#6b7280", marginBottom: "6px",
  };

  const inputStyle: React.CSSProperties = {
    width: "100%", padding: "12px 16px",
    border: dark ? "1px solid #374151" : "1px solid #e5e7eb",
    borderRadius: "10px", fontSize: "15px", outline: "none",
    backgroundColor: dark ? "#1f2937" : "white",
    color: dark ? "#f9fafb" : "#111827",
    boxSizing: "border-box",
    transition: "border-color 0.15s",
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
        <div>
          <label style={labelStyle}>{t(lang, "contact_name")} *</label>
          <input required value={form.name} onChange={(e) => set("name", e.target.value)}
            placeholder="John Smith" style={inputStyle}
            onFocus={(e) => (e.target.style.borderColor = color)}
            onBlur={(e) => (e.target.style.borderColor = dark ? "#374151" : "#e5e7eb")} />
        </div>
        <div>
          <label style={labelStyle}>{t(lang, "contact_phone")} *</label>
          <input required type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)}
            placeholder="(555) 000-0000" style={inputStyle}
            onFocus={(e) => (e.target.style.borderColor = color)}
            onBlur={(e) => (e.target.style.borderColor = dark ? "#374151" : "#e5e7eb")} />
        </div>
      </div>
      <div>
        <label style={labelStyle}>{t(lang, "contact_email")}</label>
        <input type="email" value={form.email} onChange={(e) => set("email", e.target.value)}
          placeholder="john@email.com" style={inputStyle}
          onFocus={(e) => (e.target.style.borderColor = color)}
          onBlur={(e) => (e.target.style.borderColor = dark ? "#374151" : "#e5e7eb")} />
      </div>
      <div>
        <label style={labelStyle}>{t(lang, "contact_message")} *</label>
        <textarea required rows={4} value={form.message} onChange={(e) => set("message", e.target.value)}
          placeholder="Describe what you need help with..."
          style={{ ...inputStyle, resize: "vertical" }}
          onFocus={(e) => (e.target.style.borderColor = color)}
          onBlur={(e) => (e.target.style.borderColor = dark ? "#374151" : "#e5e7eb")} />
      </div>
      {error && <p style={{ color: "#ef4444", fontSize: "13px" }}>{error}</p>}
      <button type="submit" disabled={loading} style={{
        width: "100%", padding: "14px", backgroundColor: color,
        color: "white", border: "none", borderRadius: "10px",
        fontSize: "16px", fontWeight: 700, cursor: "pointer",
        opacity: loading ? 0.7 : 1, transition: "opacity 0.15s, transform 0.1s",
        letterSpacing: "0.01em",
      }}
        onMouseEnter={(e) => { if (!loading) e.currentTarget.style.opacity = "0.9"; }}
        onMouseLeave={(e) => { e.currentTarget.style.opacity = "1"; }}
      >
        {loading ? "Sending..." : t(lang, "contact_submit")}
      </button>
      <p style={{ textAlign: "center", fontSize: "12px", color: dark ? "#6b7280" : "#9ca3af", margin: 0 }}>
        🔒 Your information is private and secure.
      </p>
    </form>
  );
}
