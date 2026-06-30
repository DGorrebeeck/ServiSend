import { useState } from "react";
import { useI18n } from "../../hooks/useI18n";
import { useJobs, useUpdateJob, useCreateJob, useCustomers } from "../../hooks/useBusinessData";
import type { Job } from "../../types";
import type { TranslationKey } from "../../i18n";

const STATUSES = ["all", "quoted", "scheduled", "in_progress", "completed", "cancelled"] as const;

const STATUS_STYLE: Record<string, { bg: string; text: string; dot: string }> = {
  quoted:      { bg: "#fef9c3", text: "#854d0e", dot: "#eab308" },
  scheduled:   { bg: "#dbeafe", text: "#1e40af", dot: "#3b82f6" },
  in_progress: { bg: "#f3e8ff", text: "#6b21a8", dot: "#a855f7" },
  completed:   { bg: "#dcfce7", text: "#15803d", dot: "#22c55e" },
  cancelled:   { bg: "#f1f5f9", text: "#64748b", dot: "#94a3b8" },
};

const STATUS_LABEL_KEYS: Record<string, TranslationKey> = {
  quoted:      "jobs_status_quoted",
  scheduled:   "jobs_status_scheduled",
  in_progress: "jobs_status_in_progress",
  completed:   "jobs_status_completed",
  cancelled:   "jobs_status_cancelled",
};

