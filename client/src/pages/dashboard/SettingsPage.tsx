import { useState, useEffect } from "react";
import { useI18n } from "../../hooks/useI18n";
import { useBusiness, useUpdateBusiness } from "../../hooks/useBusinessData";
import type { Business } from "../../types";

const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
const DAY_LABELS: Record<string, string> = {
  mon: "Monday", tue: "Tuesday", wed: "Wednesday",
  thu: "Thursday", fri: "Friday", sat: "Saturday", sun: "Sunday",
};

const PLAN_NAMES: Record<string, string> = {
  starter: "Starter", growth: "Growth", pro: "Pro",
  solo_ai: "Solo + AI Chat", crew_ai: "Small Crew + AI Chat", growth_ai: "Growth + AI Chat",
};

const PLAN_COLORS: Record<string, { bg: string; text: string }> = {
  starter: { bg: "#f1f5f9", text: "#475569" },
  growth:  { bg: "#dbeafe", text: "#1e40af" },
  pro:     { bg: "#f3e8ff", text: "#6b21a8" },
};

export default function SettingsPage() {
  const { t, lang, setLang } = useI18n();
  const { data: business, isLoading } = useBusiness();
  const update = useUpdateBusiness();

  const [info, setInfo] = useState({ name: "", language_pref: "es", owner_phone: "", owner_email: "" });
  const [hours, setHours] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (business) {
      setInfo({ name: business.name, language_pref: business.language_pref, owner_phone: (business as any).owner_phone ?? "", owner_email: (business as any).owner_email ?? "" });
      setHours(business.working_hours ?? {
        mon: "8am-5pm", tue: "8am-5pm", wed: "8am-5pm",
        thu: "8am-5pm", fri: "8am-5pm", sat: "closed", sun: "closed",
      });
    }
  }, [business]);

  async function handleSave() {
    await update.mutateAsync({ name: info.name, language_pref: info.language_pref, working_hours: hours, owner_phone: info.owner_phone || undefined, owner_email: info.owner_email || undefined } as Partial<Business>);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  if (isLoading) return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px", maxWidth: "640px" }}>
      {[1, 2, 3].map((i) => <div key={i} style={{ height: "120px", backgroundColor: "white", borderRadius: "14px", border: "1px solid #e2e8f0" }} />)}
    </div>
  );

  const plan = business?.plan ?? "starter";
  const planStyle = PLAN_COLORS[plan] ?? PLAN_COLORS.starter;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px", maxWidth: "640px" }}>
      <div>
        <h1 style={{ fontSize: "26px", fontWeight: 800, color: "#0f172a", letterSpacing: "-0.02em", marginBottom: "2px" }}>{t("settings_title")}</h1>
        <p style={{ fontSize: "14px", color: "#64748b" }}>Manage your business account</p>
      </div>

      {/* Interface language */}
      <Section title={t("settings_language")} icon="◎">
        <div style={{ display: "flex", gap: "10px" }}>
          {(["en", "es"] as const).map((l) => (
            <button key={l} onClick={() => setLang(l)} style={{
              padding: "10px 20px", borderRadius: "10px", fontSize: "14px", fontWeight: 600,
              cursor: "pointer", border: "1.5px solid", transition: "all 0.15s",
              backgroundColor: lang === l ? "#2563eb" : "white",
              color: lang === l ? "white" : "#64748b",
              borderColor: lang === l ? "#2563eb" : "#e2e8f0",
            }}>
              {l === "en" ? "🇺🇸 English" : "🇲🇽 Español"}
            </button>
          ))}
        </div>
      </Section>

      {/* Business info */}
      <Section title={t("settings_business_info")} icon="▣">
        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <Field label="Business Name">
            <input value={info.name} onChange={(e) => setInfo((i) => ({ ...i, name: e.target.value }))}
              style={inp}
              onFocus={(e) => (e.target.style.borderColor = "#2563eb")}
              onBlur={(e) => (e.target.style.borderColor = "#e2e8f0")} />
          </Field>
          <Field label="Your Mobile Number (lead alerts)">
            <input type="tel" value={info.owner_phone} onChange={(e) => setInfo((i) => ({ ...i, owner_phone: e.target.value }))}
              placeholder="+1 (555) 000-0000" style={inp}
              onFocus={(e) => (e.target.style.borderColor = "#2563eb")}
              onBlur={(e) => (e.target.style.borderColor = "#e2e8f0")} />
          </Field>
          <Field label="Your Email (lead alerts)">
            <input type="email" value={info.owner_email} onChange={(e) => setInfo((i) => ({ ...i, owner_email: e.target.value }))}
              placeholder="you@yourbusiness.com" style={inp}
              onFocus={(e) => (e.target.style.borderColor = "#2563eb")}
              onBlur={(e) => (e.target.style.borderColor = "#e2e8f0")} />
            <p style={{ fontSize: "12px", color: "#94a3b8", marginTop: "5px" }}>We'll text and email you when a new lead submits your contact form.</p>
          </Field>
          <Field label="Customer SMS Language Default">
            <select value={info.language_pref} onChange={(e) => setInfo((i) => ({ ...i, language_pref: e.target.value }))} style={inp}>
              <option value="en">English</option>
              <option value="es">Español</option>
              <option value="bilingual">Bilingual</option>
            </select>
          </Field>
        </div>
      </Section>

      {/* Working hours */}
      <Section title={t("settings_working_hours")} icon="◈">
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {DAYS.map((day) => {
            const val = hours[day] ?? "closed";
            const isOpen = val !== "closed";
            return (
              <div key={day} style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <span style={{ fontSize: "13px", color: "#374151", fontWeight: 500, width: "96px", flexShrink: 0 }}>{DAY_LABELS[day]}</span>
                <button onClick={() => setHours((h) => ({ ...h, [day]: isOpen ? "closed" : "8am-5pm" }))} style={{
                  fontSize: "11px", fontWeight: 700, padding: "4px 12px", borderRadius: "999px",
                  border: "none", cursor: "pointer", flexShrink: 0,
                  backgroundColor: isOpen ? "#dcfce7" : "#f1f5f9",
                  color: isOpen ? "#15803d" : "#64748b",
                }}>
                  {isOpen ? t("settings_hours_open") : t("settings_hours_closed")}
                </button>
                {isOpen && (
                  <input value={val} onChange={(e) => setHours((h) => ({ ...h, [day]: e.target.value }))}
                    placeholder="8am-5pm" style={{ ...inp, flex: 1, padding: "7px 12px", fontSize: "13px" }}
                    onFocus={(e) => (e.target.style.borderColor = "#2563eb")}
                    onBlur={(e) => (e.target.style.borderColor = "#e2e8f0")} />
                )}
              </div>
            );
          })}
        </div>
      </Section>

      {/* Billing */}
      <Section title={t("settings_billing")} icon="◉">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <p style={{ fontSize: "12px", fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", color: "#94a3b8", marginBottom: "6px" }}>{t("settings_plan")}</p>
            <span style={{ fontSize: "14px", fontWeight: 700, padding: "5px 14px", borderRadius: "999px", backgroundColor: planStyle.bg, color: planStyle.text }}>
              {PLAN_NAMES[plan] ?? plan}
            </span>
          </div>
          <a href="https://billing.stripe.com/p/login/test_00g000" target="_blank" rel="noreferrer" style={{
            fontSize: "13px", color: "#2563eb", fontWeight: 700, textDecoration: "none",
            padding: "9px 18px", borderRadius: "10px", border: "1.5px solid #dbeafe", backgroundColor: "#eff6ff",
          }}>
            {t("settings_portal")} →
          </a>
        </div>
      </Section>

      {/* Save button */}
      <button onClick={handleSave} disabled={update.isPending} style={{
        backgroundColor: saved ? "#16a34a" : "#2563eb", color: "white", border: "none",
        padding: "14px", borderRadius: "12px", fontSize: "15px", fontWeight: 700,
        cursor: "pointer", transition: "background-color 0.3s",
        opacity: update.isPending ? 0.7 : 1,
      }}
        onMouseEnter={(e) => { if (!saved) e.currentTarget.style.backgroundColor = "#1d4ed8"; }}
        onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = saved ? "#16a34a" : "#2563eb"; }}
      >
        {saved ? `✓ ${t("settings_saved")}` : t("settings_save")}
      </button>
    </div>
  );
}

function Section({ title, icon, children }: { title: string; icon: string; children: React.ReactNode }) {
  return (
    <div style={{ backgroundColor: "white", borderRadius: "14px", border: "1px solid #e2e8f0", overflow: "hidden" }}>
      <div style={{ padding: "16px 22px", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", gap: "10px" }}>
        <span style={{ fontSize: "16px", color: "#94a3b8" }}>{icon}</span>
        <h2 style={{ fontSize: "14px", fontWeight: 700, color: "#0f172a" }}>{title}</h2>
      </div>
      <div style={{ padding: "20px 22px" }}>{children}</div>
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
