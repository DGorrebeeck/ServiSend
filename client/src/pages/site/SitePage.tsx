import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import type { PublicSiteData } from "../../types";
import PlumberTemplate from "./templates/PlumberTemplate";
import CleanerTemplate from "./templates/CleanerTemplate";
import ContractorTemplate from "./templates/ContractorTemplate";

const TEMPLATE_MAP: Record<string, React.ComponentType<{ data: PublicSiteData }>> = {
  plumber: PlumberTemplate,
  plomero: PlumberTemplate,
  cleaner: CleanerTemplate,
  cleaning: CleanerTemplate,
  limpieza: CleanerTemplate,
  contractor: ContractorTemplate,
  contratista: ContractorTemplate,
  electrician: ContractorTemplate,
  electricista: ContractorTemplate,
};

function pickTemplate(tradeType: string) {
  const key = tradeType.toLowerCase();
  return TEMPLATE_MAP[key] ?? PlumberTemplate;
}

export default function SitePage() {
  const { slug } = useParams<{ slug: string }>();
  const [data, setData] = useState<PublicSiteData | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!slug) return;
    fetch(`/api/v1/website/${slug}`)
      .then((r) => {
        if (!r.ok) throw new Error("Not found");
        return r.json();
      })
      .then(setData)
      .catch(() => setError(true));
  }, [slug]);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500">
        <div className="text-center">
          <div className="text-6xl mb-4">🔍</div>
          <p className="text-lg font-medium">Business not found.</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  const Template = pickTemplate(data.trade_type);
  return <Template data={data} />;
}
