export interface Business {
  id: string;
  name: string;
  trade_type: string;
  slug: string;
  custom_domain: string | null;
  plan: string;
  stripe_customer_id: string | null;
  google_place_id: string | null;
  language_pref: string;
  setup_fee_paid: boolean;
  website_tier: string | null;
  is_one_time_client: boolean;
  has_chatbot: boolean;
  working_hours: Record<string, string> | null;
  created_at: string;
}

export interface WebsiteContent {
  id: string;
  business_id: string;
  business_name: string;
  tagline: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  services: Array<{ name: string; description: string }>;
  about: string | null;
  logo_url: string | null;
  color_primary: string;
  created_at: string;
}

export interface PublicSiteData {
  content: WebsiteContent;
  has_chatbot: boolean;
  trade_type: string;
  slug: string;
}

export interface Customer {
  id: string;
  business_id: string;
  name: string;
  phone: string | null;
  email: string | null;
  language_pref: string;
  created_at: string;
}

export interface Job {
  id: string;
  business_id: string;
  assigned_user_id: string | null;
  customer_id: string;
  trade_type: string;
  status: "quoted" | "scheduled" | "in_progress" | "completed" | "cancelled";
  scheduled_at: string | null;
  completed_at: string | null;
  notes: string | null;
  created_at: string;
  customer?: Customer;
}

export interface Message {
  id: string;
  job_id: string | null;
  customer_id: string;
  type: string;
  direction: "inbound" | "outbound";
  body_original: string;
  body_translated: string | null;
  language_from: string | null;
  language_to: string | null;
  sent_at: string | null;
  delivered: boolean;
  created_at: string;
}

export interface TeamUser {
  id: string;
  business_id: string;
  name: string;
  phone: string | null;
  email: string;
  role: "owner" | "admin" | "tech";
  language_pref: string;
  invited_at: string | null;
  joined_at: string | null;
}

export interface Subscription {
  id: string;
  business_id: string;
  plan: string;
  seat_limit: number;
  monthly_price: number;
  setup_fee: number;
  status: string;
  start_date: string;
}
