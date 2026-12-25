import type { Lang } from "@/lib/tpc.i18n";

export type Product = {
  id: string;
  category_id: string | null;
  slug: string;
  name: string;
  name_ne: string;
  description: string;
  description_ne: string;
  price: number | null;
  stock: number;
  image_url: string;
  gallery_urls?:string[];
  specifications: Record<string, string>;
  specifications_ne: Record<string, string>;
  published: boolean;
  created_at?: string;
};

export type Category = {
  id: string;
  slug: string;
  name: string;
  name_ne: string;
  description: string;
  description_ne: string;
  image_url: string;
  featured: boolean;
  sort_order: number;
};

export type Service = {
  id: string;
  slug: string;
  name: string;
  name_ne: string;
  description: string;
  description_ne: string;
  sort_order: number;
};

export type SiteContent = {
  id: string;
  slug: string;
  title: string;
  title_ne: string;
  body: string;
  body_ne: string;
};

export type OrderLine = {
  product_id: string;
  name: string;
  name_ne: string;
  quantity: number;
  price: number | null;
};

export type Order = {
  id: string;
  cart_id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  items: OrderLine[];
  total: number;
  status: string;
  created_at: string;
};

export type Inquiry = {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  kind: string;
  subject: string;
  language: string;
  status: string;
  created_at: string;
};

export type StaffRecord = {
  id: string;
  name: string;
  display_name: string;
  active: boolean;
  role: string;
  permissions: string[];
};

export function localized(
  lang: Lang,
  english: string,
  nepali: string,
): string {
  return lang === "ne" && nepali.trim() ? nepali : english;
}

export function formatPrice(value: number | null, lang: Lang): string {
  if (value === null || Number.isNaN(value)) {
    return lang === "ne" ? "मूल्य सोध्नुहोस्" : "Ask for price";
  }
  const grouped = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(value);
  return lang === "ne" ? `रु ${grouped}` : `NPR ${grouped}`;
}

export function formatDateTime(value: string, lang: Lang): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(lang === "ne" ? "ne-NP" : "en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}
