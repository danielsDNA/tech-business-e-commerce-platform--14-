"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  categories,
  customers,
  customerReplies,
  messages,
  orderItems,
  orderStatusHistory,
  orders,
  productImages,
  products,
  projectImages,
  projects,
  serviceRequests,
  services,
  siteSettings,
  faqs,
  termsSections,
  testimonials,
  trainingCourses,
  trainingRegistrations,
  trainingCertificates,
  designTemplates,
  quotes,
  emailCampaigns,
} from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { saveSettingSection, type SiteSettings } from "@/lib/settings";
import { parseList, slugify } from "@/lib/utils";
import { defaultDesign, designConfigSchema, isDesignTheme, isDesignType } from "@/lib/designs";
import { sendCustomerReply, sendOrderStatusEmail } from "@/lib/email";
import { z } from "zod";

/* ------------------------------------------------------------------ utils */

const galleryImagesSchema = z.array(z.object({
  url: z.string().trim().max(1000),
  caption: z.string().trim().max(300),
})).max(100);

function str(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}
function num(formData: FormData, key: string): number | null {
  const raw = str(formData, key);
  if (!raw) return null;
  const value = Number.parseInt(raw, 10);
  return Number.isFinite(value) ? value : null;
}
function int(formData: FormData, key: string, fallback = 0) {
  return num(formData, key) ?? fallback;
}
function bool(formData: FormData, key: string) {
  return formData.get(key) === "on" || formData.get(key) === "true";
}
function uuid(formData: FormData, key: string): string | null {
  const value = str(formData, key);
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value) ? value : null;
}
function dateValue(formData: FormData, key: string): string | null {
  const value = str(formData, key);
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null;
}
function lines(formData: FormData, key: string) {
  return parseList(str(formData, key));
}
function pairs(formData: FormData, key: string) {
  return lines(formData, key)
    .map((line) => {
      const [title, ...rest] = line.split("|");
      return { title: (title ?? "").trim(), body: rest.join("|").trim() };
    })
    .filter((pair) => pair.title || pair.body);
}
function isRedirectError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const message = "message" in error ? String((error as { message?: unknown }).message ?? "") : "";
  const digest = "digest" in error ? String((error as { digest?: unknown }).digest ?? "") : "";
  return message.includes("NEXT_REDIRECT") || digest.startsWith("NEXT_REDIRECT");
}

function fail(path: string, message: string): never {
  redirect(`${path}?error=${encodeURIComponent(message)}`);
}

/* ------------------------------------------------------------- save/delete */

