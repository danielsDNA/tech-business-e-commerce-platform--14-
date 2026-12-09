import { Resend } from "resend";
import { getSettings } from "@/lib/settings";
import { formatMoney } from "@/lib/money";
import { ORDER_STATUS_LABELS } from "@/lib/utils";

/**
 * Transactional email through Resend.
 *
 * Everything is best-effort: if RESEND_API_KEY is missing or the provider
 * rejects a message, the website flow (order creation, form submission) still
 * succeeds and the failure is logged. That keeps checkout working before the
 * owner finishes DNS setup.
 */
const apiKey = process.env.RESEND_API_KEY;
const resend = apiKey ? new Resend(apiKey) : null;

export type EmailResult = { sent: boolean; skipped?: string; error?: string };

function logEmailResults(context: string, results: PromiseSettledResult<EmailResult>[]) {
  results.forEach((result) => {
    if (result.status === "rejected") {
      console.error(`[email] ${context} failed:`, result.reason);
    } else if (!result.value.sent && result.value.skipped !== "disabled" && result.value.skipped !== "no-email" && result.value.skipped !== "no-customer-email") {
      console.error(`[email] ${context} was not sent:`, result.value.error ?? result.value.skipped ?? "unknown error");
    }
  });
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

type SendArgs = {
  to: string | string[];
  subject: string;
  html: string;
  replyTo?: string;
  tag?: string;
  attachments?: { filename: string; content: string }[];
};

async function send({ to, subject, html, replyTo, tag, attachments }: SendArgs): Promise<EmailResult> {
  const settings = await getSettings();
  const recipients = (Array.isArray(to) ? to : [to]).map((value) => value.trim()).filter((value) => value.includes("@"));
  if (!recipients.length) return { sent: false, skipped: "no-recipient" };
  if (!resend) return { sent: false, skipped: "missing RESEND_API_KEY" };

  const fromName = process.env.RESEND_FROM_NAME || settings.email.fromName;
  const fromAddress = process.env.RESEND_FROM_EMAIL || settings.email.fromAddress || "onboarding@resend.dev";

  try {
    const { error } = await resend.emails.send({
      from: `${fromName} <${fromAddress}>`,
      to: recipients,
      subject,
      html,
      replyTo: replyTo || settings.brand.email,
      tags: tag ? [{ name: "type", value: tag }] : undefined,
      attachments,
    });
    if (error) {
      console.error("[resend]", error.message);
      return { sent: false, error: error.message };
    }
    return { sent: true };
  } catch (error) {
    console.error("[resend]", error);
    return { sent: false, error: error instanceof Error ? error.message : "unknown error" };
  }
}

function shell(settings: Awaited<ReturnType<typeof getSettings>>, heading: string, body: string) {
  const brand = settings.brand;
  return `<!doctype html><html><body style="margin:0;background:#05070a;font-family:Inter,Arial,sans-serif;color:#e8edf5">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#05070a;padding:28px 12px">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#0d1117;border:1px solid #1f2937;border-radius:14px;overflow:hidden">
        <tr><td style="padding:22px 26px;border-bottom:1px solid #1f2937">
          <span style="display:inline-block;background:#e5242a;color:#fff;font-weight:700;font-size:12px;letter-spacing:2px;padding:6px 10px;border-radius:6px">${escapeHtml(brand.monogram || "DMP")}</span>
          <span style="margin-left:10px;font-size:14px;font-weight:600;color:#fff">${escapeHtml(brand.fullName)}</span>
          <div style="font-size:11px;color:#9aa7b8;margin-top:4px">${escapeHtml(brand.tagline)}</div>
        </td></tr>
        <tr><td style="padding:26px">
          <h1 style="margin:0 0 14px;font-size:20px;color:#fff">${escapeHtml(heading)}</h1>
          ${body}
        </td></tr>
        <tr><td style="padding:18px 26px;border-top:1px solid #1f2937;font-size:11px;color:#8b98a9">
          ${escapeHtml(settings.email.footerNote || brand.fullName)}<br/>
          <a href="${escapeHtml(settings.seo.siteUrl)}" style="color:#5ec8ff;text-decoration:none">${escapeHtml(settings.seo.siteUrl)}</a>
          &nbsp;·&nbsp; <a href="mailto:${escapeHtml(brand.email)}" style="color:#5ec8ff;text-decoration:none">${escapeHtml(brand.email)}</a>
          &nbsp;·&nbsp; ${escapeHtml(brand.phone)}
        </td></tr>
      </table>
    </td></tr>
  </table></body></html>`;
}

const p = (text: string) => `<p style="margin:0 0 12px;font-size:14px;line-height:1.65;color:#c3ccda">${text}</p>`;
const strong = (text: string) => `<strong style="color:#fff">${escapeHtml(text)}</strong>`;

/* ------------------------------------------------------------ order emails */

export async function sendOrderConfirmation(order: {
  reference: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  district: string;
  paymentMethod: string;
  total: number;
  subtotal: number;
  deliveryFee: number;
  items: { name: string; quantity: number; unitPrice: number; lineTotal: number }[];
  instructions?: string;
}) {
  const settings = await getSettings();
  if (!settings.email.sendOrderConfirmations) return { sent: false, skipped: "disabled" } as EmailResult;
  if (!order.email) return { sent: false, skipped: "no-customer-email" } as EmailResult;

  const rows = order.items
    .map(
      (item) =>
        `<tr><td style="padding:8px 0;border-bottom:1px solid #1f2937;font-size:13px;color:#c3ccda">${escapeHtml(item.name)} × ${item.quantity}</td>
         <td align="right" style="padding:8px 0;border-bottom:1px solid #1f2937;font-size:13px;color:#fff">${formatMoney(item.lineTotal, settings.brand)}</td></tr>`,
    )
    .join("");

  const body = `
    ${p(`Hello ${escapeHtml(order.customerName)}, we have received order ${strong(order.reference)} and our team is confirming stock now.`)}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:14px 0">${rows}
      <tr><td style="padding:10px 0 4px;font-size:12px;color:#9aa7b8">Subtotal</td><td align="right" style="padding:10px 0 4px;font-size:12px;color:#c3ccda">${formatMoney(order.subtotal, settings.brand)}</td></tr>
      <tr><td style="padding:2px 0;font-size:12px;color:#9aa7b8">Delivery</td><td align="right" style="padding:2px 0;font-size:12px;color:#c3ccda">${order.deliveryFee === 0 ? "Free" : formatMoney(order.deliveryFee, settings.brand)}</td></tr>
      <tr><td style="padding:6px 0;font-size:14px;color:#fff;font-weight:700">Total</td><td align="right" style="padding:6px 0;font-size:14px;color:#fff;font-weight:700">${formatMoney(order.total, settings.brand)}</td></tr>
    </table>
    ${p(`Delivering to ${strong(`${order.address}, ${order.district}`)} · ${escapeHtml(order.phone)}`)}
    ${p(`Payment method: ${escapeHtml(order.paymentMethod.replace(/_/g, " "))}. If you have already paid, reply with your payment screenshot so we can verify it.`)}
    ${p(`Track the order any time at ${escapeHtml(`${settings.seo.siteUrl}/track`)} using your reference and phone number.`)}
    ${order.instructions ? p(`Your instructions: ${escapeHtml(order.instructions)}`) : ""}
  `;

  return send({
    to: order.email,
    subject: `Order ${order.reference} received · ${settings.brand.name}`,
    html: shell(settings, "Order received", body),
    tag: "order-confirmation",
  });
}

export async function sendOrderNotificationToOwner(order: {
  reference: string;
  customerName: string;
  phone: string;
  email: string;
  total: number;
  district: string;
  paymentMethod: string;
  channel: string;
}) {
  const settings = await getSettings();
  const to = process.env.ORDERS_NOTIFY_EMAIL || settings.email.notifyAddress || settings.brand.email;
  const body = `
    ${p(`New order ${strong(order.reference)} from ${escapeHtml(order.customerName)}.`)}
    ${p(`Total ${strong(formatMoney(order.total, settings.brand))} · ${escapeHtml(order.paymentMethod.replace(/_/g, " "))} · via ${escapeHtml(order.channel)}`)}
    ${p(`${escapeHtml(order.phone)}${order.email ? ` · ${escapeHtml(order.email)}` : ""} · ${escapeHtml(order.district)}`)}
    <p style="margin:16px 0 0"><a href="${escapeHtml(`${settings.seo.siteUrl}/control-room/orders`)}" style="display:inline-block;background:#e5242a;color:#fff;text-decoration:none;padding:10px 16px;border-radius:8px;font-size:13px;font-weight:600">Open in control room</a></p>
  `;
  return send({
    to,
    subject: `New order ${order.reference} · ${formatMoney(order.total, settings.brand)}`,
    html: shell(settings, "New order", body),
    replyTo: order.email || undefined,
    tag: "order-owner-alert",
  });
}

export async function sendOrderStatusEmail(order: { reference: string; customerName: string; email: string; status: string }) {
  const settings = await getSettings();
  if (!settings.email.sendOrderConfirmations || !order.email) return { sent: false, skipped: "no-email" } as EmailResult;
  const label = ORDER_STATUS_LABELS[order.status] ?? order.status;
  const body = `
    ${p(`Hello ${escapeHtml(order.customerName)}, your order ${strong(order.reference)} is now ${strong(label)}.`)}
    ${p(`You can follow every update at ${escapeHtml(`${settings.seo.siteUrl}/track`)}.`)}
  `;
  return send({
    to: order.email,
    subject: `Order ${order.reference}: ${label}`,
    html: shell(settings, "Order update", body),
    tag: "order-status",
  });
}

/* ---------------------------------------------------------- inquiry emails */

export async function sendInquiryNotification(message: {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}) {
  const settings = await getSettings();
  if (!settings.email.sendInquiryNotifications) return { sent: false, skipped: "disabled" } as EmailResult;
  const to = process.env.INQUIRY_NOTIFY_EMAIL || settings.email.notifyAddress || settings.brand.email;
  const body = `
    ${p(`New website inquiry from ${strong(message.name)}.`)}
    ${p(`${escapeHtml(message.email)} · ${escapeHtml(message.phone || "no phone")}`)}
    ${p(`Subject: ${strong(message.subject)}`)}
    ${p(escapeHtml(message.message).replace(/\n/g, "<br/>"))}
  `;
  return send({
    to,
    subject: `Website inquiry: ${message.subject}`,
    html: shell(settings, "New inquiry", body),
    replyTo: message.email || undefined,
    tag: "inquiry",
  });
}

export async function sendInquiryAcknowledgement(message: { name: string; email: string; subject: string }) {
  const settings = await getSettings();
  if (!settings.email.sendInquiryNotifications || !message.email) return { sent: false, skipped: "no-email" } as EmailResult;
  const body = `
    ${p(`Hello ${escapeHtml(message.name)}, thank you for contacting ${strong(settings.brand.fullName)}.`)}
    ${p(`We received your message about ${strong(message.subject)} and will reply within one business day.`)}
    ${p(`If it is urgent, WhatsApp us on ${escapeHtml(settings.brand.phone)}.`)}
  `;
  return send({
    to: message.email,
    subject: `We received your message · ${settings.brand.name}`,
    html: shell(settings, "Thanks for reaching out", body),
    tag: "inquiry-received",
  });
}

export async function sendServiceRequestEmails(request: {
  name: string;
  email: string;
  phone: string;
  location: string;
  budget: string;
  description: string;
}) {
  const settings = await getSettings();
  const to = process.env.REQUESTS_NOTIFY_EMAIL || settings.email.notifyAddress || settings.brand.email;
  const notification = send({
    to,
    subject: `New service request · ${request.name}`,
    html: shell(settings, "New service request", `
      ${p(`A service request was submitted by ${strong(request.name)}.`)}
      ${p(`${escapeHtml(request.phone)}${request.email ? ` · ${escapeHtml(request.email)}` : ""} · ${escapeHtml(request.location || "Location not provided")}`)}
      ${p(`Budget: ${escapeHtml(request.budget || "Not specified")}`)}
      ${p(escapeHtml(request.description).replace(/\n/g, "<br/>"))}
      <p style="margin:16px 0 0"><a href="${escapeHtml(`${settings.seo.siteUrl}/control-room/service-requests`)}" style="display:inline-block;background:#e5242a;color:#fff;text-decoration:none;padding:10px 16px;border-radius:8px;font-size:13px;font-weight:600">Open service requests</a></p>
    `),
    replyTo: request.email || undefined,
    tag: "service-request-owner-alert",
  });
  const acknowledgement = request.email
    ? send({
        to: request.email,
        subject: `We received your service request · ${settings.brand.name}`,
        html: shell(settings, "Request received", `
          ${p(`Hello ${escapeHtml(request.name)}, we received your service request and our team will review the details shortly.`)}
          ${p(`We will contact you using ${escapeHtml(request.phone)}${request.location ? ` about your request in ${escapeHtml(request.location)}` : ""}.`)}
          ${p(`If you need to add details, reply to this email or contact ${escapeHtml(settings.brand.phone)}.`)}
        `),
        tag: "service-request-received",
      })
    : Promise.resolve({ sent: false, skipped: "no-customer-email" } as EmailResult);
  const results = await Promise.allSettled([notification, acknowledgement]);
  logEmailResults("Service request notice", results);
  return results;
}

export async function sendTrainingRegistrationEmails(registration: {
  name: string;
  email: string;
  phone: string;
  courseTitle: string;
  mode: string;
}) {
  const settings = await getSettings();
  const to = process.env.TRAINING_NOTIFY_EMAIL || settings.email.notifyAddress || settings.brand.email;
  const notification = send({
    to,
    subject: `New training registration · ${registration.name}`,
    html: shell(settings, "New training registration", `
      ${p(`${strong(registration.name)} registered interest in ${strong(registration.courseTitle || "a training programme")}.`)}
      ${p(`${escapeHtml(registration.phone)}${registration.email ? ` · ${escapeHtml(registration.email)}` : ""} · ${escapeHtml(registration.mode)}`)}
      <p style="margin:16px 0 0"><a href="${escapeHtml(`${settings.seo.siteUrl}/control-room/training-registrations`)}" style="display:inline-block;background:#e5242a;color:#fff;text-decoration:none;padding:10px 16px;border-radius:8px;font-size:13px;font-weight:600">Open registrations</a></p>
    `),
    replyTo: registration.email || undefined,
    tag: "training-registration-owner-alert",
  });
  const acknowledgement = registration.email
    ? send({
        to: registration.email,
        subject: `Training registration received · ${settings.brand.name}`,
        html: shell(settings, "Registration received", `
          ${p(`Hello ${escapeHtml(registration.name)}, we received your registration interest for ${strong(registration.courseTitle || "our training programme")}.`)}
          ${p(`Our team will contact you at ${escapeHtml(registration.phone)} with the next steps for ${escapeHtml(registration.mode)} training.`)}
        `),
        tag: "training-registration-received",
      })
    : Promise.resolve({ sent: false, skipped: "no-customer-email" } as EmailResult);
  const results = await Promise.allSettled([notification, acknowledgement]);
  logEmailResults("Training registration notice", results);
  return results;
}

export async function sendCustomerReply(reply: {
  to: string;
  name: string;
  subject: string;
  body: string;
}) {
  const settings = await getSettings();
  return send({
    to: reply.to,
    subject: reply.subject,
    html: shell(settings, reply.subject, `
      ${p(`Hello ${escapeHtml(reply.name)},`)}
      ${p(escapeHtml(reply.body).replace(/\n/g, "<br/>"))}
      ${p(`Regards,<br/>${escapeHtml(settings.brand.fullName)}`)}
    `),
    tag: "customer-reply",
  });
}

export async function sendQuotationEmail(quote: {
  reference: string;
  clientName: string;
  clientEmail: string;
  total: number;
  validUntil: string | null;
  pdfBase64: string;
}) {
  const settings = await getSettings();
  return send({
    to: quote.clientEmail,
    subject: `Quotation ${quote.reference} · ${settings.brand.name}`,
    html: shell(settings, `Quotation ${quote.reference}`, `
      ${p(`Hello ${escapeHtml(quote.clientName)}, please find your quotation attached as a PDF.`)}
      ${p(`The total quoted amount is ${strong(formatMoney(quote.total, settings.brand))}${quote.validUntil ? `, valid until ${escapeHtml(quote.validUntil)}` : ""}.`)}
      ${p(`Reply to this email if you have any questions or would like to discuss adjustments.`)}
    `),
    attachments: [{ filename: `${quote.reference}.pdf`, content: quote.pdfBase64 }],
    tag: "quotation",
  });
}

export async function sendSubscriberCampaignEmail(campaign: {
  subject: string;
  previewText: string;
  content: {
    title: string;
    subtitle: string;
    body: string;
    footer: string;
    ctaLabel: string;
    backgroundColor: string;
    textColor: string;
    accentColor: string;
    logoUrl: string;
  };
  ctaUrl: string;
  recipient: string;
  unsubscribeToken: string;
}) {
  const settings = await getSettings();
  const siteUrl = settings.seo.siteUrl.replace(/\/+$/, "");
  const unsubscribeUrl = `${siteUrl}/api/subscribe/unsubscribe?token=${encodeURIComponent(campaign.unsubscribeToken)}`;
  const logo = campaign.content.logoUrl
    ? `<img src="${escapeHtml(campaign.content.logoUrl)}" alt="" style="max-width:160px;max-height:60px;object-fit:contain;margin-bottom:18px"/>`
    : "";
  const cta = campaign.content.ctaLabel && campaign.ctaUrl
    ? `<p style="margin:22px 0"><a href="${escapeHtml(campaign.ctaUrl)}" style="display:inline-block;background:${campaign.content.accentColor};color:#fff;text-decoration:none;padding:12px 20px;border-radius:6px;font-weight:700">${escapeHtml(campaign.content.ctaLabel)}</a></p>`
    : "";
  return send({
    to: campaign.recipient,
    subject: campaign.subject,
    html: `<!doctype html><html><body style="margin:0;background:#f0f2f5;font-family:Arial,sans-serif;color:${campaign.content.textColor}">
      <div style="display:none;max-height:0;overflow:hidden">${escapeHtml(campaign.previewText)}</div>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f0f2f5;padding:32px 12px">
        <tr><td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;border-radius:12px;overflow:hidden;background:${campaign.content.backgroundColor}">
            <tr><td style="padding:42px 38px">
              ${logo}
              <p style="margin:0 0 12px;color:${campaign.content.accentColor};font-size:11px;letter-spacing:2px;text-transform:uppercase">${escapeHtml(settings.brand.name)}</p>
              <h1 style="margin:0 0 14px;font-size:30px;line-height:1.2;color:${campaign.content.textColor}">${escapeHtml(campaign.content.title)}</h1>
              <p style="margin:0 0 24px;font-size:16px;line-height:1.6;opacity:.8">${escapeHtml(campaign.content.subtitle)}</p>
              <div style="font-size:15px;line-height:1.8;white-space:pre-wrap">${escapeHtml(campaign.content.body)}</div>
              ${cta}
              <p style="margin:32px 0 0;padding-top:20px;border-top:1px solid #d5d9de;font-size:12px;line-height:1.7;opacity:.75">${escapeHtml(campaign.content.footer)}</p>
            </td></tr>
            <tr><td style="padding:18px 38px;border-top:1px solid #d5d9de;font-size:11px;opacity:.7">
              ${escapeHtml(settings.brand.fullName)} · ${escapeHtml(settings.brand.email)}<br/>
              <a href="${escapeHtml(unsubscribeUrl)}" style="color:${campaign.content.accentColor}">Unsubscribe from these emails</a>
            </td></tr>
          </table>
        </td></tr>
      </table>
    </body></html>`,
    replyTo: settings.brand.email,
    tag: "subscriber-campaign",
  });
}

/* ------------------------------------------------------------- subscribers */

export async function sendSubscriptionWelcome(email: string, source = "website", unsubscribeToken = "") {
  const settings = await getSettings();
  const unsubscribeUrl = unsubscribeToken
    ? `${settings.seo.siteUrl.replace(/\/+$/, "")}/api/subscribe/unsubscribe?token=${encodeURIComponent(unsubscribeToken)}`
    : "";
  const body = `
    ${p(`You are on the list. We will send occasional notes about new equipment, training intakes and maintenance tips.`)}
    ${p(`You can unsubscribe from marketing emails any time using this link: ${unsubscribeUrl ? `<a href="${escapeHtml(unsubscribeUrl)}" style="color:#5ec8ff">unsubscribe</a>` : "reply to this email"}.`)}
    ${p(`Need something sooner? WhatsApp ${escapeHtml(settings.brand.phone)} or browse the store at ${escapeHtml(`${settings.seo.siteUrl}/shop`)}.`)}
  `;
  return send({
    to: email,
    subject: `You are subscribed · ${settings.brand.name}`,
    html: shell(settings, "Subscription confirmed", body),
    tag: `subscribe-${source}`,
  });
}

export function emailConfigured() {
  return Boolean(apiKey);
}
