/* eslint-disable no-console */
import { PrismaClient, ProductStatus, Availability, EnquiryStatus, EnquiryType } from "@prisma/client";
import bcrypt from "bcryptjs";
import { ALL_PERMISSIONS, PERMISSIONS, ROLE_DEFINITIONS } from "../src/lib/permissions";

const prisma = new PrismaClient();

const img = (n: number) => `/images/reference/${String(n).padStart(2, "0")}.jpg`;
const daysAgo = (d: number, h = 0) => new Date(Date.now() - d * 86_400_000 - h * 3_600_000);

const OWNER_EMAIL = process.env.SEED_OWNER_EMAIL ?? "owner@pastelglobal.com";
const OWNER_PASSWORD = process.env.SEED_OWNER_PASSWORD ?? "ChangeMe!2026";
const STAFF_PASSWORD = process.env.SEED_STAFF_PASSWORD ?? "Staff!2026";

const categories = [
  {
    name: "Marine & Offshore Maintenance",
    slug: "marine-offshore-maintenance",
    image: 20,
    sortOrder: 1,
    description:
      "Deck, engine room and hull maintenance consumables trusted on vessels, rigs and at anchorage. Supplied with batch certificates and SDS documentation.",
  },
  {
    name: "Industrial & Automotive Lubricants",
    slug: "industrial-automotive-lubricants",
    image: 15,
    sortOrder: 2,
    description:
      "Greases, hydraulic and turbine oils, cylinder lubricants and workshop fluids from leading OEM-approved brands.",
  },
  {
    name: "Protective Coatings & Chemicals",
    slug: "protective-coatings-chemicals",
    image: 23,
    sortOrder: 3,
    description:
      "Epoxy systems, anti-fouling, tank coatings and surface preparation chemicals for severe marine and industrial environments.",
  },
  {
    name: "Rigging, Deck Gear & Hardware",
    slug: "rigging-deck-hardware",
    image: 24,
    sortOrder: 4,
    description:
      "Certified shackles, wire rope, turnbuckles, blocks and lifting hardware with mill and load-test certificates.",
  },
  {
    name: "Structural Steel, Pipes & Flanges",
    slug: "structural-steel-pipes",
    image: 36,
    sortOrder: 5,
    description:
      "Seamless and welded pipe, flanges, fittings and structural sections cut and delivered to project schedules.",
  },
  {
    name: "PPE & Marine Safety",
    slug: "ppe-marine-safety",
    image: 42,
    sortOrder: 6,
    description:
      "Helmets, gloves, eye protection, immersion suits and safety consumables that meet SOLAS and EN standards.",
  },
];

type SeedProduct = {
  name: string;
  slug: string;
  sku: string;
  category: string;
  brand: string;
  summary: string;
  description: string;
  images: number[];
  availability?: Availability;
  status?: ProductStatus;
  featured?: boolean;
  moq: string;
  packaging: string;
  hazmatClass?: string;
  origin: string;
  specs: [string, string][];
  variations: { size: string; packaging: string; availability?: Availability; lead?: string }[];
  datasheet?: boolean;
};

