import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  useClient, useUpdateClient, useClientWebsite,
  useUpdateClientWebsite, useToggleGoLive,
} from "../../hooks/useBusinessData";
import type { WebsiteContent } from "../../types";
import PlumberTemplate from "../site/templates/PlumberTemplate";
import CleanerTemplate from "../site/templates/CleanerTemplate";
import ContractorTemplate from "../site/templates/ContractorTemplate";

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

const TEMPLATE_MAP: Record<string, React.ComponentType<{ data: any }>> = {
  plumber: PlumberTemplate,
  plomero: PlumberTemplate,
  cleaner: CleanerTemplate,
  cleaning: CleanerTemplate,
  limpieza: CleanerTemplate,
  contractor: ContractorTemplate,
  contratista: ContractorTemplate,
  electrician: ContractorTemplate,
  hvac: ContractorTemplate,
  landscaper: CleanerTemplate,
  painter: PlumberTemplate,
  other: PlumberTemplate,
};

type Tab = "info" | "website" | "preview";

const EMPTY_CONTENT: Partial<WebsiteContent> = {
  business_name: "",
  tagline: "",
  phone: "",
  email: "",
  address: "",
  about: "",
  color_primary: "#2563eb",
  services: [],
};

export default function ClientEditorPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: client, isLoading: clientLoading } = useClient(id!);
  const { data: website } = useClientWebsite(id!);
  const updateClient = useUpdateClient(id!);
  const updateWebsite = useUpdateClientWebsite(id!);
  const toggleLive = useToggleGoLive(id!);

  const [tab, setTab] = useState<Tab>("info");
  const [clientForm, setClientForm] = useState({ name: "", trade_type: "plumber", slug: "" });
  const [webForm, setWebForm] = useState<Partial<WebsiteContent>>(EMPTY_CONTENT);
  const [newService, setNewService] = useState({ name: "", description: "" });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (client) {
      setClientForm({ name: client.name, trade_type: client.trade_type, slug: client.slug });
    }
  }, [client]);

  useEffect(() => {
    if (website) {
      setWebForm({
        business_name: website.business_name ?? "",
        tagline: website.tagline ?? "",
        phone: website.phone ?? "",
        email: website.email ?? "",
        address: website.address ?? "",
        about: website.about ?? "",
        color_primary: website.color_primary ?? "#2563eb",
        services: website.services ?? [],
      });
    } else if (client) {
      setWebForm((f) => ({ ...f, business_name: client.name }));
    }
  }, [website, client]);

  async function saveClientInfo() {
    await updateClient.mutateAsync(clientForm);
    flash();
  }

  async function saveWebsite() {
    await updateWebsite.mutateAsync(webForm);
    flash();
  }

  function flash() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function addService() {
    if (!newService.name) return;
    setWebForm((f) => ({ ...f, services: [...(f.services ?? []), { ...newService }] }));
    setNewService({ name: "", description: "" });
  }

  function removeService(i: number) {
    setWebForm((f) => ({ ...f, services: (f.services ?? []).filter((_, idx) => idx !== i) }));
  }

  const previewData = {
    slug: client?.slug ?? "",
    trade_type: client?.trade_type ?? "plumber",
    has_chatbot: false,
    content: {
      id: "", business_id: "", created_at: "",
      ...webForm,
      services: webForm.services ?? [],
    } as WebsiteContent,
  };

  const Template = TEMPLATE_MAP[client?.trade_type?.toLowerCase() ?? ""] ?? PlumberTemplate;
  const isLive = client?.is_one_time_client ?? false;

  if (clientLoading) {
    return <div style={{ padding: "48px", textAlign: "center", color: "#9ca3af" }}>Loading...</div>;
  }

  if (!client) {
    return <div style={{ padding: "48px", textAlign: "center", color: "#9ca3af" }}>Client not found.</div>;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "24px", flexWrap: "wrap" }}>
        <button onClick={() => navigate("/dashboard/clients")}
          style={{ background: "none", border: "none", cursor: "pointer", color: "#6b7280", fontSize: "14px" }}>
          ← Clients
        </button>
        <h1 style={{ fontSize: "22px", fontWeight: 700, color: "#111827", flex: 1 }}>{client.name}</h1>

        {/* Status badge */}
        <span style={{
          fontSize: "12px", fontWeight: 600, padding: "4px 12px", borderRadius: "999px",
          backgroundColor: isLive ? "#dcfce7" : "#fef9c3", color: isLive ? "#16a34a" : "#a16207",
        }}>
          {isLive ? "🟢 Live" : "🟡 Draft"}
        </span>

        {/* Go live toggle */}
        <button
          onClick={() => toggleLive.mutate()}
          disabled={toggleLive.isPending}
          style={{
            padding: "8px 16px", borderRadius: "8px", border: "none", cursor: "pointer",
            fontSize: "14px", fontWeight: 600,
            backgroundColor: isLive ? "#fee2e2" : "#2563eb",
            color: isLive ? "#dc2626" : "white",
          }}
        >
          {toggleLive.isPending ? "..." : isLive ? "Take Offline" : "Go Live"}
        </button>

        {isLive && (
          <a
            href={`/site/${client.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{ fontSize: "13px", color: "#2563eb", textDecoration: "none" }}
          >
            View Site ↗
          </a>
        )}

        {saved && <span style={{ fontSize: "13px", color: "#16a34a" }}>✓ Saved</span>}
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: "4px", borderBottom: "1px solid #e5e7eb", marginBottom: "24px" }}>
        {(["info", "website", "preview"] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              padding: "8px 20px", border: "none", background: "none", cursor: "pointer",
              fontSize: "14px", fontWeight: 500,
              color: tab === t ? "#2563eb" : "#6b7280",
              borderBottom: tab === t ? "2px solid #2563eb" : "2px solid transparent",
              marginBottom: "-1px",
            }}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {/* Info tab */}
      {tab === "info" && (
        <div style={{ maxWidth: "500px", display: "flex", flexDirection: "column", gap: "16px" }}>
          <F label="Business Name">
            <input value={clientForm.name} onChange={(e) => setClientForm((f) => ({ ...f, name: e.target.value }))} style={inp} />
          </F>
          <F label="Trade Type">
            <select value={clientForm.trade_type} onChange={(e) => setClientForm((f) => ({ ...f, trade_type: e.target.value }))} style={inp}>
              {TRADES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </F>
          <F label="URL Slug">
            <div style={{ display: "flex", border: "1px solid #d1d5db", borderRadius: "8px", overflow: "hidden" }}>
              <span style={{ padding: "8px 10px", backgroundColor: "#f9fafb", color: "#9ca3af", fontSize: "13px", borderRight: "1px solid #d1d5db" }}>/site/</span>
              <input value={clientForm.slug}
                onChange={(e) => setClientForm((f) => ({ ...f, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "") }))}
                style={{ ...inp, border: "none", borderRadius: 0, flex: 1 }} />
            </div>
          </F>
          <button onClick={saveClientInfo} disabled={updateClient.isPending} style={saveBtn}>
            {updateClient.isPending ? "Saving..." : "Save Info"}
          </button>
        </div>
      )}

      {/* Website tab */}
      {tab === "website" && (
        <div style={{ maxWidth: "600px", display: "flex", flexDirection: "column", gap: "16px" }}>
          <F label="Business Name (on site)">
            <input value={webForm.business_name ?? ""} onChange={(e) => setWebForm((f) => ({ ...f, business_name: e.target.value }))} style={inp} />
          </F>
          <F label="Tagline">
            <input value={webForm.tagline ?? ""} placeholder="e.g. Fast, reliable plumbing you can trust" onChange={(e) => setWebForm((f) => ({ ...f, tagline: e.target.value }))} style={inp} />
          </F>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
            <F label="Phone">
              <input value={webForm.phone ?? ""} onChange={(e) => setWebForm((f) => ({ ...f, phone: e.target.value }))} style={inp} />
            </F>
            <F label="Email">
              <input value={webForm.email ?? ""} onChange={(e) => setWebForm((f) => ({ ...f, email: e.target.value }))} style={inp} />
            </F>
          </div>
          <F label="Address">
            <input value={webForm.address ?? ""} onChange={(e) => setWebForm((f) => ({ ...f, address: e.target.value }))} style={inp} />
          </F>
          <F label="About">
            <textarea value={webForm.about ?? ""} rows={4} onChange={(e) => setWebForm((f) => ({ ...f, about: e.target.value }))}
              style={{ ...inp, resize: "vertical" }} />
          </F>
          <F label="Brand Color">
            <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
              <input type="color" value={webForm.color_primary ?? "#2563eb"} onChange={(e) => setWebForm((f) => ({ ...f, color_primary: e.target.value }))}
                style={{ width: "44px", height: "36px", border: "1px solid #d1d5db", borderRadius: "6px", cursor: "pointer", padding: "2px" }} />
              <input value={webForm.color_primary ?? "#2563eb"} onChange={(e) => setWebForm((f) => ({ ...f, color_primary: e.target.value }))}
                style={{ ...inp, flex: 1 }} />
            </div>
          </F>

          {/* Services */}
          <div>
            <label style={{ fontSize: "13px", fontWeight: 500, color: "#374151", display: "block", marginBottom: "8px" }}>Services</label>
            {(webForm.services ?? []).map((s, i) => (
              <div key={i} style={{ display: "flex", gap: "8px", alignItems: "center", marginBottom: "8px", padding: "10px 12px", backgroundColor: "#f9fafb", borderRadius: "8px", border: "1px solid #e5e7eb" }}>
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 500, fontSize: "14px" }}>{s.name}</p>
                  {s.description && <p style={{ fontSize: "12px", color: "#6b7280" }}>{s.description}</p>}
                </div>
                <button onClick={() => removeService(i)} style={{ background: "none", border: "none", cursor: "pointer", color: "#9ca3af", fontSize: "16px" }}>×</button>
              </div>
            ))}
            <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
              <input placeholder="Service name" value={newService.name} onChange={(e) => setNewService((s) => ({ ...s, name: e.target.value }))} style={{ ...inp, flex: 1 }} />
              <input placeholder="Description (optional)" value={newService.description} onChange={(e) => setNewService((s) => ({ ...s, description: e.target.value }))} style={{ ...inp, flex: 2 }} />
              <button onClick={addService} style={{ ...saveBtn, padding: "8px 12px", whiteSpace: "nowrap" }}>Add</button>
            </div>
          </div>

          <button onClick={saveWebsite} disabled={updateWebsite.isPending} style={saveBtn}>
            {updateWebsite.isPending ? "Saving..." : "Save Website"}
          </button>
        </div>
      )}

      {/* Preview tab */}
      {tab === "preview" && (
        <div style={{ border: "1px solid #e5e7eb", borderRadius: "12px", overflow: "hidden", flex: 1 }}>
          <div style={{ backgroundColor: "#1f2937", padding: "8px 16px", display: "flex", gap: "6px", alignItems: "center" }}>
            <span style={{ width: "10px", height: "10px", borderRadius: "50%", backgroundColor: "#ef4444", display: "inline-block" }} />
            <span style={{ width: "10px", height: "10px", borderRadius: "50%", backgroundColor: "#f59e0b", display: "inline-block" }} />
            <span style={{ width: "10px", height: "10px", borderRadius: "50%", backgroundColor: "#10b981", display: "inline-block" }} />
            <span style={{ fontSize: "12px", color: "#9ca3af", marginLeft: "8px" }}>
              localhost:5173/site/{client.slug}
            </span>
          </div>
          <div style={{ overflowY: "auto", maxHeight: "calc(100vh - 280px)", pointerEvents: "none" }}>
            <Template data={previewData} />
          </div>
        </div>
      )}
    </div>
  );
}

function F({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label style={{ display: "block", fontSize: "13px", fontWeight: 500, color: "#374151", marginBottom: "6px" }}>{label}</label>
      {children}
    </div>
  );
}

const inp: React.CSSProperties = {
  width: "100%", padding: "8px 12px", border: "1px solid #d1d5db",
  borderRadius: "8px", fontSize: "14px", outline: "none", boxSizing: "border-box",
  backgroundColor: "white",
};

const saveBtn: React.CSSProperties = {
  backgroundColor: "#2563eb", color: "white", border: "none",
  borderRadius: "8px", padding: "10px 20px", fontSize: "14px",
  fontWeight: 600, cursor: "pointer",
};
