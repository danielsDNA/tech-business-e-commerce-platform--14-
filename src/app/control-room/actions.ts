"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  categories,
  customers,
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
} from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { saveSettingSection, type SiteSettings } from "@/lib/settings";
import { parseList, slugify } from "@/lib/utils";
import { sendOrderStatusEmail } from "@/lib/email";

/* ------------------------------------------------------------------ utils */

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
        if (!id) fail(back, "Registration not found.");
        await db
          .update(trainingRegistrations)
          .set({
            name: str(formData, "name"),
            phone: str(formData, "phone"),
            email: str(formData, "email"),
            courseId: uuid(formData, "courseId"),
            mode: str(formData, "mode") || "online",
            message: str(formData, "message"),
            status: str(formData, "status") || "new",
            adminNotes: str(formData, "adminNotes"),
            updatedAt: new Date(),
          })
          .where(eq(trainingRegistrations.id, id));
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
        value.images = lines(formData, "images")
          .map((line) => {
            const [url, caption] = line.split("|");
            return { url: (url ?? "").trim(), caption: (caption ?? "").trim() };
          })
          .filter((image) => image.url);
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
