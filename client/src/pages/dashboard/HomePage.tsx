import { useI18n } from "../../hooks/useI18n";
import { useJobs, useMessages, useCustomers } from "../../hooks/useBusinessData";

const STATUS_COLORS: Record<string, { bg: string; text: string; dot: string }> = {
  quoted:      { bg: "#fef9c3", text: "#854d0e", dot: "#eab308" },
  scheduled:   { bg: "#dbeafe", text: "#1e40af", dot: "#3b82f6" },
  in_progress: { bg: "#f3e8ff", text: "#6b21a8", dot: "#a855f7" },
  completed:   { bg: "#dcfce7", text: "#15803d", dot: "#22c55e" },
  cancelled:   { bg: "#f1f5f9", text: "#64748b", dot: "#94a3b8" },
};

export default function HomePage() {
  const { t } = useI18n();
  const { data: jobs = [], isLoading: jobsLoading } = useJobs();
  const { data: messages = [] } = useMessages();
  const { data: customers = [] } = useCustomers();

  const today = new Date().toDateString();
  const todayJobs = jobs.filter((j) => j.scheduled_at && new Date(j.scheduled_at).toDateString() === today);

  const thisMonth = new Date();
  const jobsThisMonth = jobs.filter((j) => {
    const d = new Date(j.created_at);
    return d.getMonth() === thisMonth.getMonth() && d.getFullYear() === thisMonth.getFullYear();
  });
  const outbound = messages.filter((m) => m.direction === "outbound");
  const recentJobs = [...jobs].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).slice(0, 6);

  const stats = [
    { label: t("home_stats_jobs_month"), value: jobsThisMonth.length, icon: "◈", color: "#2563eb", bg: "#eff6ff", trend: "+12%" },
    { label: t("home_stats_messages"), value: outbound.length, icon: "◉", color: "#7c3aed", bg: "#f5f3ff", trend: "+8%" },
    { label: t("nav_customers"), value: customers.length, icon: "◎", color: "#059669", bg: "#f0fdf4", trend: "+3" },
    { label: "Today's Jobs", value: todayJobs.length, icon: "▣", color: "#d97706", bg: "#fffbeb", trend: "scheduled" },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
      {/* Header */}
      <div>
        <h1 style={{ fontSize: "26px", fontWeight: 800, color: "#0f172a", letterSpacing: "-0.02em", marginBottom: "4px" }}>
          {t("home_title")}
        </h1>
        <p style={{ fontSize: "14px", color: "#64748b" }}>
          {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
        </p>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "16px" }}>
        {stats.map((s) => (
          <div key={s.label} style={{
            backgroundColor: "white", borderRadius: "14px", padding: "22px",
            border: "1px solid #e2e8f0", boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "16px" }}>
              <div style={{ width: "40px", height: "40px", borderRadius: "10px", backgroundColor: s.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "20px", color: s.color }}>
                {s.icon}
              </div>
              <span style={{ fontSize: "11px", fontWeight: 600, color: "#22c55e", backgroundColor: "#f0fdf4", padding: "3px 8px", borderRadius: "999px" }}>{s.trend}</span>
            </div>
            <div style={{ fontSize: "32px", fontWeight: 900, color: "#0f172a", letterSpacing: "-0.02em", lineHeight: 1, marginBottom: "4px" }}>{s.value}</div>
            <div style={{ fontSize: "13px", color: "#64748b", fontWeight: 500 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Two-column layout */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: "20px" }}>

        {/* Recent jobs */}
        <div style={{ backgroundColor: "white", borderRadius: "14px", border: "1px solid #e2e8f0", overflow: "hidden" }}>
          <div style={{ padding: "20px 24px 0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h2 style={{ fontSize: "16px", fontWeight: 700, color: "#0f172a" }}>Recent Jobs</h2>
            <a href="/dashboard/jobs" style={{ fontSize: "13px", color: "#2563eb", textDecoration: "none", fontWeight: 600 }}>View all →</a>
          </div>
          {jobsLoading ? (
            <div style={{ padding: "24px" }}>
              {[1, 2, 3].map((i) => <div key={i} style={{ height: "52px", backgroundColor: "#f1f5f9", borderRadius: "8px", marginBottom: "8px", animation: "pulse 1.5s infinite" }} />)}
            </div>
          ) : recentJobs.length === 0 ? (
            <div style={{ padding: "48px 24px", textAlign: "center", color: "#94a3b8" }}>
              <div style={{ fontSize: "32px", marginBottom: "8px" }}>◈</div>
              <p style={{ fontSize: "14px" }}>{t("home_no_jobs")}</p>
            </div>
          ) : (
            <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "12px" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid #f1f5f9" }}>
                  {["Service", "Customer", "Date", "Status"].map((h) => (
                    <th key={h} style={{ padding: "10px 24px", fontSize: "11px", fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", color: "#94a3b8", textAlign: "left" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recentJobs.map((job, i) => {
                  const sc = STATUS_COLORS[job.status] ?? STATUS_COLORS.quoted;
                  return (
                    <tr key={job.id} style={{ borderBottom: i < recentJobs.length - 1 ? "1px solid #f8fafc" : "none" }}>
                      <td style={{ padding: "14px 24px", fontSize: "14px", fontWeight: 600, color: "#0f172a" }}>{job.trade_type}</td>
                      <td style={{ padding: "14px 24px", fontSize: "13px", color: "#64748b" }}>—</td>
                      <td style={{ padding: "14px 24px", fontSize: "13px", color: "#64748b" }}>{new Date(job.created_at).toLocaleDateString()}</td>
                      <td style={{ padding: "14px 24px" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: "5px", backgroundColor: sc.bg, color: sc.text, fontSize: "12px", fontWeight: 600, padding: "3px 10px", borderRadius: "999px" }}>
                          <span style={{ width: "5px", height: "5px", borderRadius: "50%", backgroundColor: sc.dot }} />
                          {job.status.replace("_", " ")}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Today's schedule */}
        <div style={{ backgroundColor: "white", borderRadius: "14px", border: "1px solid #e2e8f0", padding: "20px 24px" }}>
          <h2 style={{ fontSize: "16px", fontWeight: 700, color: "#0f172a", marginBottom: "16px" }}>{t("home_jobs_today")}</h2>
          {todayJobs.length === 0 ? (
            <div style={{ textAlign: "center", padding: "32px 0", color: "#94a3b8" }}>
              <div style={{ fontSize: "28px", marginBottom: "8px" }}>📅</div>
              <p style={{ fontSize: "13px" }}>{t("home_no_jobs")}</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {todayJobs.map((job) => {
                const sc = STATUS_COLORS[job.status] ?? STATUS_COLORS.quoted;
                return (
                  <div key={job.id} style={{ padding: "12px 14px", borderRadius: "10px", backgroundColor: "#f8fafc", border: "1px solid #f1f5f9" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                      <span style={{ fontSize: "14px", fontWeight: 600, color: "#0f172a" }}>{job.trade_type}</span>
                      <span style={{ fontSize: "11px", fontWeight: 600, color: sc.text, backgroundColor: sc.bg, padding: "2px 8px", borderRadius: "999px" }}>{job.status}</span>
                    </div>
                    <p style={{ fontSize: "12px", color: "#94a3b8" }}>
                      {job.scheduled_at ? new Date(job.scheduled_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "Time TBD"}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {/* Recent messages summary */}
          <div style={{ marginTop: "24px", paddingTop: "20px", borderTop: "1px solid #f1f5f9" }}>
            <h3 style={{ fontSize: "14px", fontWeight: 700, color: "#0f172a", marginBottom: "12px" }}>{t("home_recent_messages")}</h3>
            {outbound.length === 0 ? (
              <p style={{ fontSize: "13px", color: "#94a3b8" }}>{t("home_no_messages")}</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {messages.slice(0, 3).map((msg) => (
                  <div key={msg.id} style={{ padding: "10px 12px", backgroundColor: "#f8fafc", borderRadius: "8px", borderLeft: "3px solid #2563eb" }}>
                    <p style={{ fontSize: "12px", color: "#374151", lineHeight: 1.5 }} className="line-clamp-2">{msg.body_original}</p>
                    <p style={{ fontSize: "11px", color: "#94a3b8", marginTop: "4px" }}>{msg.direction} · {msg.type}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