export async function saveResourceAction(formData: FormData) {
  await requireAdmin();
  const resource = str(formData, "resource");
  const id = uuid(formData, "id");
  const back = `/control-room/${resource}`;
  let savedId = id;

  try {
    switch (resource) {
      case "products": {
        const name = str(formData, "name");
        if (!name || !str(formData, "sku")) fail(back, "Name and SKU are required.");
        const price = int(formData, "price");
        const discount = num(formData, "discountPrice");
        const values = {
          name,
          slug: str(formData, "slug") || slugify(name),
          sku: str(formData, "sku"),
          categoryId: uuid(formData, "categoryId"),
          shortDescription: str(formData, "shortDescription"),
          description: str(formData, "description"),
          price,
          discountPrice: discount && discount > 0 && discount < price ? discount : null,
          stock: int(formData, "stock"),
          imageUrl: str(formData, "imageUrl"),
          features: lines(formData, "features"),
          isFeatured: bool(formData, "isFeatured"),
          isPublished: bool(formData, "isPublished"),
          updatedAt: new Date(),
        };
        const result = id
          ? await db.update(products).set(values).where(eq(products.id, id)).returning({ id: products.id })
          : await db.insert(products).values(values).returning({ id: products.id });
        savedId = result[0]?.id ?? null;
        if (savedId) {
          await db.delete(productImages).where(eq(productImages.productId, savedId));
          const gallery = lines(formData, "gallery");
          if (gallery.length) {
            await db.insert(productImages).values(
              gallery.map((url, index) => ({ productId: savedId as string, url, alt: name, sortOrder: index })),
            );
          }
          await db.update(products).set({ imageUrl: str(formData, "imageUrl") }).where(eq(products.id, savedId));
        }
        break;
      }
      case "categories": {
        const name = str(formData, "name");
        if (!name) fail(back, "Category name is required.");
        const values = {
          name,
          slug: str(formData, "slug") || slugify(name),
          description: str(formData, "description"),
          imageUrl: str(formData, "imageUrl"),
          sortOrder: int(formData, "sortOrder"),
          isActive: bool(formData, "isActive"),
          updatedAt: new Date(),
        };
        const result = id
          ? await db.update(categories).set(values).where(eq(categories.id, id)).returning({ id: categories.id })
          : await db.insert(categories).values(values).returning({ id: categories.id });
        savedId = result[0]?.id ?? null;
        break;
      }
      case "services": {
        const title = str(formData, "title");
        if (!title) fail(back, "Service title is required.");
        const values = {
          title,
          slug: str(formData, "slug") || slugify(title),
          excerpt: str(formData, "excerpt"),
          description: str(formData, "description"),
          imageUrl: str(formData, "imageUrl"),
          startingPrice: num(formData, "startingPrice"),
          priceMax: num(formData, "priceMax"),
          benefits: lines(formData, "benefits"),
          deliverables: lines(formData, "deliverables"),
          sortOrder: int(formData, "sortOrder"),
          isFeatured: bool(formData, "isFeatured"),
          isPublished: bool(formData, "isPublished"),
          updatedAt: new Date(),
        };
        const result = id
          ? await db.update(services).set(values).where(eq(services.id, id)).returning({ id: services.id })
          : await db.insert(services).values(values).returning({ id: services.id });
        savedId = result[0]?.id ?? null;
        break;
      }
      case "projects": {
        const title = str(formData, "title");
        if (!title) fail(back, "Project title is required.");
        const values = {
          title,
          slug: str(formData, "slug") || slugify(title),
          category: str(formData, "category") || "Technology",
          client: str(formData, "client"),
          location: str(formData, "location"),
          completedAt: dateValue(formData, "completedAt"),
          coverImage: str(formData, "coverImage"),
          summary: str(formData, "summary"),
          description: str(formData, "description"),
          challenges: str(formData, "challenges"),
          solutions: str(formData, "solutions"),
          technologies: lines(formData, "technologies"),
          sortOrder: int(formData, "sortOrder"),
          isFeatured: bool(formData, "isFeatured"),
          isPublished: bool(formData, "isPublished"),
          updatedAt: new Date(),
        };
        const result = id
          ? await db.update(projects).set(values).where(eq(projects.id, id)).returning({ id: projects.id })
          : await db.insert(projects).values(values).returning({ id: projects.id });
        savedId = result[0]?.id ?? null;
        if (savedId) {
          await db.delete(projectImages).where(eq(projectImages.projectId, savedId));
          const gallery = lines(formData, "gallery");
          if (gallery.length) {
            await db.insert(projectImages).values(
              gallery.map((url, index) => ({ projectId: savedId as string, url, alt: title, sortOrder: index })),
            );
          }
        }
        break;
      }
      case "testimonials": {
        const name = str(formData, "name");
        if (!name || !str(formData, "quote")) fail(back, "Client name and quote are required.");
        const rating = Math.min(5, Math.max(1, int(formData, "rating", 5)));
        const values = {
          name,
          role: str(formData, "role"),
          quote: str(formData, "quote"),
          rating,
          avatarUrl: str(formData, "avatarUrl"),
          sortOrder: int(formData, "sortOrder"),
          isPublished: bool(formData, "isPublished"),
          updatedAt: new Date(),
        };
        const result = id
          ? await db.update(testimonials).set(values).where(eq(testimonials.id, id)).returning({ id: testimonials.id })
          : await db.insert(testimonials).values(values).returning({ id: testimonials.id });
        savedId = result[0]?.id ?? null;
        break;
      }
      case "service-requests": {
        if (!id) fail(back, "Request not found.");
        await db
          .update(serviceRequests)
          .set({
            name: str(formData, "name"),
            phone: str(formData, "phone"),
            email: str(formData, "email"),
            location: str(formData, "location"),
            preferredContact: str(formData, "preferredContact") || "WhatsApp",
            preferredDate: dateValue(formData, "preferredDate"),
            budget: str(formData, "budget"),
            serviceId: uuid(formData, "serviceId"),
            description: str(formData, "description"),
            status: str(formData, "status") || "new",
            adminNotes: str(formData, "adminNotes"),
            updatedAt: new Date(),
          })
          .where(eq(serviceRequests.id, id));
        break;
      }
      case "messages": {
        if (!id) fail(back, "Message not found.");
        await db
          .update(messages)
          .set({ status: str(formData, "status") || "new", updatedAt: new Date() })
          .where(eq(messages.id, id));
        break;
      }
      case "terms": {
        const title = str(formData, "title");
        if (!title) fail(back, "Section title is required.");
        const values = {
          title,
          body: str(formData, "body"),
          sortOrder: int(formData, "sortOrder"),
          isPublished: bool(formData, "isPublished"),
          updatedAt: new Date(),
        };
        const result = id
          ? await db.update(termsSections).set(values).where(eq(termsSections.id, id)).returning({ id: termsSections.id })
          : await db.insert(termsSections).values(values).returning({ id: termsSections.id });
        savedId = result[0]?.id ?? null;
        break;
      }
      case "faqs": {
        const question = str(formData, "question");
        if (!question || !str(formData, "answer")) fail(back, "Question and answer are required.");
        const values = {
          question,
          answer: str(formData, "answer"),
          category: str(formData, "category") || "General",
          keywords: str(formData, "keywords"),
          showOnHome: bool(formData, "showOnHome"),
          useInChatbot: bool(formData, "useInChatbot"),
          isPublished: bool(formData, "isPublished"),
          sortOrder: int(formData, "sortOrder"),
          updatedAt: new Date(),
        };
        const result = id
          ? await db.update(faqs).set(values).where(eq(faqs.id, id)).returning({ id: faqs.id })
          : await db.insert(faqs).values(values).returning({ id: faqs.id });
        savedId = result[0]?.id ?? null;
        break;
      }
      case "training": {
        const title = str(formData, "title");
        if (!title) fail(back, "Course title is required.");
        const values = {
          title,
          slug: str(formData, "slug") || slugify(title),
          summary: str(formData, "summary"),
          description: str(formData, "description"),
          mode: str(formData, "mode") || "online",
          level: str(formData, "level") || "Beginner",
          duration: str(formData, "duration"),
          startsOn: dateValue(formData, "startsOn"),
          schedule: str(formData, "schedule"),
          fee: int(formData, "fee"),
          seats: int(formData, "seats"),
          imageUrl: str(formData, "imageUrl"),
          highlights: lines(formData, "highlights"),
          isRegistrationOpen: bool(formData, "isRegistrationOpen"),
          isPublished: bool(formData, "isPublished"),
          sortOrder: int(formData, "sortOrder"),
          updatedAt: new Date(),
        };
        const result = id
          ? await db.update(trainingCourses).set(values).where(eq(trainingCourses.id, id)).returning({ id: trainingCourses.id })
          : await db.insert(trainingCourses).values(values).returning({ id: trainingCourses.id });
        savedId = result[0]?.id ?? null;
        break;
      }
      case "training-registrations": {
        const name = str(formData, "name");
        const phone = str(formData, "phone");
        const status = str(formData, "status") || "new";
        if (!name || !phone) fail(back, "Learner name and phone are required.");
        const values = {
          name,
          phone,
          email: str(formData, "email"),
          courseId: uuid(formData, "courseId"),
          mode: str(formData, "mode") || "online",
          message: str(formData, "message"),
          status,
          adminNotes: str(formData, "adminNotes"),
          updatedAt: new Date(),
        };
        const result = id
          ? await db.update(trainingRegistrations).set(values).where(eq(trainingRegistrations.id, id)).returning({ id: trainingRegistrations.id })
          : await db.insert(trainingRegistrations).values(values).returning({ id: trainingRegistrations.id });
        savedId = result[0]?.id ?? null;
        if (savedId && status === "completed") await createTrainingCertificate(savedId);
        break;
      }
      case "customers": {
        const name = str(formData, "name");
        const phone = str(formData, "phone");
        if (!name || !phone) fail(back, "Name and phone are required.");
        const values = {
          name,
          phone,
          email: str(formData, "email"),
          district: str(formData, "district"),
          address: str(formData, "address"),
          notes: str(formData, "notes"),
          updatedAt: new Date(),
        };
        const result = id
          ? await db.update(customers).set(values).where(eq(customers.id, id)).returning({ id: customers.id })
          : await db.insert(customers).values(values).returning({ id: customers.id });
        savedId = result[0]?.id ?? null;
        break;
      }
      default:
        fail("/control-room", "Unknown resource.");
    }

    revalidatePath("/", "layout");
    redirect(`${back}?saved=1${savedId ? `&edit=${savedId}` : ""}`);
  } catch (error) {
    if (isRedirectError(error)) throw error;
    const message =
      error instanceof Error && /duplicate key/i.test(error.message)
        ? "That slug, SKU or email already exists. Choose a different value."
        : error instanceof Error
          ? error.message
          : "Could not save. Please try again.";
    fail(back, message);
  }
}