const products: SeedProduct[] = [
  {
    name: "Mobilgrease XHP 222",
    slug: "mobilgrease-xhp-222",
    sku: "PG-LUB-XHP222-16",
    category: "industrial-automotive-lubricants",
    brand: "Mobil",
    summary: "Lithium-complex grease for heavily loaded bearings in wet, high-temperature marine service.",
    description:
      "Mobilgrease XHP 222 is a high-performance lithium-complex grease engineered for extended service in heavily loaded journal and rolling-element bearings. Its tacky, water-resistant structure stays in place under washdown, salt spray and continuous vibration.\n\nRecommended for deck machinery, crane slewing rings, winch gearboxes and stern tube bearings where conventional lithium greases wash out or oxidise prematurely. Supplied in original sealed pails with batch traceability.",
    images: [25, 6, 29],
    featured: true,
    moq: "1 pail",
    packaging: "16 kg pail",
    origin: "United States",
    specs: [
      ["NLGI grade", "2"],
      ["Base oil viscosity at 40°C", "220 cSt"],
      ["Thickener", "Lithium complex"],
      ["Dropping point", "280 °C"],
      ["Operating temperature", "-20 °C to 150 °C"],
      ["Water washout (ASTM D1264)", "< 5 %"],
    ],
    variations: [
      { size: "16 kg", packaging: "Pail" },
      { size: "180 kg", packaging: "Drum", lead: "3–5 working days" },
    ],
    datasheet: true,
  },
  {
    name: "Multifak EP 2",
    slug: "multifak-ep-2",
    sku: "PG-LUB-MFEP2-16",
    category: "industrial-automotive-lubricants",
    brand: "Petro-Canada",
    summary: "General-purpose extreme-pressure grease for chassis, conveyors and plant equipment.",
    description:
      "Multifak EP 2 delivers dependable extreme-pressure protection across mixed fleets and factory equipment. A balanced additive package resists oxidation and corrosion while maintaining pumpability in centralised lubrication systems.\n\nA practical workhorse for workshop and plant teams: one product covers wheel bearings, conveyor chains, pivot pins and general chassis points.",
    images: [43, 30, 50],
    moq: "1 pail",
    packaging: "16 kg pail",
    origin: "Canada",
    specs: [
      ["NLGI grade", "2"],
      ["Base oil viscosity at 40°C", "160 cSt"],
      ["Thickener", "Lithium 12-hydroxystearate"],
      ["Four-ball EP weld load", "250 kgf"],
      ["Operating temperature", "-25 °C to 120 °C"],
      ["Colour", "Amber"],
    ],
    variations: [
      { size: "16 kg", packaging: "Pail" },
      { size: "400 g", packaging: "Cartridge (pack of 30)", availability: Availability.BULK_ORDER, lead: "5–7 working days" },
    ],
  },
  {
    name: "Unitor Gamazyme BTC",
    slug: "unitor-gamazyme-btc",
    sku: "PG-CHM-GMZ-BTC-25",
    category: "marine-offshore-maintenance",
    brand: "Wilhelmsen Unitor",
    summary: "Enzymatic bilge and tank cleaner that breaks down oily residues without harsh solvents.",
    description:
      "Gamazyme BTC uses a concentrated enzyme blend to digest oil, grease and organic sludge in bilge water systems, sludge tanks and drain lines. The formulation is non-flammable and low-odour, making it suitable for enclosed spaces and routine planned maintenance.\n\nDosing is straightforward: dilute with water, circulate or leave to soak, then discharge through the oily water separator under normal MARPOL procedures. Supplied with OEM dosage guidance and MSDS.",
    images: [31, 27, 11],
    availability: Availability.IN_STOCK,
    featured: true,
    moq: "1 jerrycan",
    packaging: "25 L jerrycan",
    hazmatClass: "Non-hazardous (SDS section 14)",
    origin: "Norway",
    specs: [
      ["Form", "Clear amber liquid"],
      ["pH (concentrate)", "7.5 – 8.5"],
      ["Dilution ratio", "1:10 to 1:50"],
      ["Working temperature", "5 °C to 60 °C"],
      ["Shelf life", "24 months unopened"],
      ["Certification", "MARPOL-friendly formulation"],
    ],
    variations: [
      { size: "25 L", packaging: "Jerrycan" },
      { size: "200 L", packaging: "Drum", lead: "7–10 working days" },
      { size: "1,000 L", packaging: "IBC", availability: Availability.BULK_ORDER, lead: "2–3 weeks" },
    ],
    datasheet: true,
  },
  {
    name: "SeaGuard Epoxy Anti-Fouling 20L",
    slug: "seaguard-epoxy-antifouling-20l",
    sku: "PG-COA-SGAF-20",
    category: "protective-coatings-chemicals",
    brand: "SeaGuard Marine",
    summary: "Two-component epoxy anti-fouling for hulls operating in tropical and temperate waters.",
    description:
      "SeaGuard Epoxy Anti-Fouling combines a tough epoxy binder with controlled-release cuprous oxide. The result is a hard, abrasion-resistant film suited to workboats, barges and supply vessels that face frequent berthing contact.\n\nApply over a compatible primer after surface preparation to Sa 2½. Suitable for steel, aluminium (with barrier coat) and GRP hulls. Available in international orange and dark blue; custom colours on request.",
    images: [23, 17, 21],
    featured: true,
    moq: "2 kits",
    packaging: "20 L kit (Part A + B)",
    hazmatClass: "Class 9 — UN 3082",
    origin: "Netherlands",
    specs: [
      ["Type", "Two-component epoxy"],
      ["Volume solids", "62 %"],
      ["Recommended DFT", "150 – 200 µm"],
      ["Pot life at 25°C", "4 hours"],
      ["Overcoating interval", "8 – 24 hours"],
      ["Antifouling active", "Cuprous oxide 38 %"],
    ],
    variations: [
      { size: "20 L kit", packaging: "Anti-fouling orange" },
      { size: "20 L kit", packaging: "Anti-fouling dark blue", availability: Availability.BULK_ORDER, lead: "1 week" },
      { size: "5 L kit", packaging: "Touch-up pack", lead: "3–5 working days" },
    ],
    datasheet: true,
  },
  {
    name: "Heavy-Duty Mooring Shackle 55T",
    slug: "heavy-duty-mooring-shackle-55t",
    sku: "PG-RIG-BS55T",
    category: "rigging-deck-hardware",
    brand: "Van Beest",
    summary: "Forged bow shackle with safety pin, proof-load tested to 55 tonnes for mooring and towing.",
    description:
      "A forged, hot-dip galvanised bow shackle built for commercial mooring, towing and heavy lift. Each unit is proof-load tested and supplied with a mill certificate and traceable batch number.\n\nWide bow geometry accommodates multi-leg slings and large thimbles without side loading the pin. The screw pin is secured with a captive safety wire hole for offshore work.",
    images: [24, 52, 33],
    featured: true,
    availability: Availability.IN_STOCK,
    moq: "2 units",
    packaging: "Individually crated",
    origin: "Netherlands",
    specs: [
      ["Working load limit", "55 t"],
      ["Proof load", "110 t"],
      ["Pin diameter", "76 mm"],
      ["Inside width", "120 mm"],
      ["Material", "Forged carbon steel, galvanised"],
      ["Standard", "EN 13889 / RR-C-271"],
    ],
    variations: [
      { size: "55 t", packaging: "Bow shackle, safety pin" },
      { size: "85 t", packaging: "Bow shackle, safety pin", availability: Availability.MADE_TO_ORDER, lead: "3–4 weeks" },
    ],
    datasheet: true,
  },
  {
    name: "Turbine Oil ISO VG 46 — 208L",
    slug: "turbine-oil-iso-vg-46",
    sku: "PG-LUB-TO46-208",
    category: "industrial-automotive-lubricants",
    brand: "Shell",
    summary: "Premium turbine oil with excellent oxidation stability for steam and gas turbine systems.",
    description:
      "A rust- and oxidation-inhibited turbine oil formulated for long service intervals in steam, gas and hydro turbines. Rapid water separation and excellent air-release properties protect bearing films and hydraulic control circuits.\n\nMeets the requirements of major turbine OEMs and is suitable for shared lubricant/hydraulic systems on auxiliary equipment.",
    images: [45, 34, 13],
    status: ProductStatus.PUBLISHED,
    moq: "1 drum",
    packaging: "208 L drum",
    origin: "United Kingdom",
    specs: [
      ["ISO viscosity grade", "46"],
      ["Viscosity at 40°C", "46 cSt"],
      ["Viscosity index", "97"],
      ["Flash point", "220 °C"],
      ["Pour point", "-6 °C"],
      ["Oxidation stability (TOST)", "> 5,000 hours"],
    ],
    variations: [
      { size: "208 L", packaging: "Drum" },
      { size: "20 L", packaging: "Pail", lead: "3–5 working days" },
      { size: "1,000 L", packaging: "IBC", availability: Availability.BULK_ORDER, lead: "1–2 weeks" },
    ],
    datasheet: true,
  },
  {
    name: "BilgeKleen Industrial Degreaser 200L",
    slug: "bilgekleen-industrial-degreaser-200l",
    sku: "PG-CHM-BK200",
    category: "marine-offshore-maintenance",
    brand: "PASTECH Global",
    summary: "Water-based, low-VOC degreaser for engine rooms, decks and workshop floors.",
    description:
      "BilgeKleen lifts heavy grease and carbon deposits without chlorinated solvents. The water-based concentrate is safe on painted steel, aluminium and most elastomers, and rinses clean without leaving a slippery film.\n\nUse neat for engine-room floors and bilge wells, or dilute up to 1:20 for routine deck washing. Supplied with a manual transfer pump on request.",
    images: [14, 32, 47],
    availability: Availability.IN_STOCK,
    moq: "1 drum",
    packaging: "200 L drum",
    hazmatClass: "Non-hazardous",
    origin: "United Arab Emirates",
    specs: [
      ["Form", "Water-based concentrate"],
      ["pH (neat)", "9.0 – 10.0"],
      ["Dilution", "Up to 1:20"],
      ["Flash point", "None"],
      ["Biodegradability", "> 85 % (OECD 301)"],
      ["Shelf life", "36 months"],
    ],
    variations: [
      { size: "200 L", packaging: "Drum" },
      { size: "25 L", packaging: "Jerrycan" },
      { size: "1,000 L", packaging: "IBC", availability: Availability.BULK_ORDER, lead: "2 weeks" },
    ],
  },
  {
    name: "Seamless Carbon Steel Pipe Sch 80",
    slug: "seamless-carbon-steel-pipe-sch-80",
    sku: "PG-STL-SMLS80",
    category: "structural-steel-pipes",
    brand: "Tenaris",
    summary: "ASTM A106 Grade B seamless pipe for high-pressure process and utility lines.",
    description:
      "Hot-rolled seamless carbon steel pipe supplied with mill test certificates to EN 10204 3.1. Suitable for high-pressure steam, process and utility service across marine and industrial plants.\n\nCut-to-length and bevelling available against project schedules. Stocked in 6 m random lengths; 12 m lengths and custom spools quoted on request.",
    images: [36, 48, 54],
    availability: Availability.BULK_ORDER,
    moq: "6 lengths",
    packaging: "Bundled, end-capped",
    origin: "Italy",
    specs: [
      ["Standard", "ASTM A106 Grade B"],
      ["Schedule", "80"],
      ["Outer diameter", '2" – 12"'],
      ["Length", "6 m random"],
      ["Yield strength", "≥ 245 MPa"],
      ["Certificate", "EN 10204 3.1"],
    ],
    variations: [
      { size: '2" NB', packaging: "6 m length", lead: "1–2 weeks" },
      { size: '4" NB', packaging: "6 m length", lead: "1–2 weeks" },
      { size: '8" NB', packaging: "6 m length", availability: Availability.MADE_TO_ORDER, lead: "3 weeks" },
    ],
    datasheet: true,
  },
  {
    name: "Marine Safety PPE Kit",
    slug: "marine-safety-ppe-kit",
    sku: "PG-PPE-KIT-01",
    category: "ppe-marine-safety",
    brand: "PASTECH Global",
    summary: "Crew PPE bundle: helmet, gloves, goggles, ear defenders and hi-vis vest.",
    description:
      "A complete personal protective equipment kit assembled for new crew and visitors. Every item is EN-certified and packed in a labelled kit bag for simplified issue and audit tracking.\n\nKits can be customised by department — deck, engine room or galley — with sizes and additional items quoted per crew list.",
    images: [42],
    availability: Availability.IN_STOCK,
    featured: true,
    moq: "10 kits",
    packaging: "Kit bag",
    origin: "Assembled in UAE",
    specs: [
      ["Helmet", "EN 397, with chin strap"],
      ["Gloves", "EN 388 cut level C"],
      ["Eyewear", "EN 166 anti-fog"],
      ["Hearing", "EN 352 SNR 30 dB"],
      ["Hi-vis vest", "EN ISO 20471"],
      ["Kit bag", "600D polyester, labelled"],
    ],
    variations: [
      { size: "Standard", packaging: "Full kit" },
      { size: "Large / XL", packaging: "Full kit, larger gloves and vest", lead: "3–5 working days" },
    ],
  },
  {
    name: "Cylinder Lubricant 200L",
    slug: "marine-cylinder-lubricant-200l",
    sku: "PG-LUB-CYL200",
    category: "marine-offshore-maintenance",
    brand: "TotalEnergies",
    summary: "High-BN cylinder oil for slow-speed two-stroke engines burning high-sulphur fuel.",
    description:
      "A 70 BN cylinder lubricant designed to neutralise acidic combustion products in two-stroke crosshead engines. Strong detergency keeps piston crowns, ring grooves and exhaust ports clean.\n\nFeed-rate guidance is available for all major engine makers. Bulk deliveries to vessel or terminal can be arranged with 48-hour notice in the Gulf region.",
    images: [34, 51, 49],
    availability: Availability.BULK_ORDER,
    moq: "1 drum",
    packaging: "200 L drum",
    origin: "France",
    specs: [
      ["Base number", "70 mg KOH/g"],
      ["Viscosity at 100°C", "19.5 cSt"],
      ["SAE grade", "50"],
      ["Flash point", "> 220 °C"],
      ["Pour point", "-3 °C"],
      ["OEM approvals", "MAN, WinGD, Wärtsilä"],
    ],
    variations: [
      { size: "200 L", packaging: "Drum", lead: "2–3 working days" },
      { size: "1,000 L", packaging: "IBC", lead: "1 week" },
    ],
    datasheet: true,
  },
  {
    name: "Barrier Epoxy Primer 20L",
    slug: "barrier-epoxy-primer-20l",
    sku: "PG-COA-BEP-20",
    category: "protective-coatings-chemicals",
    brand: "SeaGuard Marine",
    summary: "High-build epoxy primer for steel and aluminium in immersion and splash-zone service.",
    description:
      "A surface-tolerant, high-build epoxy primer that provides a tough barrier against chloride ingress. It adheres well to prepared steel and aluminium and forms the base coat for the SeaGuard anti-fouling system.\n\nSuitable for ballast tanks, hulls, decks and structural steel. Mixing and induction instructions are supplied with each kit.",
    images: [17, 23, 18],
    moq: "2 kits",
    packaging: "20 L kit (Part A + B)",
    hazmatClass: "Class 3 — UN 1263",
    origin: "Netherlands",
    specs: [
      ["Type", "Two-component polyamide epoxy"],
      ["Volume solids", "72 %"],
      ["Recommended DFT", "125 – 200 µm"],
      ["Pot life at 25°C", "6 hours"],
      ["Surface preparation", "Sa 2½ / St 3"],
      ["Colours", "Grey, red oxide"],
    ],
    variations: [
      { size: "20 L kit", packaging: "Grey" },
      { size: "20 L kit", packaging: "Red oxide", availability: Availability.BULK_ORDER, lead: "1 week" },
    ],
  },
  {
    name: "Hydraulic Oil ISO VG 68 — 208L",
    slug: "hydraulic-oil-iso-vg-68-208l",
    sku: "PG-LUB-HO68-208",
    category: "industrial-automotive-lubricants",
    brand: "Castrol",
    summary: "Anti-wear hydraulic oil for deck cranes, winches and high-pressure plant systems.",
    description:
      "A zinc-based anti-wear hydraulic fluid formulated for vane, piston and gear pumps operating at high pressure. Excellent filterability and demulsibility keep systems clean and responsive in humid marine conditions.\n\nRecommended for deck machinery, hatch covers and industrial power packs where ISO VG 68 is specified.",
    images: [50, 45, 13],
    status: ProductStatus.DRAFT,
    moq: "1 drum",
    packaging: "208 L drum",
    origin: "Germany",
    specs: [
      ["ISO viscosity grade", "68"],
      ["Viscosity at 40°C", "68 cSt"],
      ["Viscosity index", "≥ 98"],
      ["Flash point", "> 210 °C"],
      ["Pour point", "-12 °C"],
      ["Filtration", "ISO 4406 18/16/13"],
    ],
    variations: [
      { size: "208 L", packaging: "Drum" },
      { size: "20 L", packaging: "Pail", lead: "3–5 working days" },
    ],
    datasheet: true,
  },
];

