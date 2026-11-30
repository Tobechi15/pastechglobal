import { prisma } from "@/lib/prisma";

export const SITE_NAME = "PASTECH Global Technical Nig.";
export const WHATSAPP_NUMBER = "2349035035769";
export const WHATSAPP_DISPLAY = "+234 903 503 5769";
export const CONTACT_EMAIL = "pastechglobaltechnicalnig@gmail.com";

export function whatsappHref(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function productOrderHref(productName: string, sku?: string) {
  return whatsappHref(
    `Hello PASTECH Global Technical, I would like to order ${productName}${sku ? ` (SKU: ${sku})` : ""}. Please share the price, availability and delivery options.`,
  );
}

export const PUBLIC_NAV = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Products", href: "/products" },
  { label: "Categories", href: "/categories" },
  { label: "Contact", href: "/contact" },
];

export const INDUSTRIES = [
  {
    name: "Oil & Gas",
    description: "Fasteners, oil tools, chemicals and safety equipment for drilling, production and pipeline teams.",
    icon: "oil",
  },
  {
    name: "Marine & Vessels",
    description: "Deck hardware, ropes, shackles, lubricants and life-saving equipment for vessels and jetties.",
    icon: "ship",
  },
  {
    name: "Construction",
    description: "Site consumables, structural fasteners, PPE and general materials for active projects.",
    icon: "factory",
  },
  {
    name: "Manufacturing",
    description: "Industrial lubricants, tools and maintenance supplies that keep production lines running.",
    icon: "mountain",
  },
  {
    name: "Facility Maintenance",
    description: "Cleaners, hand tools, electrical items and safety gear for day-to-day facility upkeep.",
    icon: "truck",
  },
];

export const ADVANTAGES = [
  {
    title: "Genuine & certified",
    description: "Original, standards-compliant materials sourced through trusted manufacturers and suppliers.",
  },
  {
    title: "Safety first",
    description: "Every recommendation is made with HSE compliance and the realities of your worksite in mind.",
  },
  {
    title: "Technical support",
    description: "Our team helps you confirm the right specification, grade, size and quantity before you order.",
  },
  {
    title: "Fast nationwide delivery",
    description: "Prompt delivery across Port Harcourt with dispatch to sites and workshops throughout Nigeria.",
  },
];

const FALLBACK_SETTINGS = {
  companyName: SITE_NAME,
  tagline: "Industrial, marine and oilfield supplies",
  email: CONTACT_EMAIL,
  phone: WHATSAPP_DISPLAY,
  emergencyPhone: "+234 907 663 6693",
  address: "Block H, Shop No. 6, Building Material Line, Mile 3",
  city: "Port Harcourt",
  country: "Nigeria",
  linkedin: null,
  twitter: null,
  about:
    "PASTECH Global Technical Nig. supplies genuine industrial tools, fasteners, lubricants, chemicals, coatings, safety equipment and marine gear to oil and gas, marine, construction and manufacturing clients across Port Harcourt and Nigeria.",
  mission:
    "To make technical procurement reliable — the right specification, genuine materials and delivery that meets your site or vessel window.",
  vision:
    "To be the trusted supply partner for industrial, marine and oilfield teams across Nigeria.",
};

export async function getCompanySettings() {
  try {
    const settings = await prisma.companySettings.findUnique({ where: { id: "singleton" } });
    return settings ?? FALLBACK_SETTINGS;
  } catch {
    return FALLBACK_SETTINGS;
  }
}

export const STATUS_LABELS: Record<string, string> = {
  NEW: "New",
  PENDING: "Pending",
  CONTACTED: "Contacted",
  QUOTATION_SENT: "Quotation sent",
  COMPLETED: "Completed",
  REJECTED: "Rejected",
};

export const AVAILABILITY_LABELS: Record<string, string> = {
  IN_STOCK: "In stock / ready for dispatch",
  BULK_ORDER: "Bulk orders available",
  MADE_TO_ORDER: "Made to order",
  DISCONTINUED: "Discontinued",
};
