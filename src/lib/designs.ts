import { z } from "zod";

export const DESIGN_TYPES = ["quote", "certificate", "campaign"] as const;
export type DesignType = (typeof DESIGN_TYPES)[number];

export const DESIGN_THEMES = [
  { id: "elegant-minimal", name: "Elegant Minimal" },
  { id: "modern-corporate", name: "Modern Corporate" },
  { id: "luxury-creative", name: "Luxury Creative" },
] as const;
export type DesignTheme = (typeof DESIGN_THEMES)[number]["id"];

export const designConfigSchema = z.object({
  title: z.string().trim().min(1).max(120),
  subtitle: z.string().trim().max(200),
  body: z.string().trim().max(1200),
  footer: z.string().trim().max(300),
  ctaLabel: z.string().trim().max(80),
  fontFamily: z.enum(["Arial", "Georgia", "Trebuchet MS", "Times New Roman"]),
  backgroundColor: z.string().regex(/^#[0-9a-f]{6}$/i),
  textColor: z.string().regex(/^#[0-9a-f]{6}$/i),
  accentColor: z.string().regex(/^#[0-9a-f]{6}$/i),
  borderColor: z.string().regex(/^#[0-9a-f]{6}$/i),
  borderStyle: z.enum(["solid", "double", "dashed"]),
  layout: z.enum(["centered", "split", "framed"]),
  logoUrl: z.string().trim().max(500),
  backgroundImage: z.string().trim().max(1000),
});

export type DesignConfig = z.infer<typeof designConfigSchema>;

const THEME_STYLES: Record<DesignTheme, Pick<
  DesignConfig,
  "fontFamily" | "backgroundColor" | "textColor" | "accentColor" | "borderColor" | "borderStyle" | "layout"
>> = {
  "elegant-minimal": {
    fontFamily: "Georgia",
    backgroundColor: "#ffffff",
    textColor: "#272522",
    accentColor: "#a77a31",
    borderColor: "#decda9",
    borderStyle: "double",
    layout: "centered",
  },
  "modern-corporate": {
    fontFamily: "Arial",
    backgroundColor: "#f7f9fc",
    textColor: "#1d2b3c",
    accentColor: "#1766aa",
    borderColor: "#cfdae6",
    borderStyle: "solid",
    layout: "split",
  },
  "luxury-creative": {
    fontFamily: "Georgia",
    backgroundColor: "#19151f",
    textColor: "#f8f1e4",
    accentColor: "#d1ad70",
    borderColor: "#a78956",
    borderStyle: "double",
    layout: "framed",
  },
};

const COPY: Record<DesignType, Pick<DesignConfig, "title" | "subtitle" | "body" | "footer" | "ctaLabel">> = {
  quote: {
    title: "Quotation",
    subtitle: "A clear plan, carefully prepared for you.",
    body: "Review the proposed work, investment, and terms below.",
    footer: "Thank you for considering our team.",
    ctaLabel: "Accept quotation",
  },
  certificate: {
    title: "Certificate of Achievement",
    subtitle: "This certificate is proudly presented to",
    body: "For successfully completing the learning programme.",
    footer: "Awarded in recognition of your effort and achievement.",
    ctaLabel: "",
  },
  campaign: {
    title: "A note from our team",
    subtitle: "Useful updates, selected for you.",
    body: "Share a helpful update, new service, or offer with your subscribers.",
    footer: "You are receiving this because you subscribed to our updates.",
    ctaLabel: "Learn more",
  },
};

export function defaultDesign(type: DesignType, theme: DesignTheme): DesignConfig {
  return designConfigSchema.parse({
    ...COPY[type],
    ...THEME_STYLES[theme],
    logoUrl: "",
    backgroundImage: "",
  });
}

export function isDesignType(value: string): value is DesignType {
  return (DESIGN_TYPES as readonly string[]).includes(value);
}

export function isDesignTheme(value: string): value is DesignTheme {
  return DESIGN_THEMES.some((theme) => theme.id === value);
}