export default function JobsPage() {
  const { t } = useI18n();
  const [filter, setFilter] = useState<string>("all");
  const [selected, setSelected] = useState<Job | null>(null);
  const [showNew, setShowNew] = useState(false);

  const { data: jobs = [], isLoading } = useJobs(filter !== "all" ? filter : undefined);
  const { data: customers = [] } = useCustomers();
  const updateJob = useUpdateJob();
  const createJob = useCreateJob();

  const [newJob, setNewJob] = useState({ customer_id: "", trade_type: "", notes: "" });

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    await createJob.mutateAsync(newJob);
    setShowNew(false);
    setNewJob({ customer_id: "", trade_type: "", notes: "" });
  }

  async function handleStatusChange(job: Job, status: string) {
    await updateJob.mutateAsync({ id: job.id, data: { status: status as Job["status"] } });
    setSelected((prev) => prev?.id === job.id ? { ...prev, status: status as Job["status"] } : prev);
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 style={{ fontSize: "26px", fontWeight: 800, color: "#0f172a", letterSpacing: "-0.02em", marginBottom: "2px" }}>{t("jobs_title")}</h1>
          <p style={{ fontSize: "14px", color: "#64748b" }}>{jobs.length} job{jobs.length !== 1 ? "s" : ""} total</p>
        </div>
        <button onClick={() => setShowNew(true)} style={{
          backgroundColor: "#2563eb", color: "white", border: "none",
          padding: "10px 20px", borderRadius: "10px", fontSize: "14px",
          fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: "6px",
        }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#1d4ed8")}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#2563eb")}
        >
          + {t("jobs_new")}
        </button>
      </div>

      {/* Filter pills */}
      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
        {STATUSES.map((s) => {
          const isActive = filter === s;
          const sc = s !== "all" ? STATUS_STYLE[s] : null;
          return (
            <button key={s} onClick={() => setFilter(s)} style={{
              padding: "6px 14px", borderRadius: "999px", border: "1.5px solid",
              fontSize: "12px", fontWeight: 600, cursor: "pointer", transition: "all 0.15s",
              backgroundColor: isActive ? (sc?.bg ?? "#2563eb") : "white",
              color: isActive ? (sc?.text ?? "white") : "#64748b",
              borderColor: isActive ? (sc?.dot ?? "#2563eb") : "#e2e8f0",
            }}>
              {s === "all" ? t("jobs_filter_all") : t((`jobs_filter_${s}`) as TranslationKey)}
            </button>
          );
        })}
      </div>

      {/* Table */}
      <div style={{ backgroundColor: "white", borderRadius: "14px", border: "1px solid #e2e8f0", overflow: "hidden" }}>
        {isLoading ? (
          <div style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "10px" }}>
            {[1, 2, 3, 4].map((i) => <div key={i} style={{ height: "56px", backgroundColor: "#f1f5f9", borderRadius: "8px" }} />)}
          </div>
        ) : jobs.length === 0 ? (
          <div style={{ padding: "64px 24px", textAlign: "center", color: "#94a3b8" }}>
            <div style={{ fontSize: "36px", marginBottom: "10px" }}>◈</div>
            <p style={{ fontSize: "15px", fontWeight: 600, color: "#64748b", marginBottom: "4px" }}>{t("jobs_no_results")}</p>
            <p style={{ fontSize: "13px" }}>Create your first job to get started</p>
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid #f1f5f9" }}>
                {["Service", "Customer", "Notes", "Created", "Status", ""].map((h) => (
                  <th key={h} style={{ padding: "12px 20px", fontSize: "11px", fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", color: "#94a3b8", textAlign: "left" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {jobs.map((job, i) => {
                const sc = STATUS_STYLE[job.status] ?? STATUS_STYLE.quoted;
                const cust = customers.find((c) => c.id === job.customer_id);
                return (
                  <tr key={job.id} onClick={() => setSelected(job)} style={{
                    borderBottom: i < jobs.length - 1 ? "1px solid #f8fafc" : "none",
                    cursor: "pointer", transition: "background 0.1s",
                  }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#fafbff")}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                  >
                    <td style={{ padding: "16px 20px", fontSize: "14px", fontWeight: 600, color: "#0f172a" }}>{job.trade_type}</td>
                    <td style={{ padding: "16px 20px", fontSize: "13px", color: "#64748b" }}>
                      {cust ? <><span style={{ fontWeight: 600, color: "#374151" }}>{cust.name}</span><br /><span style={{ fontSize: "12px" }}>{cust.phone}</span></> : "—"}
                    </td>
                    <td style={{ padding: "16px 20px", fontSize: "12px", color: "#94a3b8", maxWidth: "180px" }}>
                      <span style={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{job.notes || "—"}</span>
                    </td>
                    <td style={{ padding: "16px 20px", fontSize: "13px", color: "#64748b" }}>{new Date(job.created_at).toLocaleDateString()}</td>
                    <td style={{ padding: "16px 20px" }}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "5px", backgroundColor: sc.bg, color: sc.text, fontSize: "12px", fontWeight: 600, padding: "4px 10px", borderRadius: "999px" }}>
                        <span style={{ width: "5px", height: "5px", borderRadius: "50%", backgroundColor: sc.dot, flexShrink: 0 }} />
                        {job.status.replace("_", " ")}
                      </span>
                    </td>
                    <td style={{ padding: "16px 20px" }}>
                      <span style={{ fontSize: "18px", color: "#cbd5e1" }}>›</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Detail modal */}
      {selected && (
        <Modal onClose={() => setSelected(null)}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "20px" }}>
            <div>
              <h2 style={{ fontSize: "20px", fontWeight: 800, color: "#0f172a" }}>{selected.trade_type}</h2>
              <p style={{ fontSize: "13px", color: "#94a3b8", marginTop: "2px" }}>Job #{selected.id.slice(0, 8)}</p>
            </div>
            {(() => { const sc = STATUS_STYLE[selected.status] ?? STATUS_STYLE.quoted; return (
              <span style={{ backgroundColor: sc.bg, color: sc.text, fontSize: "12px", fontWeight: 700, padding: "4px 12px", borderRadius: "999px" }}>{selected.status.replace("_", " ")}</span>
            ); })()}
          </div>

          {selected.notes && (
            <div style={{ backgroundColor: "#f8fafc", borderRadius: "10px", padding: "14px", marginBottom: "16px" }}>
              <p style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", color: "#94a3b8", marginBottom: "6px" }}>{t("jobs_notes")}</p>
              <p style={{ fontSize: "14px", color: "#374151", lineHeight: 1.6 }}>{selected.notes}</p>
            </div>
          )}

          {selected.scheduled_at && (
            <p style={{ fontSize: "13px", color: "#64748b", marginBottom: "16px" }}>
              📅 {t("jobs_scheduled")} {new Date(selected.scheduled_at).toLocaleString()}
            </p>
          )}

          <div>
            <p style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", color: "#94a3b8", marginBottom: "10px" }}>{t("jobs_update_status")}</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {STATUSES.filter((s) => s !== "all").map((s) => {
                const sc = STATUS_STYLE[s];
                const isActive = selected.status === s;
                return (
                  <button key={s} onClick={() => handleStatusChange(selected, s)} style={{
                    padding: "7px 14px", borderRadius: "999px", border: "1.5px solid",
                    fontSize: "12px", fontWeight: 600, cursor: "pointer", transition: "all 0.15s",
                    backgroundColor: isActive ? sc.bg : "white",
                    color: isActive ? sc.text : "#64748b",
                    borderColor: isActive ? sc.dot : "#e2e8f0",
                  }}>
                    {t(STATUS_LABEL_KEYS[s] ?? "jobs_status_quoted")}
                  </button>
                );
              })}
            </div>
          </div>
        </Modal>
      )}

      {/* New job modal */}
      {showNew && (
        <Modal onClose={() => setShowNew(false)}>
          <h2 style={{ fontSize: "20px", fontWeight: 800, color: "#0f172a", marginBottom: "20px" }}>{t("jobs_new")}</h2>
          <form onSubmit={handleCreate} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <Field label={t("jobs_customer")}>
              <select required value={newJob.customer_id} onChange={(e) => setNewJob((j) => ({ ...j, customer_id: e.target.value }))} style={inp}>
                <option value="">Select customer…</option>
                {customers.map((c) => <option key={c.id} value={c.id}>{c.name} — {c.phone}</option>)}
              </select>
            </Field>
            <Field label="Service type">
              <input required placeholder="e.g. Pipe repair, AC service" value={newJob.trade_type}
                onChange={(e) => setNewJob((j) => ({ ...j, trade_type: e.target.value }))} style={inp}
                onFocus={(e) => (e.target.style.borderColor = "#2563eb")}
                onBlur={(e) => (e.target.style.borderColor = "#e2e8f0")} />
            </Field>
            <Field label={t("jobs_notes")}>
              <textarea rows={3} placeholder="Any details about the job…" value={newJob.notes}
                onChange={(e) => setNewJob((j) => ({ ...j, notes: e.target.value }))} style={{ ...inp, resize: "vertical" }}
                onFocus={(e) => (e.target.style.borderColor = "#2563eb")}
                onBlur={(e) => (e.target.style.borderColor = "#e2e8f0")} />
            </Field>
            <button type="submit" disabled={createJob.isPending} style={{
              backgroundColor: "#2563eb", color: "white", border: "none",
              padding: "13px", borderRadius: "10px", fontSize: "15px", fontWeight: 700,
              cursor: "pointer", opacity: createJob.isPending ? 0.7 : 1,
            }}>
              {createJob.isPending ? "Creating…" : `+ ${t("jobs_new")}`}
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