export async function deleteResourceAction(formData: FormData) {
  await requireAdmin();
  const resource = str(formData, "resource");
  const id = uuid(formData, "id");
  const back = `/control-room/${resource}`;
  if (!id) fail(back, "Record not found.");
  try {
    switch (resource) {
      case "products": await db.delete(products).where(eq(products.id, id as string)); break;
      case "categories": await db.delete(categories).where(eq(categories.id, id as string)); break;
      case "services": await db.delete(services).where(eq(services.id, id as string)); break;
      case "projects": await db.delete(projects).where(eq(projects.id, id as string)); break;
      case "testimonials": await db.delete(testimonials).where(eq(testimonials.id, id as string)); break;
      case "service-requests": await db.delete(serviceRequests).where(eq(serviceRequests.id, id as string)); break;
      case "messages": await db.delete(messages).where(eq(messages.id, id as string)); break;
      case "customers": await db.delete(customers).where(eq(customers.id, id as string)); break;
      case "faqs": await db.delete(faqs).where(eq(faqs.id, id as string)); break;
      case "terms": await db.delete(termsSections).where(eq(termsSections.id, id as string)); break;
      case "training": await db.delete(trainingCourses).where(eq(trainingCourses.id, id as string)); break;
      case "training-registrations": await db.delete(trainingRegistrations).where(eq(trainingRegistrations.id, id as string)); break;
      default: fail("/control-room", "Unknown resource.");
    }
    revalidatePath("/", "layout");
    redirect(`${back}?deleted=1`);
  } catch (error) {
    if (isRedirectError(error)) throw error;
    fail(back, "This record is referenced by other data and cannot be deleted.");
  }
}

/* ----------------------------------------------------------------- orders */

