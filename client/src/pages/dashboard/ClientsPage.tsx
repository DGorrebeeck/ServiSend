import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useClients, useCreateClient } from "../../hooks/useBusinessData";
import type { Business } from "../../types";

const TRADES = [
  { value: "plumber", label: "Plumber" },
  { value: "cleaner", label: "Cleaning" },
  { value: "contractor", label: "Contractor" },
  { value: "electrician", label: "Electrician" },
  { value: "hvac", label: "HVAC" },
  { value: "landscaper", label: "Landscaping" },
  { value: "painter", label: "Painter" },
  { value: "other", label: "Other" },
];

function siteStatus(b: Business): { label: string; color: string } {
  if (b.is_one_time_client) return { label: "Live", color: "#16a34a" };
  return { label: "Draft", color: "#d97706" };
}

export default function ClientsPage() {
  const navigate = useNavigate();
  const { data: clients = [], isLoading } = useClients();
  const createClient = useCreateClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", trade_type: "plumber", slug: "" });
  const [err, setErr] = useState<string | null>(null);

  function setField(field: string, value: string) {
    setForm((f) => {
      const next = { ...f, [field]: value };
      if (field === "name") {
        next.slug = value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      }
      return next;
    });
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    try {
      const res = await createClient.mutateAsync(form);
      setShowForm(false);
      setForm({ name: "", trade_type: "plumber", slug: "" });
      navigate(`/dashboard/clients/${(res.data as Business).id}`);
    } catch (e: any) {
      setErr(e.response?.data?.detail ?? "Error creating client");
    }
  }

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "24px" }}>
        <h1 style={{ fontSize: "24px", fontWeight: 700, color: "#111827" }}>Clients</h1>
        <button
          onClick={() => setShowForm(true)}
          style={{
            backgroundColor: "#2563eb", color: "white", border: "none",
            borderRadius: "8px", padding: "8px 16px", fontSize: "14px",
            fontWeight: 600, cursor: "pointer",
          }}
        >
          + Add Client
        </button>
      </div>

      {/* Add client modal */}
      {showForm && (
        <div style={{
          position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.4)",
          display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50,
        }}>
          <div style={{ backgroundColor: "white", borderRadius: "16px", padding: "32px", width: "100%", maxWidth: "440px" }}>
            <h2 style={{ fontSize: "18px", fontWeight: 700, marginBottom: "20px" }}>New Client</h2>
            <form onSubmit={handleCreate} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <Field label="Business Name">
                <input required value={form.name} onChange={(e) => setField("name", e.target.value)}
                  placeholder="Garcia Plumbing" style={inputStyle} />
              </Field>
              <Field label="Trade">
                <select value={form.trade_type} onChange={(e) => setField("trade_type", e.target.value)} style={inputStyle}>
                  {TRADES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </Field>
              <Field label="URL Slug">
                <div style={{ display: "flex", border: "1px solid #d1d5db", borderRadius: "8px", overflow: "hidden" }}>
                  <span style={{ padding: "8px 10px", backgroundColor: "#f9fafb", color: "#9ca3af", fontSize: "13px", borderRight: "1px solid #d1d5db" }}>/site/</span>
                  <input required value={form.slug}
                    onChange={(e) => setField("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                    placeholder="garcia-plumbing"
                    style={{ ...inputStyle, border: "none", borderRadius: 0, flex: 1 }} />
                </div>
              </Field>
              {err && <p style={{ color: "#ef4444", fontSize: "13px" }}>{err}</p>}
              <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end", marginTop: "8px" }}>
                <button type="button" onClick={() => setShowForm(false)} style={cancelBtn}>Cancel</button>
                <button type="submit" disabled={createClient.isPending} style={submitBtn}>
                  {createClient.isPending ? "Creating..." : "Create Client"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Clients grid */}
      {isLoading ? (
        <div style={{ color: "#9ca3af", textAlign: "center", padding: "48px" }}>Loading...</div>
      ) : clients.length === 0 ? (
        <div style={{ textAlign: "center", padding: "64px 0", color: "#9ca3af" }}>
          <div style={{ fontSize: "48px", marginBottom: "12px" }}>🏢</div>
          <p style={{ fontSize: "16px" }}>No clients yet. Add your first one.</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "16px" }}>
          {clients.map((c) => {
            const st = siteStatus(c);
            return (
              <div
                key={c.id}
                onClick={() => navigate(`/dashboard/clients/${c.id}`)}
                style={{
                  backgroundColor: "white", borderRadius: "12px", padding: "20px",
                  border: "1px solid #e5e7eb", cursor: "pointer",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
                  transition: "box-shadow 0.15s",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.1)")}
                onMouseLeave={(e) => (e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.06)")}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
                  <div>
                    <p style={{ fontWeight: 700, fontSize: "16px", color: "#111827", marginBottom: "4px" }}>{c.name}</p>
                    <p style={{ fontSize: "13px", color: "#6b7280" }}>{c.trade_type} · /site/{c.slug}</p>
                  </div>
                  <span style={{
                    fontSize: "12px", fontWeight: 600, padding: "3px 10px",
                    borderRadius: "999px", backgroundColor: st.color + "20", color: st.color,
                  }}>
                    {st.label}
                  </span>
                </div>
                <p style={{ fontSize: "12px", color: "#9ca3af" }}>
                  Added {new Date(c.created_at).toLocaleDateString()}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label style={{ display: "block", fontSize: "13px", fontWeight: 500, color: "#374151", marginBottom: "6px" }}>{label}</label>
      {children}
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: "100%", padding: "8px 12px", border: "1px solid #d1d5db",
  borderRadius: "8px", fontSize: "14px", outline: "none", boxSizing: "border-box",
};
const cancelBtn: React.CSSProperties = {
  padding: "8px 16px", border: "1px solid #d1d5db", borderRadius: "8px",
  background: "white", cursor: "pointer", fontSize: "14px",
};
const submitBtn: React.CSSProperties = {
  padding: "8px 16px", backgroundColor: "#2563eb", color: "white",
  border: "none", borderRadius: "8px", cursor: "pointer", fontSize: "14px", fontWeight: 600,
};
