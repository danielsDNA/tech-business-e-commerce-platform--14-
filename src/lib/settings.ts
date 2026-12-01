import { cache } from "react";
import { db } from "@/db";
import { siteSettings } from "@/db/schema";

export type Stat = { label: string; value: string; suffix?: string };
export type ContentBlock = { title: string; body: string };

export type SiteSettings = {
  brand: {
    name: string;
    fullName: string;
    subBrand: string;
    monogram: string;
    logoUrl: string;
    tagline: string;
    descriptor: string;
    email: string;
    phone: string;
    whatsapp: string;
    address: string;
    location: string;
    hours: string;
    mapUrl: string;
    currency: "UGX" | "USD";
    usdRate: number;
    showBothCurrencies: boolean;
    deliveryFee: number;
    freeDeliveryFrom: number;
    ownerName: string;
    ownerTitle: string;
  };
  social: {
    facebook: string;
    instagram: string;
    linkedin: string;
    github: string;
    x: string;
    youtube: string;
    tiktok: string;
  };
  theme: {
    template: "midnight" | "obsidian" | "aurora";
    defaultMode: "dark" | "light";
  };
  announcement: { enabled: boolean; text: string; href: string };
  hero: {
    eyebrow: string;
    headline: string;
    headlineAccent: string;
    subheadline: string;
    description: string;
    primaryCtaLabel: string;
    primaryCtaHref: string;
    secondaryCtaLabel: string;
    secondaryCtaHref: string;
    image: string;
    videoUrl: string;
    imageSecondary: string;
    portrait: string;
    portraitCaption: string;
    portraitNote: string;
    adBanner: {
      enabled: boolean;
      image: string;
      label: string;
      title: string;
      text: string;
      href: string;
      ctaLabel: string;
    };
    badgeTitle: string;
    badgeText: string;
    ticker: string;
  };
  home: {
    servicesEyebrow: string;
    servicesTitle: string;
    servicesIntro: string;
    projectsEyebrow: string;
    projectsTitle: string;
    projectsIntro: string;
    productsEyebrow: string;
    productsTitle: string;
    productsIntro: string;
    whyEyebrow: string;
    whyTitle: string;
    whyBody: string;
    whyImage: string;
    whyPoints: string[];
    whyCards: { title: string; body: string; href: string }[];
    processTitle: string;
    processSteps: ContentBlock[];
    testimonialsTitle: string;
    contactTitle: string;
    contactBody: string;
    stats: Stat[];
  };
  about: {
    eyebrow: string;
    title: string;
    intro: string;
    story: string[];
    image: string;
    mission: string;
    vision: string;
    values: ContentBlock[];
    capabilities: string[];
    experience: ContentBlock[];
    education: string[];
    certifications: string[];
    infoSkills: { label: string; value: number }[];
    hobbies: { label: string; icon: string }[];
  };
  seo: {
    title: string;
    description: string;
    keywords: string;
    siteUrl: string;
    ogImage: string;
    twitterHandle: string;
  };
  gallery: {
    eyebrow: string;
    title: string;
    intro: string;
    images: { url: string; caption: string }[];
  };
  email: {
    fromName: string;
    fromAddress: string;
    notifyAddress: string;
    sendOrderConfirmations: boolean;
    sendInquiryNotifications: boolean;
    footerNote: string;
  };
  chatbot: {
    enabled: boolean;
    title: string;
    subtitle: string;
    greeting: string;
    placeholder: string;
    fallback: string;
    whatsappLabel: string;
    quickReplies: string[];
  };
  commerce: {
    onlineCheckoutEnabled: boolean;
    whatsappOrdersEnabled: boolean;
    paymentMethods: {
      id: string;
      label: string;
      description: string;
      enabled: boolean;
      requiresProof: boolean;
    }[];
    checkoutNote: string;
  };
};

