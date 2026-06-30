import { useState, useEffect } from "react";
import { useI18n } from "../../hooks/useI18n";
import { useWebsiteContent, useUpdateWebsiteContent } from "../../hooks/useBusinessData";
import { useAuthStore } from "../../store/auth";
import type { WebsiteContent } from "../../types";
import PlumberTemplate from "../site/templates/PlumberTemplate";
import CleanerTemplate from "../site/templates/CleanerTemplate";
import ContractorTemplate from "../site/templates/ContractorTemplate";

type Service = { name: string; description: string };

export default function WebsitePage() {
  const { t } = useI18n();
  const session = useAuthStore((s) => s.session);
  const { data: content, isLoading } = useWebsiteContent();
  const update = useUpdateWebsiteContent();

  const [form, setForm] = useState<Partial<WebsiteContent>>({});
  const [services, setServices] = useState<Service[]>([]);
  const [saved, setSaved] = useState(false);
  const [preview, setPreview] = useState(false);

  useEffect(() => {
    if (content) {
      setForm(content);
      setServices(content.services ?? []);
    }
  }, [content]);

  const slug = (session?.user?.app_metadata as Record<string, string>)?.business_slug ?? "preview";
  const tradeType = (session?.user?.app_metadata as Record<string, string>)?.trade_type ?? "plumber";

  function set(field: keyof WebsiteContent, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function setService(i: number, field: keyof Service, value: string) {
    setServices((s) => s.map((svc, idx) => idx === i ? { ...svc, [field]: value } : svc));
  }

  async function handleSave() {
    await update.mutateAsync({ ...form, services });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  const inputCls = "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500";
  const labelCls = "block text-xs font-semibold text-gray-500 uppercase mb-1";

  const previewData = {
    slug,
    trade_type: tradeType,
    has_chatbot: false,
    content: { ...form, services } as WebsiteContent,
  };

  const Template =
    tradeType.toLowerCase().includes("clean") ? CleanerTemplate :
    tradeType.toLowerCase().includes("contract") ? ContractorTemplate :
    PlumberTemplate;

  if (isLoading) {
    return <div className="h-48 bg-gray-100 rounded-xl animate-pulse" />;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-bold text-gray-900">{t("website_title")}</h1>
        <div className="flex gap-2">
          <button
            onClick={() => setPreview(!preview)}
            className="border border-gray-300 text-gray-600 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50"
          >
            👁 {t("website_preview")}
          </button>
          <button
            onClick={handleSave}
            disabled={update.isPending}
            className="bg-brand-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-brand-700 disabled:opacity-50"
          >
            {saved ? `✅ ${t("website_saved")}` : t("website_save")}
          </button>
        </div>
      </div>

      <div className={`grid gap-6 ${preview ? "grid-cols-1 lg:grid-cols-2" : "grid-cols-1 max-w-xl"}`}>
        {/* Editor */}
        <div className="space-y-5 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <Field label={t("website_business_name")}>
            <input className={inputCls} value={form.business_name ?? ""} onChange={(e) => set("business_name", e.target.value)} />
          </Field>
          <Field label={t("website_tagline")}>
            <input className={inputCls} value={form.tagline ?? ""} onChange={(e) => set("tagline", e.target.value)} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label={t("website_phone")}>
              <input className={inputCls} type="tel" value={form.phone ?? ""} onChange={(e) => set("phone", e.target.value)} />
            </Field>
            <Field label={t("website_email")}>
              <input className={inputCls} type="email" value={form.email ?? ""} onChange={(e) => set("email", e.target.value)} />
            </Field>
          </div>
          <Field label={t("website_address")}>
            <input className={inputCls} value={form.address ?? ""} onChange={(e) => set("address", e.target.value)} />
          </Field>
          <Field label={t("website_about")}>
            <textarea className={inputCls} rows={4} value={form.about ?? ""} onChange={(e) => set("about", e.target.value)} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label={t("website_color")}>
              <div className="flex gap-2 items-center">
                <input type="color" value={form.color_primary ?? "#2563eb"}
                  onChange={(e) => set("color_primary", e.target.value)}
                  className="h-9 w-14 border border-gray-300 rounded cursor-pointer" />
                <input className={inputCls} value={form.color_primary ?? ""} onChange={(e) => set("color_primary", e.target.value)} />
              </div>
            </Field>
            <Field label={t("website_logo_url")}>
              <input className={inputCls} placeholder="https://…" value={form.logo_url ?? ""} onChange={(e) => set("logo_url", e.target.value)} />
            </Field>
          </div>

          {/* Services */}
          <div>
            <label className={labelCls}>{t("website_services")}</label>
            <div className="space-y-3">
              {services.map((svc, i) => (
                <div key={i} className="bg-gray-50 rounded-lg p-3 space-y-2">
                  <div className="flex gap-2">
                    <input
                      className={inputCls}
                      placeholder={t("website_service_name")}
                      value={svc.name}
                      onChange={(e) => setService(i, "name", e.target.value)}
                    />
                    <button
                      onClick={() => setServices((s) => s.filter((_, idx) => idx !== i))}
                      className="text-gray-400 hover:text-red-500 flex-shrink-0 text-xl"
                    >✕</button>
                  </div>
                  <input
                    className={inputCls}
                    placeholder={t("website_service_description")}
                    value={svc.description}
                    onChange={(e) => setService(i, "description", e.target.value)}
                  />
                </div>
              ))}
              <button
                onClick={() => setServices((s) => [...s, { name: "", description: "" }])}
                className="text-brand-600 text-sm font-medium hover:underline"
              >
                + {t("website_add_service")}
              </button>
            </div>
          </div>
        </div>

        {/* Live preview */}
        {preview && (
          <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-sm h-[700px] overflow-y-auto">
            <Template data={previewData} />
          </div>
        )}
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">{label}</label>
      {children}
    </div>
  );
}