export async function updateOrderAction(formData: FormData) {
  await requireAdmin();
  const id = uuid(formData, "orderId");
  const status = str(formData, "status");
  const paymentStatus = str(formData, "paymentStatus");
  const adminNotes = str(formData, "adminNotes");
  const back = "/control-room/orders";
  if (!id) fail(back, "Order not found.");

  try {
    await db.transaction(async (tx) => {
      const rows = await tx.select().from(orders).where(eq(orders.id, id as string)).limit(1);
      const current = rows[0];
      if (!current) throw new Error("Order not found.");

      await tx
        .update(orders)
        .set({ status, paymentStatus, adminNotes, updatedAt: new Date() })
        .where(eq(orders.id, current.id));

      if (current.status !== status) {
        await tx.insert(orderStatusHistory).values({ orderId: current.id, status, note: `Updated by administrator` });
        if (status === "cancelled" && current.status !== "cancelled") {
          const items = await tx.select().from(orderItems).where(eq(orderItems.orderId, current.id));
          for (const item of items) {
            if (!item.productId) continue;
            await tx
              .update(products)
              .set({ stock: sql`${products.stock} + ${item.quantity}` })
              .where(eq(products.id, item.productId));
          }
        }
      }
    });
    const updated = await db.select().from(orders).where(eq(orders.id, id as string)).limit(1);
    if (updated[0] && updated[0].email) {
      await sendOrderStatusEmail({
        reference: updated[0].reference,
        customerName: updated[0].customerName,
        email: updated[0].email,
        status,
      }).catch(() => undefined);
    }
    revalidatePath("/", "layout");
    redirect(`${back}?saved=1&view=${id}`);
  } catch (error) {
    if (isRedirectError(error)) throw error;
    fail(back, "Could not update the order.");
  }
}

/* --------------------------------------------------------------- settings */

