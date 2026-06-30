import { useState } from "react";
import { useI18n } from "../../hooks/useI18n";
import { useCustomers, useCreateCustomer, useJobs } from "../../hooks/useBusinessData";
import type { Customer } from "../../types";

const STATUS_STYLE: Record<string, { bg: string; text: string; dot: string }> = {
  quoted:      { bg: "#fef9c3", text: "#854d0e", dot: "#eab308" },
  scheduled:   { bg: "#dbeafe", text: "#1e40af", dot: "#3b82f6" },
  in_progress: { bg: "#f3e8ff", text: "#6b21a8", dot: "#a855f7" },
  completed:   { bg: "#dcfce7", text: "#15803d", dot: "#22c55e" },
  cancelled:   { bg: "#f1f5f9", text: "#64748b", dot: "#94a3b8" },
};

export default function CustomersPage() {
  const { t } = useI18n();
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Customer | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [newCustomer, setNewCustomer] = useState({ name: "", phone: "", email: "", language_pref: "es" });

  const { data: customers = [], isLoading } = useCustomers(search || undefined);
  const { data: jobs = [] } = useJobs();
  const createCustomer = useCreateCustomer();

  const customerJobs = selected ? jobs.filter((j) => j.customer_id === selected.id) : [];

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    await createCustomer.mutateAsync(newCustomer);
    setShowNew(false);
    setNewCustomer({ name: "", phone: "", email: "", language_pref: "es" });
  }

  function getInitials(name: string) {
    return name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase();
  }

  const AVATAR_COLORS = ["#2563eb", "#7c3aed", "#059669", "#d97706", "#dc2626", "#0891b2"];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 style={{ fontSize: "26px", fontWeight: 800, color: "#0f172a", letterSpacing: "-0.02em", marginBottom: "2px" }}>{t("customers_title")}</h1>
          <p style={{ fontSize: "14px", color: "#64748b" }}>{customers.length} customer{customers.length !== 1 ? "s" : ""}</p>
        </div>
        <button onClick={() => setShowNew(true)} style={{
          backgroundColor: "#2563eb", color: "white", border: "none",
          padding: "10px 20px", borderRadius: "10px", fontSize: "14px",
          fontWeight: 700, cursor: "pointer",
        }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#1d4ed8")}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#2563eb")}
        >
          + {t("customers_new")}
        </button>
      </div>

      {/* Search */}
      <div style={{ position: "relative" }}>
        <span style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", fontSize: "16px", color: "#94a3b8" }}>◎</span>
        <input type="search" placeholder={t("customers_search")} value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ width: "100%", padding: "12px 14px 12px 42px", border: "1.5px solid #e2e8f0", borderRadius: "12px", fontSize: "14px", outline: "none", backgroundColor: "white", color: "#0f172a", boxSizing: "border-box" }}
          onFocus={(e) => (e.target.style.borderColor = "#2563eb")}
          onBlur={(e) => (e.target.style.borderColor = "#e2e8f0")}
        />
      </div>

      {/* List */}
      <div style={{ backgroundColor: "white", borderRadius: "14px", border: "1px solid #e2e8f0", overflow: "hidden" }}>
        {isLoading ? (
          <div style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "10px" }}>
            {[1, 2, 3, 4].map((i) => <div key={i} style={{ height: "64px", backgroundColor: "#f1f5f9", borderRadius: "8px" }} />)}
          </div>
        ) : customers.length === 0 ? (
          <div style={{ padding: "64px 24px", textAlign: "center", color: "#94a3b8" }}>
            <div style={{ fontSize: "36px", marginBottom: "10px" }}>◉</div>
            <p style={{ fontSize: "15px", fontWeight: 600, color: "#64748b", marginBottom: "4px" }}>{t("customers_no_results")}</p>
            <p style={{ fontSize: "13px" }}>Add your first customer to get started</p>
          </div>
        ) : (
          customers.map((c, i) => {
            const color = AVATAR_COLORS[i % AVATAR_COLORS.length];
            const cJobs = jobs.filter((j) => j.customer_id === c.id);
            return (
              <div key={c.id} onClick={() => setSelected(c)} style={{
                display: "flex", alignItems: "center", gap: "14px",
                padding: "16px 20px", borderBottom: i < customers.length - 1 ? "1px solid #f8fafc" : "none",
                cursor: "pointer", transition: "background 0.1s",
              }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#fafbff")}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
              >
                <div style={{ width: "42px", height: "42px", borderRadius: "12px", backgroundColor: color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", fontWeight: 700, color: "white", flexShrink: 0 }}>
                  {getInitials(c.name)}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: "14px", fontWeight: 600, color: "#0f172a", marginBottom: "2px" }}>{c.name}</p>
                  <p style={{ fontSize: "13px", color: "#64748b" }}>{c.phone}{c.email ? ` · ${c.email}` : ""}</p>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "12px", flexShrink: 0 }}>
                  <span style={{ fontSize: "12px", color: "#94a3b8", backgroundColor: "#f1f5f9", padding: "3px 10px", borderRadius: "999px", fontWeight: 600 }}>
                    {cJobs.length} job{cJobs.length !== 1 ? "s" : ""}
                  </span>
                  <span style={{ fontSize: "11px", fontWeight: 700, backgroundColor: "#f1f5f9", color: "#475569", padding: "3px 8px", borderRadius: "6px" }}>
                    {c.language_pref.toUpperCase()}
                  </span>
                  <span style={{ fontSize: "18px", color: "#cbd5e1" }}>›</span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Customer detail modal */}
      {selected && (
        <Modal onClose={() => setSelected(null)}>
          {(() => {
            const color = AVATAR_COLORS[customers.indexOf(selected) % AVATAR_COLORS.length];
            return (
              <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "24px" }}>
                <div style={{ width: "52px", height: "52px", borderRadius: "14px", backgroundColor: color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px", fontWeight: 700, color: "white" }}>
                  {getInitials(selected.name)}
                </div>
                <div>
                  <h2 style={{ fontSize: "20px", fontWeight: 800, color: "#0f172a" }}>{selected.name}</h2>
                  <p style={{ fontSize: "13px", color: "#94a3b8" }}>Customer since {new Date(selected.created_at).toLocaleDateString()}</p>
                </div>
              </div>
            );
          })()}

          <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "20px" }}>
            {[
              { label: t("customers_phone"), value: selected.phone },
              { label: t("customers_email"), value: selected.email || "—" },
              { label: t("customers_language"), value: selected.language_pref.toUpperCase() },
            ].map(({ label, value }) => value && (
              <div key={label} style={{ display: "flex", justifyContent: "space-between", padding: "10px 14px", backgroundColor: "#f8fafc", borderRadius: "10px" }}>
                <span style={{ fontSize: "13px", color: "#64748b" }}>{label}</span>
                <span style={{ fontSize: "13px", fontWeight: 600, color: "#0f172a" }}>{value}</span>
              </div>
            ))}
          </div>

          {customerJobs.length > 0 && (
            <div>
              <p style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", color: "#94a3b8", marginBottom: "10px" }}>{t("customers_job_history")}</p>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {customerJobs.map((j) => {
                  const sc = STATUS_STYLE[j.status] ?? STATUS_STYLE.quoted;
                  return (
                    <div key={j.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 14px", backgroundColor: "#f8fafc", borderRadius: "10px" }}>
                      <span style={{ fontSize: "14px", fontWeight: 600, color: "#374151" }}>{j.trade_type}</span>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "5px", backgroundColor: sc.bg, color: sc.text, fontSize: "11px", fontWeight: 600, padding: "3px 8px", borderRadius: "999px" }}>
                        <span style={{ width: "4px", height: "4px", borderRadius: "50%", backgroundColor: sc.dot }} />
                        {j.status.replace("_", " ")}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </Modal>
      )}

      {/* New customer modal */}
      {showNew && (
        <Modal onClose={() => setShowNew(false)}>
          <h2 style={{ fontSize: "20px", fontWeight: 800, color: "#0f172a", marginBottom: "20px" }}>{t("customers_new")}</h2>
          <form onSubmit={handleCreate} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <Field label="Full Name">
              <input required placeholder="Maria Garcia" value={newCustomer.name}
                onChange={(e) => setNewCustomer((c) => ({ ...c, name: e.target.value }))} style={inp}
                onFocus={(e) => (e.target.style.borderColor = "#2563eb")}
                onBlur={(e) => (e.target.style.borderColor = "#e2e8f0")} />
            </Field>
            <Field label={t("customers_phone")}>
              <input type="tel" placeholder="+1 (555) 000-0000" value={newCustomer.phone}
                onChange={(e) => setNewCustomer((c) => ({ ...c, phone: e.target.value }))} style={inp}
                onFocus={(e) => (e.target.style.borderColor = "#2563eb")}
                onBlur={(e) => (e.target.style.borderColor = "#e2e8f0")} />
            </Field>
            <Field label={t("customers_email")}>
              <input type="email" placeholder="customer@email.com" value={newCustomer.email}
                onChange={(e) => setNewCustomer((c) => ({ ...c, email: e.target.value }))} style={inp}
                onFocus={(e) => (e.target.style.borderColor = "#2563eb")}
                onBlur={(e) => (e.target.style.borderColor = "#e2e8f0")} />
            </Field>
            <Field label={t("customers_language")}>
              <select value={newCustomer.language_pref}
                onChange={(e) => setNewCustomer((c) => ({ ...c, language_pref: e.target.value }))} style={inp}>
                <option value="en">English</option>
                <option value="es">Español</option>
              </select>
            </Field>
            <button type="submit" disabled={createCustomer.isPending} style={{
              backgroundColor: "#2563eb", color: "white", border: "none",
              padding: "13px", borderRadius: "10px", fontSize: "15px", fontWeight: 700,
              cursor: "pointer", opacity: createCustomer.isPending ? 0.7 : 1,
            }}>
              {createCustomer.isPending ? "Adding…" : `+ ${t("customers_new")}`}
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
}

function Modal({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "absolute", inset: 0, backgroundColor: "rgba(0,0,0,0.4)", backdropFilter: "blur(4px)" }} onClick={onClose} />
      <div style={{ position: "relative", backgroundColor: "white", borderRadius: "20px", padding: "28px", width: "100%", maxWidth: "480px", maxHeight: "90vh", overflowY: "auto", boxShadow: "0 25px 60px rgba(0,0,0,0.2)" }}>
        <button onClick={onClose} style={{ position: "absolute", top: "18px", right: "18px", background: "none", border: "none", fontSize: "18px", color: "#94a3b8", cursor: "pointer", lineHeight: 1 }}>✕</button>
        {children}
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label style={{ display: "block", fontSize: "12px", fontWeight: 700, letterSpacing: "0.04em", textTransform: "uppercase", color: "#64748b", marginBottom: "6px" }}>{label}</label>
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