const staff = [
  {
    name: "Marcus Vance",
    email: OWNER_EMAIL,
    password: OWNER_PASSWORD,
    role: "super_admin" as const,
    jobTitle: "Managing Director & Owner",
    department: "Executive",
    phone: "+971 50 118 4402",
  },
  {
    name: "Elena Fischer",
    email: "elena@pastelglobal.com",
    password: STAFF_PASSWORD,
    role: "administrator" as const,
    jobTitle: "Operations Administrator",
    department: "Operations",
    phone: "+971 50 118 4403",
  },
  {
    name: "Priya Nair",
    email: "priya@pastelglobal.com",
    password: STAFF_PASSWORD,
    role: "product_manager" as const,
    jobTitle: "Product Manager",
    department: "Catalogue",
    phone: "+971 50 118 4404",
  },
  {
    name: "Rashid Al Marri",
    email: "rashid@pastelglobal.com",
    password: STAFF_PASSWORD,
    role: "sales_staff" as const,
    jobTitle: "Senior Sales Executive",
    department: "Sales",
    phone: "+971 50 118 4405",
  },
  {
    name: "Hannah Osei",
    email: "hannah@pastelglobal.com",
    password: STAFF_PASSWORD,
    role: "sales_staff" as const,
    jobTitle: "Sales Executive",
    department: "Sales",
    phone: "+971 50 118 4406",
  },
  {
    name: "Tomás Herrera",
    email: "tomas@pastelglobal.com",
    password: STAFF_PASSWORD,
    role: "content_editor" as const,
    jobTitle: "Content Editor",
    department: "Marketing",
    phone: "+971 50 118 4407",
  },
];