export async function saveSettingsAction(formData: FormData) {
  await requireAdmin();
  const section = str(formData, "section") as keyof SiteSettings;
  const back = `/control-room/settings?tab=${str(formData, "tab") || section}`;

  const value: Record<string, unknown> = {};
  const assign = (key: string) => {
    value[key] = str(formData, key);
  };

  try {
    switch (section) {
      case "brand": {
        [
          "name", "fullName", "subBrand", "monogram", "logoUrl", "tagline", "descriptor", "email", "phone", "whatsapp",
          "address", "location", "hours", "mapUrl", "ownerName", "ownerTitle",
        ].forEach(assign);
        value.currency = str(formData, "currency") === "USD" ? "USD" : "UGX";
        value.usdRate = int(formData, "usdRate", 3700);
        value.showBothCurrencies = bool(formData, "showBothCurrencies");
        value.deliveryFee = int(formData, "deliveryFee");
        value.freeDeliveryFrom = int(formData, "freeDeliveryFrom");
        // Social + announcement share the brand form for faster editing.
        if (formData.has("social_facebook")) {
          await saveSettingSection("social", {
            facebook: str(formData, "social_facebook"),
            instagram: str(formData, "social_instagram"),
            linkedin: str(formData, "social_linkedin"),
            github: str(formData, "social_github"),
            x: str(formData, "social_x"),
            youtube: str(formData, "social_youtube"),
            tiktok: str(formData, "social_tiktok"),
          });
        }
        if (formData.has("announcementText")) {
          await saveSettingSection("announcement", {
            enabled: bool(formData, "announcementEnabled"),
            text: str(formData, "announcementText"),
            href: str(formData, "announcementHref"),
          });
        }
        break;
      }
      case "social": {
        ["facebook", "instagram", "linkedin", "github", "x", "youtube", "tiktok"].forEach(assign);
        break;
      }
      case "theme": {
        const template = str(formData, "template");
        value.template = ["midnight", "obsidian", "aurora"].includes(template) ? template : "midnight";
        value.defaultMode = str(formData, "defaultMode") === "light" ? "light" : "dark";
        break;
      }
      case "announcement": {
        value.enabled = bool(formData, "enabled");
        assign("text");
        assign("href");
        break;
      }
      case "hero": {
        [
          "eyebrow", "headline", "headlineAccent", "subheadline", "description", "primaryCtaLabel",
          "primaryCtaHref", "secondaryCtaLabel", "secondaryCtaHref", "image", "imageSecondary",
          "portrait", "portraitCaption", "portraitNote", "videoUrl", "badgeTitle", "badgeText", "ticker",
        ].forEach(assign);
        value.adBanner = {
          enabled: bool(formData, "adBannerEnabled"),
          image: str(formData, "adBannerImage"),
          label: str(formData, "adBannerLabel"),
          title: str(formData, "adBannerTitle"),
          text: str(formData, "adBannerText"),
          href: str(formData, "adBannerHref"),
          ctaLabel: str(formData, "adBannerCtaLabel"),
        };
        break;
      }
      case "home": {
        [
          "servicesEyebrow", "servicesTitle", "servicesIntro", "projectsEyebrow", "projectsTitle",
          "projectsIntro", "productsEyebrow", "productsTitle", "productsIntro", "whyEyebrow", "whyTitle",
          "whyBody", "whyImage", "processTitle", "testimonialsTitle", "contactTitle", "contactBody",
        ].forEach(assign);
        value.whyPoints = lines(formData, "whyPoints");
        value.whyCards = lines(formData, "whyCards")
          .map((line) => {
            const [title, body, href] = line.split("|");
            return { title: (title ?? "").trim(), body: (body ?? "").trim(), href: (href ?? "").trim() || "/contact" };
          })
          .filter((card) => card.title);
        value.processSteps = pairs(formData, "processSteps");
        value.stats = lines(formData, "stats").map((line) => {
          const [value_, suffix, ...label] = line.split("|");
          return { value: (value_ ?? "").trim(), suffix: (suffix ?? "").trim(), label: label.join("|").trim() };
        }).filter((stat) => stat.value && stat.label);
        break;
      }
      case "about": {
        ["eyebrow", "title", "intro", "image", "mission", "vision"].forEach(assign);
        value.infoSkills = lines(formData, "infoSkills")
          .map((line) => {
            const [label, raw] = line.split("|");
            return { label: (label ?? "").trim(), value: Math.min(100, Math.max(0, Number.parseInt((raw ?? "70").trim(), 10) || 70)) };
          })
          .filter((row) => row.label);
        value.hobbies = lines(formData, "hobbies")
          .map((line) => {
            const [label, icon] = line.split("|");
            return { label: (label ?? "").trim(), icon: (icon ?? "training").trim() || "training" };
          })
          .filter((row) => row.label);
        value.story = lines(formData, "story");
        value.values = pairs(formData, "values");
        value.capabilities = lines(formData, "capabilities");
        value.experience = pairs(formData, "experience");
        value.education = lines(formData, "education");
        value.certifications = lines(formData, "certifications");
        break;
      }
      case "seo": {
        ["title", "description", "keywords", "siteUrl", "ogImage", "twitterHandle"].forEach(assign);
        break;
      }
      case "gallery": {
        ["eyebrow", "title", "intro"].forEach(assign);
        const rawImages = str(formData, "images");
        try {
          const parsed = galleryImagesSchema.safeParse(JSON.parse(rawImages));
          if (!parsed.success) fail(back, "Check the gallery photo URLs and captions.");
          value.images = parsed.data.filter((image) => image.url);
        } catch (error) {
          if (isRedirectError(error)) throw error;
          value.images = lines(formData, "images")
            .map((line) => {
              const [url, caption] = line.split("|");
              return { url: (url ?? "").trim(), caption: (caption ?? "").trim() };
            })
            .filter((image) => image.url);
        }
        break;
      }
      case "email": {
        ["fromName", "fromAddress", "notifyAddress", "footerNote"].forEach(assign);
        value.sendOrderConfirmations = bool(formData, "sendOrderConfirmations");
        value.sendInquiryNotifications = bool(formData, "sendInquiryNotifications");
        break;
      }
      case "chatbot": {
        value.enabled = bool(formData, "enabled");
        ["title", "subtitle", "greeting", "placeholder", "fallback", "whatsappLabel"].forEach(assign);
        value.quickReplies = lines(formData, "quickReplies").slice(0, 6);
        break;
      }
      case "commerce": {
        value.onlineCheckoutEnabled = bool(formData, "onlineCheckoutEnabled");
        value.whatsappOrdersEnabled = bool(formData, "whatsappOrdersEnabled");
        assign("checkoutNote");
        const rows = await db.select().from(siteSettings).where(eq(siteSettings.key, "commerce")).limit(1);
        const existing = (rows[0]?.value as { paymentMethods?: SiteSettings["commerce"]["paymentMethods"] } | undefined)?.paymentMethods;

        // Editable list: one method per line as `id | Label | Description | proof(yes/no) | on/off`.
        const editable = str(formData, "paymentMethods");
        if (editable.trim()) {
          value.paymentMethods = editable
            .split(/\r?\n/)
            .map((line) => line.trim())
            .filter(Boolean)
            .map((line) => {
              const [id, label, description, proof, state] = line.split("|").map((part) => (part ?? "").trim());
              return {
                id: (id || label || "method").toLowerCase().replace(/[^a-z0-9_]+/g, "_"),
                label: label || id || "Payment method",
                description: description || "",
                requiresProof: (proof ?? "").toLowerCase() !== "no",
                enabled: (state ?? "on").toLowerCase() !== "off",
              };
            });
        } else if (existing?.length) {
          value.paymentMethods = existing;
        } else {
          value.paymentMethods = [];
        }
        break;
        break;
      }
      default:
        fail(back, "Unknown settings section.");
    }

    await saveSettingSection(section, value);
    revalidatePath("/", "layout");
    redirect(`${back}&saved=1`);
  } catch (error) {
    if (isRedirectError(error)) throw error;
    fail(back, "Could not save settings.");
  }
}

