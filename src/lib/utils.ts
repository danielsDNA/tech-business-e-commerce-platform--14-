export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function formatUGX(amount: number | null | undefined) {
  const value = Number(amount ?? 0);
  return `UGX ${new Intl.NumberFormat("en-UG", { maximumFractionDigits: 0 }).format(value)}`;
}

export function effectivePrice(product: { price: number; discountPrice?: number | null }) {
  if (product.discountPrice && product.discountPrice > 0 && product.discountPrice < product.price) {
    return product.discountPrice;
  }
  return product.price;
}

export function discountPercent(product: { price: number; discountPrice?: number | null }) {
  const price = effectivePrice(product);
  if (price >= product.price || product.price <= 0) return 0;
  return Math.round(((product.price - price) / product.price) * 100);
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "")
    .slice(0, 90);
}

export function formatDate(value: string | Date | null | undefined) {
  if (!value) return "Not set";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "Not set";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatDateTime(value: string | Date | null | undefined) {
  if (!value) return "Not set";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "Not set";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "ready_for_delivery",
  "completed",
  "cancelled",
  "payment_failed",
  "refunded",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  processing: "Processing",
  ready_for_delivery: "Ready for delivery",
  completed: "Completed",
  cancelled: "Cancelled",
  payment_failed: "Payment failed",
  refunded: "Refunded",
  new: "New",
  contacted: "Contacted",
  quoted: "Quoted",
  won: "Won",
  closed: "Closed",
  unpaid: "Unpaid",
  paid: "Paid",
  partially_paid: "Partially paid",
};

export function orderStatusTone(status: string) {
  switch (status) {
    case "completed":
    case "paid":
    case "won":
      return "success";
    case "cancelled":
    case "payment_failed":
    case "refunded":
      return "danger";
    case "processing":
    case "ready_for_delivery":
    case "confirmed":
    case "quoted":
      return "info";
    default:
      return "neutral";
  }
}

export function parseList(input: FormDataEntryValue | null | undefined): string[] {
  if (typeof input !== "string" || !input.trim()) return [];
  return input
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function toInt(input: FormDataEntryValue | null | undefined, fallback = 0) {
  const parsed = Number.parseInt(String(input ?? ""), 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function toBool(input: FormDataEntryValue | null | undefined) {
  return input === "on" || input === "true" || input === "1";
}

export function whatsappLink(number: string, message: string) {
  const digits = (number || "").replace(/[^0-9]/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function generateOrderReference() {
  const stamp = Date.now().toString(36).toUpperCase().slice(-6);
  const random = Math.random().toString(36).toUpperCase().slice(2, 6);
  return `DMP-${stamp}${random}`;
}
