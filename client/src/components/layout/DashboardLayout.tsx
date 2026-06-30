import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/auth";
import { useI18n } from "../../hooks/useI18n";
import type { TranslationKey } from "../../i18n";

interface NavItem { key: TranslationKey; to: string; icon: string; adminOnly?: boolean; }

const NAV: NavItem[] = [
  { key: "nav_home",      to: "/dashboard",              icon: "▣" },
  { key: "nav_jobs",      to: "/dashboard/jobs",         icon: "◈" },
  { key: "nav_customers", to: "/dashboard/customers",    icon: "◉" },
  { key: "nav_clients",   to: "/dashboard/clients",      icon: "◎", adminOnly: true },
  { key: "nav_team",      to: "/dashboard/team",         icon: "⬡" },
  { key: "nav_settings",  to: "/dashboard/settings",     icon: "◌" },
];

export default function DashboardLayout() {
  const signOut = useAuthStore((s) => s.signOut);
  const session = useAuthStore((s) => s.session);
  const isSuperAdmin = useAuthStore((s) => s.isSuperAdmin);
  const { t, lang, setLang } = useI18n();
  const navigate = useNavigate();

  async function handleSignOut() {
    await signOut();
    navigate("/signin");
  }

  const email = session?.user?.email ?? "";
  const initials = email.slice(0, 2).toUpperCase();

  return (
    <div style={{ display: "flex", minHeight: "100vh", backgroundColor: "#f1f5f9", fontFamily: "'Inter', system-ui, sans-serif" }}>

      {/* Sidebar */}
      <aside style={{
        width: "232px", flexShrink: 0,
        backgroundColor: "#0f172a",
        display: "flex", flexDirection: "column",
      }}>
        {/* Logo */}
        <div style={{ padding: "24px 20px 20px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{ width: "32px", height: "32px", backgroundColor: "#2563eb", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: "16px", color: "white", flexShrink: 0 }}>S</div>
            <span style={{ fontWeight: 800, fontSize: "17px", color: "white", letterSpacing: "-0.02em" }}>ServiSend</span>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: "12px 10px", display: "flex", flexDirection: "column", gap: "2px" }}>
          <p style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#475569", padding: "10px 10px 6px", marginTop: "4px" }}>Main</p>
          {NAV.filter((n) => !n.adminOnly || isSuperAdmin).map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.to === "/dashboard"}
              style={({ isActive }) => ({
                display: "flex", alignItems: "center", gap: "10px",
                padding: "9px 12px", borderRadius: "8px",
                fontSize: "14px", fontWeight: isActive ? 600 : 400,
                color: isActive ? "white" : "#94a3b8",
                backgroundColor: isActive ? "#1e3a5f" : "transparent",
                textDecoration: "none", transition: "all 0.15s",
                border: isActive ? "1px solid rgba(59,130,246,0.3)" : "1px solid transparent",
              })}
              onMouseEnter={(e) => {
                const el = e.currentTarget as HTMLElement;
                if (!el.getAttribute("aria-current")) {
                  el.style.backgroundColor = "rgba(255,255,255,0.06)";
                  el.style.color = "#e2e8f0";
                }
              }}
              onMouseLeave={(e) => {
                const el = e.currentTarget as HTMLElement;
                if (!el.getAttribute("aria-current")) {
                  el.style.backgroundColor = "transparent";
                  el.style.color = "#94a3b8";
                }
              }}
            >
              <span style={{ fontSize: "16px", opacity: 0.8 }}>{n.icon}</span>
              <span>{t(n.key)}</span>
            </NavLink>
          ))}
        </nav>

        {/* Bottom: lang + user */}
        <div style={{ padding: "12px 10px", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
          {/* Language switcher */}
          <div style={{ display: "flex", gap: "4px", marginBottom: "12px", padding: "0 2px" }}>
            {(["en", "es"] as const).map((l) => (
              <button key={l} onClick={() => setLang(l)} style={{
                flex: 1, padding: "5px 0", borderRadius: "6px", border: "none",
                cursor: "pointer", fontSize: "12px", fontWeight: 600,
                backgroundColor: lang === l ? "#1e40af" : "rgba(255,255,255,0.06)",
                color: lang === l ? "white" : "#64748b",
                transition: "all 0.15s",
              }}>
                {l.toUpperCase()}
              </button>
            ))}
          </div>

          {/* User row */}
          <div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 12px", borderRadius: "10px", backgroundColor: "rgba(255,255,255,0.04)" }}>
            <div style={{ width: "32px", height: "32px", borderRadius: "8px", backgroundColor: "#1e40af", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", fontWeight: 700, color: "white", flexShrink: 0 }}>
              {initials}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontSize: "12px", color: "#e2e8f0", fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{email}</p>
            </div>
            <button onClick={handleSignOut} title="Sign out" style={{
              background: "none", border: "none", cursor: "pointer",
              color: "#475569", fontSize: "16px", padding: "2px", flexShrink: 0,
              transition: "color 0.15s",
            }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "#ef4444")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "#475569")}
            >
              ⎋
            </button>
          </div>
        </div>
      </aside>

      {/* Content */}
      <main style={{ flex: 1, display: "flex", flexDirection: "column", minHeight: "100vh", overflow: "auto" }}>
        {/* Top bar */}
        <div style={{ backgroundColor: "white", borderBottom: "1px solid #e2e8f0", padding: "0 32px", height: "60px", display: "flex", alignItems: "center", justifyContent: "flex-end", gap: "16px", flexShrink: 0 }}>
          <div style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: "#22c55e" }} />
          <span style={{ fontSize: "13px", color: "#64748b" }}>All systems operational</span>
        </div>

        <div style={{ flex: 1, padding: "32px" }}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