export async function saveDesignTemplateAction(formData: FormData) {
  await requireAdmin();
  const typeValue = str(formData, "type");
  const themeValue = str(formData, "theme");
  const name = str(formData, "name");
  const templateIdValue = str(formData, "templateId");
  const designBack = `/control-room/designs?type=${encodeURIComponent(typeValue)}`;
  const failDesign = (message: string): never => redirect(`${designBack}&error=${encodeURIComponent(message)}`);
  if (!isDesignType(typeValue) || !isDesignTheme(themeValue) || !name) {
    fail("/control-room/designs", "Choose a design type, theme, and template name.");
  }
  if (name.length > 100) failDesign("Template names must be 100 characters or fewer.");
  const templateId = templateIdValue ? uuid(formData, "templateId") : null;
  if (templateIdValue && !templateId) failDesign("Invalid template.");

  let rawDesign: unknown;
  try {
    rawDesign = JSON.parse(str(formData, "design"));
  } catch {
    failDesign("The design could not be read. Please try saving again.");
  }
  const parsed = designConfigSchema.safeParse(rawDesign);
  if (!parsed.success) return failDesign("Some design fields are invalid. Review the template and try again.");
  const design = parsed.data;

  try {
    if (templateId) {
      const updated = await db
        .update(designTemplates)
        .set({ name, theme: themeValue, design, updatedAt: new Date() })
        .where(and(eq(designTemplates.id, templateId), eq(designTemplates.type, typeValue)))
        .returning({ id: designTemplates.id });
      if (!updated.length) failDesign("Template not found.");
    } else {
      await db.insert(designTemplates).values({
        type: typeValue,
        name,
        theme: themeValue,
        design,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }
    revalidatePath("/control-room/designs");
    redirect(`${designBack}&saved=1`);
  } catch (error) {
    if (isRedirectError(error)) throw error;
    failDesign("Could not save this template. Check whether another template already has that name.");
  }
}

export async function saveQuoteAction(formData: FormData) {
  const admin = await requireAdmin();
  const quoteIdValue = str(formData, "quoteId");
  const quoteId = quoteIdValue ? uuid(formData, "quoteId") : null;
  const clientName = str(formData, "clientName");
  const clientEmail = str(formData, "clientEmail").toLowerCase();
  const sourceType = str(formData, "sourceType") || "manual";
  const sourceIdValue = str(formData, "sourceId");
  const templateIdValue = str(formData, "templateId");
  const back = quoteId ? `/control-room/quotes/${quoteId}` : "/control-room/quotes/new";
  if (quoteIdValue && !quoteId) fail("/control-room/quotes", "Invalid quotation.");
  const existingQuote = quoteId
    ? (await db.select().from(quotes).where(eq(quotes.id, quoteId)).limit(1))[0]
    : undefined;
  if (quoteId && !existingQuote) fail("/control-room/quotes", "Quotation not found.");
  if (!clientName || clientName.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clientEmail)) {
    fail(back, "Enter a client name and valid email address.");
  }
  if (clientEmail.length > 180 || str(formData, "companyName").length > 160 || str(formData, "clientPhone").length > 40 ||
    str(formData, "terms").length > 3000 || str(formData, "notes").length > 3000) {
    fail(back, "One or more quotation fields are too long.");
  }
  if (!["manual", "messages", "service-requests"].includes(sourceType)) fail(back, "Invalid quotation source.");
  const sourceId = sourceIdValue ? uuid(formData, "sourceId") : null;
  if (sourceIdValue && !sourceId) fail(back, "Invalid source record.");
  if ((sourceType === "manual") !== !sourceId) fail(back, "Select a valid inquiry or service request as the source.");
  if (sourceType === "messages" && sourceId && !(await db.select({ id: messages.id }).from(messages).where(eq(messages.id, sourceId)).limit(1))[0]) {
    fail(back, "The selected inquiry no longer exists.");
  }
  if (sourceType === "service-requests" && sourceId && !(await db.select({ id: serviceRequests.id }).from(serviceRequests).where(eq(serviceRequests.id, sourceId)).limit(1))[0]) {
    fail(back, "The selected service request no longer exists.");
  }

  const parsedItems = lines(formData, "items").map((line) => {
    const [description, quantityRaw, priceRaw, ...extra] = line.split("|").map((part) => part.trim());
    const quantity = Number(quantityRaw);
    const unitPrice = Number(priceRaw);
    if (!description || description.length > 200 || extra.length || !/^\d+$/.test(quantityRaw ?? "") || !/^\d+$/.test(priceRaw ?? "") ||
      !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 10000 ||
      !Number.isSafeInteger(unitPrice) || unitPrice < 0 || !Number.isSafeInteger(quantity * unitPrice)) {
      return null;
    }
    return { description, quantity, unitPrice };
  });
  if (!parsedItems.length || parsedItems.length > 30 || parsedItems.some((item) => item === null)) {
    fail(back, "Add 1–30 valid line items using Description | Quantity | Unit price.");
  }
  const items = parsedItems.filter((item): item is NonNullable<typeof item> => item !== null);
  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  const discountRaw = str(formData, "discount") || "0";
  const taxRaw = str(formData, "tax") || "0";
  const discount = Number(discountRaw);
  const tax = Number(taxRaw);
  if (!Number.isSafeInteger(subtotal) || !/^\d+$/.test(discountRaw) || !/^\d+$/.test(taxRaw) ||
    !Number.isSafeInteger(discount) || !Number.isSafeInteger(tax) ||
    discount > subtotal || !Number.isSafeInteger(subtotal - discount + tax)) {
    fail(back, "Discount and tax must be whole UGX amounts; discount cannot exceed the subtotal.");
  }
  const validUntilRaw = str(formData, "validUntil");
  const validUntil = validUntilRaw ? dateValue(formData, "validUntil") : null;
  if (validUntilRaw && !validUntil) fail(back, "Enter a valid quotation expiry date.");

  let theme = "modern-corporate";
  let design = defaultDesign("quote", "modern-corporate");
  if (templateIdValue) {
    const templateId = uuid(formData, "templateId");
    const template = templateId
      ? (await db.select().from(designTemplates).where(and(eq(designTemplates.id, templateId), eq(designTemplates.type, "quote"))).limit(1))[0]
      : undefined;
    if (!template || !isDesignTheme(template.theme)) fail(back, "Choose a valid quotation design template.");
    const parsedDesign = designConfigSchema.safeParse(template.design);
    if (!parsedDesign.success) fail(back, "The selected design template is invalid.");
    theme = template.theme;
    design = parsedDesign.data;
  } else if (existingQuote) {
    const savedTheme = isDesignTheme(existingQuote.theme) ? existingQuote.theme : "modern-corporate";
    const savedDesign = designConfigSchema.safeParse(existingQuote.design);
    theme = savedTheme;
    design = savedDesign.success ? savedDesign.data : defaultDesign("quote", savedTheme);
  }

  try {
    const quoteValues = {
      clientName,
      companyName: str(formData, "companyName"),
      clientEmail,
      clientPhone: str(formData, "clientPhone"),
      sourceType: existingQuote?.sourceType ?? sourceType,
      sourceId: existingQuote?.sourceId ?? sourceId,
      items,
      subtotal,
      discount,
      tax,
      total: subtotal - discount + tax,
      validUntil,
      terms: str(formData, "terms"),
      notes: str(formData, "notes"),
      theme,
      design,
      status: "draft",
      updatedAt: new Date(),
    };
    const inserted = quoteId
      ? await db.update(quotes).set(quoteValues).where(eq(quotes.id, quoteId)).returning({ id: quotes.id })
      : await db.insert(quotes).values({
          ...quoteValues,
          reference: `QT-${new Date().getFullYear()}-${randomUUID().slice(0, 8).toUpperCase()}`,
          createdBy: admin.id,
        }).returning({ id: quotes.id });
    const id = inserted[0]?.id;
    if (!id) throw new Error("Quotation was not created.");
    revalidatePath("/control-room/quotes");
    redirect(`/control-room/quotes/${id}`);
  } catch (error) {
    if (isRedirectError(error)) throw error;
    console.error("[admin-quote] Could not create quotation:", error);
    fail(back, "Could not save this quotation. Check the client email and try again.");
  }
}

export async function saveCampaignAction(formData: FormData) {
  const admin = await requireAdmin();
  const campaignIdValue = str(formData, "campaignId");
  const campaignId = campaignIdValue ? uuid(formData, "campaignId") : null;
  const name = str(formData, "name");
  const subject = str(formData, "subject");
  const previewText = str(formData, "previewText");
  const templateIdValue = str(formData, "templateId");
  const back = campaignId ? `/control-room/campaigns/${campaignId}/edit` : "/control-room/campaigns/new";
  if (campaignIdValue && !campaignId) fail("/control-room/campaigns", "Invalid campaign.");
  if (!name || name.length > 120 || !subject || subject.length > 180 || previewText.length > 180) {
    fail(back, "Enter a campaign name and subject, with preview text no longer than 180 characters.");
  }
  const existing = campaignId
    ? (await db.select().from(emailCampaigns).where(eq(emailCampaigns.id, campaignId)).limit(1))[0]
    : undefined;
  if (campaignId && !existing) fail("/control-room/campaigns", "Campaign not found.");
  if (existing && existing.status !== "draft") fail(`/control-room/campaigns/${campaignId}`, "Only draft campaigns can be edited.");

  let contentData: unknown;
  try {
    contentData = JSON.parse(str(formData, "content"));
  } catch {
    fail(back, "The email design could not be read. Try saving again.");
  }
  if (!contentData || typeof contentData !== "object" || Array.isArray(contentData) || !("design" in contentData)) {
    fail(back, "The email design is invalid.");
  }
  let designResult = designConfigSchema.safeParse(contentData.design);
  let theme = "modern-corporate";
  if (templateIdValue) {
    const templateId = uuid(formData, "templateId");
    const template = templateId
      ? (await db.select().from(designTemplates).where(and(eq(designTemplates.id, templateId), eq(designTemplates.type, "campaign"))).limit(1))[0]
      : undefined;
    if (!template || !isDesignTheme(template.theme)) fail(back, "Choose a valid email design template.");
    designResult = designConfigSchema.safeParse(template.design);
    if (!designResult.success) fail(back, "The selected email design is invalid.");
    theme = template.theme;
  } else if (existing) {
    theme = isDesignTheme(existing.theme) ? existing.theme : theme;
  }
  if (!designResult.success) fail(back, "Review the email design fields and try again.");
  const ctaUrl = str(formData, "ctaUrl");
  if (ctaUrl && !/^https?:\/\/[^\s]+$/i.test(ctaUrl) && !(ctaUrl.startsWith("/") && !ctaUrl.startsWith("//"))) {
    fail(back, "Button destination must be a full HTTP(S) URL or a site-relative path.");
  }
  const content = { design: designResult.data, ctaUrl };

  try {
    const result = campaignId
      ? await db.update(emailCampaigns).set({
          name, subject, previewText, content, theme, status: "draft", updatedAt: new Date(),
        }).where(eq(emailCampaigns.id, campaignId)).returning({ id: emailCampaigns.id })
      : await db.insert(emailCampaigns).values({
          name, subject, previewText, content, theme, createdBy: admin.id, status: "draft",
        }).returning({ id: emailCampaigns.id });
    const id = result[0]?.id;
    if (!id) throw new Error("Campaign was not saved.");
    revalidatePath("/control-room/campaigns");
    redirect(`/control-room/campaigns/${id}`);
  } catch (error) {
    if (isRedirectError(error)) throw error;
    console.error("[admin-campaign] Could not save campaign:", error);
    fail(back, "Could not save this campaign.");
  }
}

async function createTrainingCertificate(registrationId: string) {
  const registration = (await db.select().from(trainingRegistrations).where(eq(trainingRegistrations.id, registrationId)).limit(1))[0];
  if (!registration || registration.status !== "completed") return;
  const existing = (await db
    .select({ id: trainingCertificates.id })
    .from(trainingCertificates)
    .where(eq(trainingCertificates.registrationId, registrationId))
    .limit(1))[0];
  if (existing) return;

  const course = registration.courseId
    ? (await db.select({ title: trainingCourses.title }).from(trainingCourses).where(eq(trainingCourses.id, registration.courseId)).limit(1))[0]
    : undefined;
  const template = (await db
    .select({ theme: designTemplates.theme, design: designTemplates.design })
    .from(designTemplates)
    .where(eq(designTemplates.type, "certificate"))
    .orderBy(sql`${designTemplates.updatedAt} desc`)
    .limit(1))[0];
  const theme = template && isDesignTheme(template.theme) ? template.theme : "elegant-minimal";
  const templateDesign = template ? designConfigSchema.safeParse(template.design) : null;
  const design = templateDesign?.success ? templateDesign.data : defaultDesign("certificate", theme);
  const year = new Date().getFullYear();

  await db.insert(trainingCertificates).values({
    registrationId,
    certificateNumber: `CERT-${year}-${registrationId.slice(0, 8).toUpperCase()}`,
    studentName: registration.name,
    courseTitle: course?.title ?? "Training programme",
    completedOn: new Date().toISOString().slice(0, 10),
    theme,
    design,
  }).onConflictDoNothing({ target: trainingCertificates.registrationId });
}

export async function sendCustomerReplyAction(formData: FormData) {
  await requireAdmin();
  const resource = str(formData, "resource");
  const id = uuid(formData, "id");
  const subject = str(formData, "subject");
  const body = str(formData, "body");
  const back = `/control-room/${resource}?edit=${id ?? ""}`;
  if (!id || !["messages", "service-requests"].includes(resource)) fail("/control-room", "Choose a valid inquiry or service request.");
  if (!subject || subject.length > 160 || !body || body.length > 5000) fail(back, "Enter a subject and a reply of no more than 5,000 characters.");

  const inquiry = resource === "messages"
    ? (await db.select().from(messages).where(eq(messages.id, id)).limit(1))[0]
    : undefined;
  const serviceRequest = resource === "service-requests"
    ? (await db.select().from(serviceRequests).where(eq(serviceRequests.id, id)).limit(1))[0]
    : undefined;
  const recipientEmail = inquiry?.email ?? serviceRequest?.email ?? "";
  const recipientName = inquiry?.name ?? serviceRequest?.name ?? "";
  if (!recipientEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipientEmail)) fail(back, "This client has no valid email address for a reply.");

  const result = await sendCustomerReply({ to: recipientEmail, name: recipientName, subject, body });
  if (!result.sent) {
    console.error("[admin-reply] Email was not sent:", result.error ?? result.skipped ?? "unknown error");
    fail(back, "The email could not be sent. Check Resend configuration and try again.");
  }

  await db.insert(customerReplies).values({
    inquiryId: inquiry?.id ?? null,
    serviceRequestId: serviceRequest?.id ?? null,
    recipientEmail,
    subject,
    body,
  });
  if (inquiry) await db.update(messages).set({ status: "contacted", updatedAt: new Date() }).where(eq(messages.id, inquiry.id));
  if (serviceRequest) await db.update(serviceRequests).set({ status: "contacted", updatedAt: new Date() }).where(eq(serviceRequests.id, serviceRequest.id));
  revalidatePath(`/control-room/${resource}`);
  redirect(`${back}&replied=1`);
}