type SeedEnquiry = {
  reference: string;
  type?: EnquiryType;
  fullName: string;
  company: string;
  email: string;
  phone: string;
  productSlug?: string;
  quantity?: string;
  deliveryPort?: string;
  message: string;
  status: EnquiryStatus;
  sourcePage?: string;
  assignee?: string;
  days: number;
  notes?: { author: string; body: string; days: number }[];
};

const enquiries: SeedEnquiry[] = [
  {
    reference: "RFQ-2026-0041",
    fullName: "Anita Bhola",
    company: "Oceanic Ship Supply FZE",
    email: "anita@oceanicsupply.ae",
    phone: "+971 55 902 7731",
    productSlug: "mobilgrease-xhp-222",
    quantity: "12 pails",
    deliveryPort: "Jebel Ali, UAE",
    message:
      "We need 12 pails of Mobilgrease XHP 222 for a vessel at anchorage on 3 December. Please confirm stock and whether you can deliver alongside.",
    status: EnquiryStatus.NEW,
    sourcePage: "Product detail",
    days: 0,
  },
  {
    reference: "RFQ-2026-0040",
    fullName: "Johan de Vries",
    company: "Nordhaven Marine BV",
    email: "j.devries@nordhavenmarine.nl",
    phone: "+31 6 5521 9088",
    productSlug: "heavy-duty-mooring-shackle-55t",
    quantity: "8 units",
    deliveryPort: "Rotterdam",
    message:
      "Please quote 8 x 55 t bow shackles with safety pins and mill certificates. Delivery to Rotterdam before 20 December is critical.",
    status: EnquiryStatus.PENDING,
    assignee: "rashid@pastelglobal.com",
    sourcePage: "Product detail",
    days: 1,
    notes: [
      {
        author: "rashid@pastelglobal.com",
        body: "Stock confirmed: 10 units in Dubai, 8 can be released. Awaiting freight rate to Rotterdam for the quote.",
        days: 1,
      },
    ],
  },
  {
    reference: "RFQ-2026-0039",
    fullName: "Chen Wei",
    company: "Sinotrans Marine Services",
    email: "chen.wei@sinotransmarine.cn",
    phone: "+86 138 2277 6114",
    productSlug: "unitor-gamazyme-btc",
    quantity: "4 x 200 L",
    deliveryPort: "Singapore",
    message: "Bulk enquiry for Gamazyme BTC, 800 litres total. Please include shelf life and SDS in the quote.",
    status: EnquiryStatus.CONTACTED,
    assignee: "hannah@pastelglobal.com",
    sourcePage: "Catalogue",
    days: 2,
    notes: [
      { author: "hannah@pastelglobal.com", body: "Called Chen Wei — confirmed 4 drums, requested delivery to PSA Singapore by 15 Dec.", days: 1 },
    ],
  },
  {
    reference: "RFQ-2026-0038",
    fullName: "Fatima Al Suwaidi",
    company: "ADNOC Logistics & Services",
    email: "f.alsuwaidi@adnoc-ls.ae",
    phone: "+971 50 441 2290",
    productSlug: "turbine-oil-iso-vg-46",
    quantity: "6 drums",
    deliveryPort: "Zayed Port, Abu Dhabi",
    message:
      "Required for our turbine maintenance window: 6 x 208 L ISO VG 46 turbine oil. Please confirm OEM approvals and lead time.",
    status: EnquiryStatus.QUOTATION_SENT,
    assignee: "rashid@pastelglobal.com",
    sourcePage: "Request a quote",
    days: 4,
    notes: [
      { author: "rashid@pastelglobal.com", body: "Quotation QT-2026-0118 sent: 6 drums at USD 1,840 per drum, delivered Zayed Port, valid 14 days.", days: 3 },
    ],
  },
  {
    reference: "RFQ-2026-0037",
    fullName: "Peter Okonkwo",
    company: "Lagos Ports & Marine",
    email: "p.okonkwo@lagosportsmarine.ng",
    phone: "+234 803 119 4422",
    productSlug: "seaguard-epoxy-antifouling-20l",
    quantity: "30 kits",
    deliveryPort: "Lagos, Nigeria",
    message: "Tender for 30 x 20 L anti-fouling kits in dark blue. Please provide the technical data sheet and certification for tender submission.",
    status: EnquiryStatus.COMPLETED,
    assignee: "hannah@pastelglobal.com",
    sourcePage: "Catalogue",
    days: 9,
    notes: [
      { author: "hannah@pastelglobal.com", body: "Tender documentation submitted. Purchase order received and 30 kits shipped via DHL on 20 Nov.", days: 5 },
    ],
  },
  {
    reference: "RFQ-2026-0036",
    fullName: "Sofia Lindqvist",
    company: "Baltic Offshore AB",
    email: "sofia.lindqvist@baltioffshore.se",
    phone: "+46 70 882 1145",
    productSlug: "bilgekleen-industrial-degreaser-200l",
    quantity: "2 IBCs",
    deliveryPort: "Gothenburg",
    message: "Looking for pricing on 2 x 1,000 L IBCs of bilge degreaser for a platform support vessel.",
    status: EnquiryStatus.REJECTED,
    assignee: "rashid@pastelglobal.com",
    sourcePage: "Product detail",
    days: 14,
    notes: [
      { author: "rashid@pastelglobal.com", body: "Customer postponed the vessel dry-dock to Q2 and withdrew the enquiry.", days: 11 },
    ],
  },
  {
    reference: "RFQ-2026-0035",
    fullName: "Ahmed Bin Khalifa",
    company: "Gulf Star Trading",
    email: "ahmed@gulfstartrading.qa",
    phone: "+974 5512 9980",
    productSlug: "marine-safety-ppe-kit",
    quantity: "25 kits",
    deliveryPort: "Hamad Port, Qatar",
    message: "Need 25 PPE kits for a new crew intake. Sizes mixed, mostly large. Can you include a printed inventory list per kit?",
    status: EnquiryStatus.PENDING,
    sourcePage: "Catalogue",
    days: 1,
  },
  {
    reference: "RFQ-2026-0034",
    fullName: "Olivia Grant",
    company: "Grant Industrial Ltd",
    email: "o.grant@grantindustrial.co.uk",
    phone: "+44 7700 118 992",
    productSlug: "seamless-carbon-steel-pipe-sch-80",
    quantity: "24 lengths",
    deliveryPort: "Tilbury, UK",
    message: "Please quote 24 x 6 m lengths of 4-inch Sch 80 A106 pipe with 3.1 certificates.",
    status: EnquiryStatus.CONTACTED,
    assignee: "hannah@pastelglobal.com",
    sourcePage: "Request a quote",
    days: 2,
    notes: [{ author: "hannah@pastelglobal.com", body: "Clarified 24 lengths, 6 m, 4-inch. Awaiting mill allocation for delivery in January.", days: 2 }],
  },
  {
    reference: "MSG-2026-0006",
    type: EnquiryType.CONTACT,
    fullName: "Daniel Kim",
    company: "Pacific Drydock Services",
    email: "daniel.kim@pacificdrydock.kr",
    phone: "+82 10 2233 8871",
    message: "We would like to be added to your approved supplier list for marine chemicals. Who should we send our vendor pack to?",
    status: EnquiryStatus.NEW,
    sourcePage: "Contact",
    days: 2,
  },
  {
    reference: "MSG-2026-0005",
    type: EnquiryType.CONTACT,
    fullName: "Mariam Haddad",
    company: "Levant Marine Logistics",
    email: "mariam@levantmarine.com",
    phone: "+961 3 882 114",
    message: "Do you supply to Beirut? We need monthly deliveries of hydraulic oil and general greases.",
    status: EnquiryStatus.COMPLETED,
    assignee: "rashid@pastelglobal.com",
    sourcePage: "Contact",
    days: 12,
    notes: [{ author: "rashid@pastelglobal.com", body: "Introduced our Levant distributor and shared the monthly supply price list.", days: 10 }],
  },
];