const DEFAULT_SETTINGS: SiteSettings = {
  brand: {
    name: "DanielsMrP",
    fullName: "DanielsMrP Tech-Knowledge",
    subBrand: "Tech-Knowledge",
    monogram: "DMP",
    logoUrl: "",
    tagline: "Technology, engineered with clarity.",
    descriptor: "IT infrastructure, software & smart security partner based in Uganda.",
    email: "hello@danielsmrp.com",
    phone: "+256 700 000 000",
    whatsapp: "+256 700 000 000",
    address: "Kampala, Uganda",
    location: "Kampala, Uganda · serving clients nationwide",
    hours: "Mon to Sat · 08:00 to 19:00 EAT",
    mapUrl: "https://maps.google.com/?q=Kampala,Uganda",
    currency: "UGX",
    usdRate: 3700,
    showBothCurrencies: false,
    deliveryFee: 20000,
    freeDeliveryFrom: 1000000,
    ownerName: "Daniel",
    ownerTitle: "Founder & Lead Technology Engineer",
  },
  social: {
    facebook: "",
    instagram: "",
    linkedin: "",
    github: "",
    x: "",
    youtube: "",
    tiktok: "",
  },
  theme: { template: "midnight", defaultMode: "dark" },
  announcement: {
    enabled: true,
    text: "New: MikroTik hotspot & WiFi installations now booking for this month.",
    href: "/services/mikrotik configuration hotspot systems",
  },
  hero: {
    eyebrow: "DanielsMrP · Tech-Knowledge",
    headline: "Digital foundations",
    headlineAccent: "built to perform.",
    subheadline: "Networking. Security. Software. Commerce.",
    description:
      "DanielsMrP designs, installs and maintains the technology that keeps businesses running · from MikroTik networks and CCTV systems to custom software, websites and a fully stocked IT store.",
    primaryCtaLabel: "Start a project",
    primaryCtaHref: "/contact",
    secondaryCtaLabel: "Explore the store",
    secondaryCtaHref: "/shop",
    image: "/brand/hero cinematic.jpg",
    videoUrl: "",
    imageSecondary: "https://images.pexels.com/photos/32698507/pexels photo-32698507.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=700&w=700",
    portrait: "/brand/portrait placeholder.jpg",
    portraitCaption: "DanielsMrP",
    portraitNote: "Founder & lead engineer",
    adBanner: {
      enabled: true,
      image: "/brand/ad banner sample.jpg",
      label: "This month",
      title: "MikroTik hotspot installs, 15% off labour",
      text: "Book a site survey before the end of the month and we will include the first year of remote support.",
      href: "/services/mikrotik configuration hotspot systems",
      ctaLabel: "See the offer",
    },
    badgeTitle: "95+ systems",
    badgeText: "Delivered across Uganda",
    ticker:
      "Networking · MikroTik · CCTV · Computer repair · Web development · Software · Databases · Branding · IT support",
  },
  home: {
    servicesEyebrow: "01 · Capabilities",
    servicesTitle: "Services that hold the whole stack together.",
    servicesIntro:
      "Infrastructure, software and support under one roof. Choose a service to see deliverables, timelines and pricing guidance.",
    projectsEyebrow: "02 · Selected work",
    projectsTitle: "Proof, not promises.",
    projectsIntro: "Recent deployments across hospitality, retail, education and enterprise environments.",
    productsEyebrow: "03 · Tech store",
    productsTitle: "Gear we trust, priced in UGX.",
    productsIntro: "Genuine networking, surveillance and computing equipment · delivered or installed by our team.",
    whyEyebrow: "04 · Why DanielsMrP",
    whyTitle: "A technical partner who answers the phone.",
    whyBody:
      "We combine field proven engineering with clear communication and honest pricing. You get documented deployments, tidy cabling and support that continues long after handover.",
    whyImage: "https://images.pexels.com/photos/38264265/pexels photo-38264265.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1200",
    whyPoints: [
      "Certified hands on engineering, not reseller guesswork",
      "Transparent quotations with no hidden extras",
      "Documented handover, labelling and network diagrams",
      "After sales support and maintenance plans",
    ],
    whyCards: [
      {
        title: "Fast, direct support",
        body: "Call or WhatsApp and reach the engineer doing the work. Maintenance clients get same day remote help during business hours.",
        href: "/contact",
      },
      {
        title: "Guidance you can act on",
        body: "We audit what you already own, explain the trade offs and quote the smallest reliable solution instead of upselling.",
        href: "/services/it consultation technical support",
      },
      {
        title: "Work that lasts",
        body: "Tidy racks, labelled cabling and documented configurations, so the next technician can pick up where we left off.",
        href: "/portfolio",
      },
    ],
    processTitle: "A calm, documented delivery process.",
    processSteps: [
      { title: "Discover", body: "We audit the site, understand constraints and agree measurable outcomes." },
      { title: "Design", body: "A right sized architecture and quote · no over specification, no surprises." },
      { title: "Deploy", body: "Professional installation, labelling and commissioning with minimal downtime." },
      { title: "Support", body: "Documentation, training and ongoing maintenance keep the system healthy." },
    ],
    testimonialsTitle: "What clients say after handover.",
    contactTitle: "Let's engineer your next upgrade.",
    contactBody:
      "Tell us what you are trying to solve. We reply within one business day with practical next steps · or reach us instantly on WhatsApp.",
    stats: [
      { label: "Projects delivered", value: "95", suffix: "+" },
      { label: "Systems maintained", value: "60", suffix: "+" },
      { label: "Product lines stocked", value: "40", suffix: "+" },
      { label: "Client satisfaction", value: "98", suffix: "%" },
    ],
  },
  about: {
    eyebrow: "About DanielsMrP",
    title: "Technology with a craftsman's discipline.",
    intro:
      "DanielsMrP Tech-Knowledge is a Ugandan technology studio and IT store. We plan, install and maintain networks, security systems and software for organisations that cannot afford downtime.",
    story: [
      "DanielsMrP started with a simple observation: many businesses buy technology without a plan, then spend years paying for that decision. We work the other way around · starting with the problem, designing the smallest reliable solution, and documenting it so anyone can maintain it later.",
      "Today we serve hotels, schools, retail chains, clinics and growing enterprises with networking, CCTV, software engineering and everyday IT support. Our equipment store supplies the same hardware standards we install in the field.",
      "Every engagement ends with handover documentation, labelled equipment and a clear support path. That is the difference between installing devices and building infrastructure.",
    ],
    image: "https://images.pexels.com/photos/5480781/pexels photo-5480781.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1200",
    mission:
      "To make dependable technology accessible to Ugandan businesses through honest engineering, clear documentation and responsive support.",
    vision:
      "To be the most trusted technology partner for growing organisations in East Africa · known for systems that simply work.",
    values: [
      { title: "Clarity", body: "Plain language quotations, documented designs and no hidden costs." },
      { title: "Craft", body: "Tidy racks, labelled cables and configurations we are proud to sign off." },
      { title: "Reliability", body: "Redundancy where it matters and support that responds when it counts." },
      { title: "Stewardship", body: "We recommend what you need · not what earns the biggest margin." },
    ],
    capabilities: [
      "Structured cabling & fibre termination",
      "MikroTik routing, hotspot & bandwidth management",
      "Ubiquiti / TP Link wireless deployments",
      "IP CCTV design, installation & remote viewing",
      "Next.js, React & TypeScript product engineering",
      "PostgreSQL schema design & performance tuning",
      "POS, school and inventory management systems",
      "Brand identity & print ready graphics",
      "Windows/Linux troubleshooting and recovery",
      "Network monitoring, backups & maintenance plans",
    ],
    experience: [
      {
        title: "Founder & Lead Engineer · DanielsMrP Tech-Knowledge",
        body: "Leading network, security and software deployments across Uganda.",
      },
      {
        title: "Field network engineer",
        body: "MikroTik radius/hotspot rollouts, site surveys and structured cabling for hospitality and education.",
      },
      {
        title: "Full stack developer",
        body: "Shipping business systems, dashboards and commerce platforms on modern JavaScript stacks.",
      },
    ],
    education: ["Bachelor's degree in Computer Science / Information Technology", "Advanced networking coursework"],
    certifications: [
      "MikroTik Certified Network Associate (MTCNA), practical track",
      "CCTV & IP surveillance installation training",
      "Responsive web development & database fundamentals",
    ],
    infoSkills: [
      { label: "Network engineering", value: 94 },
      { label: "CCTV & security systems", value: 88 },
      { label: "Web development", value: 90 },
      { label: "Database design", value: 82 },
      { label: "Graphics & branding", value: 76 },
    ],
    hobbies: [
      { label: "Training", icon: "training" },
      { label: "Reading", icon: "reading" },
      { label: "Tinkering", icon: "tinkering" },
      { label: "Community", icon: "community" },
    ],
  },
  seo: {
    title: "DanielsMrP Tech-Knowledge · Networking, CCTV, Software & IT Store in Uganda",
    description:
      "DanielsMrP Tech-Knowledge designs and installs MikroTik networks, CCTV systems and custom software, and sells genuine IT equipment in Uganda. Request a quote or shop online in UGX.",
    keywords:
      "MikroTik Uganda, CCTV installation Kampala, network installation, computer repair, web development Uganda, IT shop UGX",
    siteUrl: "https://danielsmrp.com",
    ogImage:
      "https://images.pexels.com/photos/37730212/pexels photo-37730212.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=630&w=1200",
    twitterHandle: "@danielsmrp",
  },
  gallery: {
    eyebrow: "Field work",
    title: "On site, where the work actually happens.",
    intro: "Racks, rooftops, cable trays and classrooms. A look at recent installations and the team behind them.",
    images: [
      { url: "https://images.pexels.com/photos/5050305/pexels photo-5050305.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=900&h=700", caption: "Structured cabling and rack build" },
      { url: "https://images.pexels.com/photos/5966513/pexels photo-5966513.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=900&h=700", caption: "IP camera commissioning" },
      { url: "https://images.pexels.com/photos/37730212/pexels photo-37730212.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=900&h=700", caption: "Server room power and UPS" },
      { url: "https://images.pexels.com/photos/38264265/pexels photo-38264265.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=900&h=700", caption: "Workbench diagnostics" },
      { url: "https://images.pexels.com/photos/32698413/pexels photo-32698413.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=900&h=700", caption: "Switch and patch panel termination" },
      { url: "https://images.pexels.com/photos/2881227/pexels photo-2881227.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=900&h=700", caption: "MikroTik configuration" },
    ],
  },
  email: {
    fromName: "DanielsMrP Tech-Knowledge",
    fromAddress: "onboarding@resend.dev",
    notifyAddress: "",
    sendOrderConfirmations: true,
    sendInquiryNotifications: true,
    footerNote: "DanielsMrP Tech-Knowledge · Kampala, Uganda",
  },
  chatbot: {
    enabled: true,
    title: "Ask DanielsMrP",
    subtitle: "Instant answers from our FAQ",
    greeting: "Hello. Ask me about our services, prices, delivery, training or how to place an order.",
    placeholder: "Type your question…",
    fallback:
      "I do not have that answer yet. Send it to us on WhatsApp or use the contact form and a person will reply within one business day.",
    whatsappLabel: "Ask on WhatsApp",
    quickReplies: ["What do you charge?", "Do you install CCTV?", "How do I order?", "Training courses"],
  },
  commerce: {
    onlineCheckoutEnabled: true,
    whatsappOrdersEnabled: true,
    checkoutNote:
      "Place your order, confirm it on WhatsApp, then upload a screenshot of your payment. Our team verifies it before dispatch. We never ask for your PIN.",
    paymentMethods: [
      { id: "whatsapp_confirm", label: "Confirm on WhatsApp", description: "Fastest route: place the order, then confirm and agree payment on WhatsApp.", enabled: true, requiresProof: true },
      { id: "mtn_momo", label: "MTN Mobile Money", description: "Send to the number we confirm, then upload your payment screenshot.", enabled: true, requiresProof: true },
      { id: "airtel_money", label: "Airtel Money", description: "Send to the number we confirm, then upload your payment screenshot.", enabled: true, requiresProof: true },
      { id: "bank_transfer", label: "Bank transfer", description: "Invoice and account details issued on confirmation. Upload the deposit slip.", enabled: true, requiresProof: true },
      { id: "cash_on_delivery", label: "Pay on delivery", description: "Cash or mobile money when your order arrives.", enabled: true, requiresProof: false },
      { id: "card_gateway", label: "Card / online gateway", description: "Enabled once Flutterwave or Pesapal keys are configured.", enabled: false, requiresProof: false },
    ],
  },
};