export async function clearPaymentProofAction(formData: FormData) {
  await requireAdmin();
  const orderId = uuid(formData, "orderId");
  if (!orderId) fail("/control-room/orders", "Order not found.");
  await db
    .update(orders)
    .set({ paymentProofUrl: "", paymentProofNote: "", paymentProofUploadedAt: null, updatedAt: new Date() })
    .where(eq(orders.id, orderId as string));
  await db.insert(orderStatusHistory).values({ orderId, status: "pending", note: "Payment screenshot rejected by administrator" });
  revalidatePath("/", "layout");
  redirect(`/control-room/orders?saved=1&view=${orderId}`);
}

export async function verifyPaymentAction(formData: FormData) {
  await requireAdmin();
  const orderId = uuid(formData, "orderId");
  const reference = str(formData, "reference");
  if (!orderId) fail("/control-room/orders", "Order not found.");
  await db
    .update(orders)
    .set({ paymentStatus: "paid", status: "processing", updatedAt: new Date() })
    .where(and(eq(orders.id, orderId as string), eq(orders.reference, reference)));
  await db.insert(orderStatusHistory).values({ orderId: orderId as string, status: "processing", note: "Payment verified manually by administrator" });
  revalidatePath("/", "layout");
  redirect(`/control-room/orders?saved=1&view=${orderId}`);
}