async function main() {
  console.log("Seeding PASTECH Global Technical…");

  // Permissions -----------------------------------------------------------------
  for (const p of PERMISSIONS) {
    await prisma.permission.upsert({
      where: { key: p.key },
      update: { label: p.label, group: p.group },
      create: { key: p.key, label: p.label, group: p.group },
    });
  }

  // Roles and role permissions ---------------------------------------------------
  const roles: Record<string, { id: string }> = {};
  for (const [slug, def] of Object.entries(ROLE_DEFINITIONS)) {
    const role = await prisma.role.upsert({
      where: { slug },
      update: { name: def.name, description: def.description, rank: def.rank, isSystem: true },
      create: { slug, name: def.name, description: def.description, rank: def.rank, isSystem: true },
    });
    roles[slug] = role;
    await prisma.rolePermission.deleteMany({ where: { roleId: role.id } });
    const permissions = await prisma.permission.findMany({ where: { key: { in: [...def.permissions] } } });
    await prisma.rolePermission.createMany({
      data: permissions.map((permission) => ({ roleId: role.id, permissionId: permission.id })),
    });
  }

  // Staff ------------------------------------------------------------------------
  const users: Record<string, { id: string }> = {};
  for (const person of staff) {
    const passwordHash = await bcrypt.hash(person.password, 12);
    const user = await prisma.user.upsert({
      where: { email: person.email },
      update: {
        name: person.name,
        jobTitle: person.jobTitle,
        department: person.department,
        phone: person.phone,
        passwordHash,
        isActive: true,
      },
      create: {
        name: person.name,
        email: person.email,
        passwordHash,
        jobTitle: person.jobTitle,
        department: person.department,
        phone: person.phone,
      },
    });
    users[person.email] = user;
    await prisma.userRole.deleteMany({ where: { userId: user.id } });
    await prisma.userRole.create({ data: { userId: user.id, roleId: roles[person.role].id } });
  }
  const owner = users[OWNER_EMAIL];
  const priya = users["priya@pastelglobal.com"];

  // A per-user override example: content editor may publish products.
  const publishPermission = await prisma.permission.findUnique({ where: { key: "product:publish" } });
  if (publishPermission) {
    await prisma.userPermission.upsert({
      where: { userId_permissionId: { userId: users["tomas@pastelglobal.com"].id, permissionId: publishPermission.id } },
      update: { allowed: true },
      create: { userId: users["tomas@pastelglobal.com"].id, permissionId: publishPermission.id, allowed: true },
    });
  }

  // Company settings -------------------------------------------------------------
  await prisma.companySettings.upsert({
    where: { id: "singleton" },
    update: {},
    create: {
      id: "singleton",
      companyName: "PASTECH Global Technical Nig.",
      tagline: "Industrial, marine and oilfield supplies",
      email: "pastechglobaltechnicalnig@gmail.com",
      phone: "+234 903 503 5769",
      emergencyPhone: "+234 907 663 6693",
      address: "Block H, Shop No. 6, Building Material Line, Mile 3",
      city: "Port Harcourt",
      country: "Nigeria",
      linkedin: "https://m.facebook.com/Pastech8/",
      about:
        "PASTECH Global Technical Nig. supplies genuine industrial tools, fasteners, lubricants, chemicals, coatings, safety equipment and marine gear to oil and gas, marine, construction and manufacturing clients across Port Harcourt and Nigeria.",
      mission:
        "To make technical procurement reliable — the right specification, genuine materials and delivery that meets your site or vessel window.",
      vision:
        "To be the trusted supply partner for industrial, marine and oilfield teams across Nigeria.",
    },
  });

  // Categories -------------------------------------------------------------------
  const categoryIds: Record<string, string> = {};
  for (const category of categories) {
    const record = await prisma.category.upsert({
      where: { slug: category.slug },
      update: {
        name: category.name,
        description: category.description,
        imageUrl: img(category.image),
        sortOrder: category.sortOrder,
        isPublished: true,
      },
      create: {
        name: category.name,
        slug: category.slug,
        description: category.description,
        imageUrl: img(category.image),
        sortOrder: category.sortOrder,
      },
    });
    categoryIds[category.slug] = record.id;
  }

  // Products ---------------------------------------------------------------------
  const productIds: Record<string, string> = {};
  for (const [index, product] of products.entries()) {
    const status = product.status ?? ProductStatus.PUBLISHED;
    const record = await prisma.product.upsert({
      where: { slug: product.slug },
      update: {
        name: product.name,
        sku: product.sku,
        summary: product.summary,
        description: product.description,
        brand: product.brand,
        categoryId: categoryIds[product.category],
        status,
        availability: product.availability ?? Availability.IN_STOCK,
        moq: product.moq,
        packaging: product.packaging,
        hazmatClass: product.hazmatClass ?? null,
        origin: product.origin,
        featured: product.featured ?? false,
        sortOrder: index,
        publishedAt: status === ProductStatus.PUBLISHED ? daysAgo(30 - index) : null,
        datasheetUrl: product.datasheet ? `/datasheets/${product.slug}.txt` : null,
        updatedById: priya.id,
      },
      create: {
        name: product.name,
        slug: product.slug,
        sku: product.sku,
        summary: product.summary,
        description: product.description,
        brand: product.brand,
        categoryId: categoryIds[product.category],
        status,
        availability: product.availability ?? Availability.IN_STOCK,
        moq: product.moq,
        packaging: product.packaging,
        hazmatClass: product.hazmatClass ?? null,
        origin: product.origin,
        featured: product.featured ?? false,
        sortOrder: index,
        publishedAt: status === ProductStatus.PUBLISHED ? daysAgo(30 - index) : null,
        datasheetUrl: product.datasheet ? `/datasheets/${product.slug}.txt` : null,
        createdById: owner.id,
        updatedById: priya.id,
      },
    });
    productIds[product.slug] = record.id;

    await prisma.productImage.deleteMany({ where: { productId: record.id } });
    await prisma.productImage.createMany({
      data: product.images.map((image, imageIndex) => ({
        productId: record.id,
        url: img(image),
        alt: `${product.name} — view ${imageIndex + 1}`,
        sortOrder: imageIndex,
        isPrimary: imageIndex === 0,
      })),
    });
    await prisma.productSpecification.deleteMany({ where: { productId: record.id } });
    await prisma.productSpecification.createMany({
      data: product.specs.map(([label, value], specIndex) => ({
        productId: record.id,
        label,
        value,
        sortOrder: specIndex,
      })),
    });
    await prisma.productVariation.deleteMany({ where: { productId: record.id } });
    await prisma.productVariation.createMany({
      data: product.variations.map((variation, variationIndex) => ({
        productId: record.id,
        size: variation.size,
        packagingType: variation.packaging,
        availability: variation.availability ?? Availability.IN_STOCK,
        leadTime: variation.lead ?? "In stock — ships in 48 hours",
        sortOrder: variationIndex,
      })),
    });
  }

  // Enquiries --------------------------------------------------------------------
  // Demo enquiries are rebuilt on every seed so their history and notes stay consistent.
  await prisma.enquiry.deleteMany({ where: { reference: { in: enquiries.map((e) => e.reference) } } });
  for (const enquiry of enquiries) {
    const assignee = enquiry.assignee ? users[enquiry.assignee] : undefined;
    const created = daysAgo(enquiry.days, 3);
    const record = await prisma.enquiry.create({
      data: {
        reference: enquiry.reference,
        type: enquiry.type ?? EnquiryType.QUOTATION,
        fullName: enquiry.fullName,
        company: enquiry.company,
        email: enquiry.email,
        phone: enquiry.phone,
        productId: enquiry.productSlug ? productIds[enquiry.productSlug] : null,
        productName: enquiry.productSlug ? products.find((p) => p.slug === enquiry.productSlug)?.name : null,
        quantity: enquiry.quantity,
        deliveryPort: enquiry.deliveryPort,
        message: enquiry.message,
        status: enquiry.status,
        sourcePage: enquiry.sourcePage,
        assignedToId: assignee?.id ?? null,
        createdAt: created,
        history: {
          create: [{ status: EnquiryStatus.NEW, createdAt: created, note: "Enquiry received" }],
        },
        assignments: assignee
          ? { create: { userId: assignee.id, assignedById: owner.id, assignedAt: daysAgo(enquiry.days, 1) } }
          : undefined,
        notes: enquiry.notes
          ? {
              create: enquiry.notes.map((note) => ({
                authorId: users[note.author].id,
                body: note.body,
                createdAt: daysAgo(note.days, 2),
              })),
            }
          : undefined,
      },
    });
    if (enquiry.status !== EnquiryStatus.NEW) {
      await prisma.enquiryStatusHistory.create({
        data: {
          enquiryId: record.id,
          status: enquiry.status,
          changedById: assignee?.id ?? owner.id,
          note: `Status set to ${enquiry.status.toLowerCase().replaceAll("_", " ")}`,
          createdAt: daysAgo(Math.max(0, enquiry.days - 1), 1),
        },
      });
    }
  }

  // Activity log -----------------------------------------------------------------
  const logCount = await prisma.activityLog.count();
  if (logCount === 0) {
    await prisma.activityLog.createMany({
      data: [
        {
          userId: owner.id,
          action: "settings.updated",
          entityType: "CompanySettings",
          entityId: "singleton",
          summary: "Updated warehouse address and dispatch email",
          createdAt: daysAgo(0, 5),
        },
        {
          userId: priya.id,
          action: "product.published",
          entityType: "Product",
          entityId: productIds["seaguard-epoxy-antifouling-20l"],
          summary: "Published SeaGuard Epoxy Anti-Fouling 20L",
          createdAt: daysAgo(1, 2),
        },
        {
          userId: priya.id,
          action: "product.updated",
          entityType: "Product",
          entityId: productIds["mobilgrease-xhp-222"],
          summary: "Updated specifications for Mobilgrease XHP 222",
          createdAt: daysAgo(1, 4),
        },
        {
          userId: users["rashid@pastelglobal.com"].id,
          action: "enquiry.assigned",
          entityType: "Enquiry",
          summary: "Assigned RFQ-2026-0040 to Rashid Al Marri",
          createdAt: daysAgo(2, 1),
        },
        {
          userId: users["hannah@pastelglobal.com"].id,
          action: "enquiry.status_changed",
          entityType: "Enquiry",
          summary: "RFQ-2026-0039 moved to Contacted",
          createdAt: daysAgo(2, 3),
        },
        {
          userId: priya.id,
          action: "product.created",
          entityType: "Product",
          entityId: productIds["hydraulic-oil-iso-vg-68-208l"],
          summary: "Created draft Hydraulic Oil ISO VG 68 — 208L",
          createdAt: daysAgo(3, 5),
        },
        {
          userId: owner.id,
          action: "staff.created",
          entityType: "User",
          entityId: users["tomas@pastelglobal.com"].id,
          summary: "Added Tomás Herrera as Content Editor",
          createdAt: daysAgo(6, 2),
        },
        {
          userId: priya.id,
          action: "category.updated",
          entityType: "Category",
          summary: "Updated Rigging, Deck Gear & Hardware description",
          createdAt: daysAgo(8, 6),
        },
      ],
    });
  }

  console.log(`Seed complete: ${staff.length} staff, ${categories.length} categories, ${products.length} products, ${enquiries.length} enquiries.`);
  console.log(`Owner login: ${OWNER_EMAIL} / ${OWNER_PASSWORD}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