export type SettingsSection = keyof SiteSettings;
export const SETTINGS_DEFAULTS = DEFAULT_SETTINGS;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function deepMerge<T>(base: T, override: unknown): T {
  if (Array.isArray(base)) return (Array.isArray(override) ? override : base) as T;
  if (isPlainObject(base) && isPlainObject(override)) {
    const result: Record<string, unknown> = { ...base };
    for (const [key, value] of Object.entries(override)) {
      if (key in base) result[key] = deepMerge((base as Record<string, unknown>)[key], value);
    }
    return result as T;
  }
  return (override === undefined ? base : (override as T)) as T;
}

export const getSettings = cache(async (): Promise<SiteSettings> => {
  try {
    const rows = await db.select().from(siteSettings);
    let merged = DEFAULT_SETTINGS;
    for (const row of rows) {
      if (row.key in DEFAULT_SETTINGS) {
        merged = {
          ...merged,
          [row.key]: deepMerge(
            DEFAULT_SETTINGS[row.key as SettingsSection],
            row.value,
          ),
        };
      }
    }
    return merged;
  } catch {
    return DEFAULT_SETTINGS;
  }
});

export async function saveSettingSection(section: SettingsSection, value: unknown) {
  await db
    .insert(siteSettings)
    .values({ key: section, value })
    .onConflictDoUpdate({ target: siteSettings.key, set: { value, updatedAt: new Date() } });
}
