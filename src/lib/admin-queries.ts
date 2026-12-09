import { asc, desc, eq, ilike, or, type SQL } from "drizzle-orm";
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
  faqs,
  termsSections,
  testimonials,
  trainingCourses,
  trainingRegistrations,
  designTemplates,
} from "@/db/schema";
import { designConfigSchema, isDesignTheme } from "@/lib/designs";

export type AdminRow = Record<string, unknown>;

export async function listResourceRows(resource: string, query = ""): Promise<AdminRow[]> {
  const term = `%${query}%`;
  try {
    switch (resource) {
      case "products": {
        const where: SQL[] = [];
        if (query) {
          const clause = or(ilike(products.name, term), ilike(products.sku, term));
          if (clause) where.push(clause);
        }
        return await db
          .select()
          .from(products)
          .where(where.length ? where[0] : undefined)
          .orderBy(desc(products.updatedAt))
          .limit(200);
      }
      case "categories": {
        const clause = query ? or(ilike(categories.name, term)) : undefined;
        return await db.select().from(categories).where(clause).orderBy(asc(categories.sortOrder)).limit(200);
      }
      case "services": {
        const clause = query ? or(ilike(services.title, term)) : undefined;
        return await db.select().from(services).where(clause).orderBy(asc(services.sortOrder)).limit(200);
      }
      case "projects": {
        const clause = query ? or(ilike(projects.title, term), ilike(projects.category, term)) : undefined;
        return await db.select().from(projects).where(clause).orderBy(asc(projects.sortOrder)).limit(200);
      }
      case "testimonials": {
        const clause = query ? or(ilike(testimonials.name, term)) : undefined;
        return await db.select().from(testimonials).where(clause).orderBy(asc(testimonials.sortOrder)).limit(200);
      }
      case "service-requests": {
        const clause = query ? or(ilike(serviceRequests.name, term), ilike(serviceRequests.phone, term)) : undefined;
        return await db.select().from(serviceRequests).where(clause).orderBy(desc(serviceRequests.createdAt)).limit(200);
      }
      case "messages": {
        const clause = query ? or(ilike(messages.name, term), ilike(messages.email, term)) : undefined;
        return await db.select().from(messages).where(clause).orderBy(desc(messages.createdAt)).limit(200);
      }
      case "terms": {
        const clause = query ? or(ilike(termsSections.title, term)) : undefined;
        return await db.select().from(termsSections).where(clause).orderBy(asc(termsSections.sortOrder)).limit(100);
      }
      case "faqs": {
        const clause = query ? or(ilike(faqs.question, term), ilike(faqs.category, term)) : undefined;
        return await db.select().from(faqs).where(clause).orderBy(asc(faqs.sortOrder)).limit(200);
      }
      case "training": {
        const clause = query ? or(ilike(trainingCourses.title, term), ilike(trainingCourses.mode, term)) : undefined;
        return await db.select().from(trainingCourses).where(clause).orderBy(asc(trainingCourses.sortOrder)).limit(200);
      }
      case "training-registrations": {
        const clause = query
          ? or(ilike(trainingRegistrations.name, term), ilike(trainingRegistrations.phone, term), ilike(trainingRegistrations.email, term))
          : undefined;
        return await db.select().from(trainingRegistrations).where(clause).orderBy(desc(trainingRegistrations.createdAt)).limit(200);
      }
      case "customers": {
        const clause = query
          ? or(ilike(customers.name, term), ilike(customers.phone, term), ilike(customers.email, term))
          : undefined;
        return await db.select().from(customers).where(clause).orderBy(desc(customers.createdAt)).limit(200);
      }
      default:
        return [];
    }
  } catch {
    return [];
  }
}

const ARRAY_FIELDS = ["features", "benefits", "deliverables", "technologies", "highlights"];

export async function getEditValues(resource: string, id: string): Promise<Record<string, string> | null> {
  try {
    let record: AdminRow | undefined;
    switch (resource) {
      case "products":
        record = (await db.select().from(products).where(eq(products.id, id)).limit(1))[0];
        break;
      case "categories":
        record = (await db.select().from(categories).where(eq(categories.id, id)).limit(1))[0];
        break;
      case "services":
        record = (await db.select().from(services).where(eq(services.id, id)).limit(1))[0];
        break;
      case "projects":
        record = (await db.select().from(projects).where(eq(projects.id, id)).limit(1))[0];
        break;
      case "testimonials":
        record = (await db.select().from(testimonials).where(eq(testimonials.id, id)).limit(1))[0];
        break;
      case "service-requests":
        record = (await db.select().from(serviceRequests).where(eq(serviceRequests.id, id)).limit(1))[0];
        break;
      case "messages":
        record = (await db.select().from(messages).where(eq(messages.id, id)).limit(1))[0];
        break;
      case "customers":
        record = (await db.select().from(customers).where(eq(customers.id, id)).limit(1))[0];
        break;
      case "faqs":
        record = (await db.select().from(faqs).where(eq(faqs.id, id)).limit(1))[0];
        break;
      case "terms":
        record = (await db.select().from(termsSections).where(eq(termsSections.id, id)).limit(1))[0];
        break;
      case "training":
        record = (await db.select().from(trainingCourses).where(eq(trainingCourses.id, id)).limit(1))[0];
        break;
      case "training-registrations":
        record = (await db.select().from(trainingRegistrations).where(eq(trainingRegistrations.id, id)).limit(1))[0];
        break;
      default:
        return null;
    }
    if (!record) return null;

    const values: Record<string, string> = {};
    for (const [key, value] of Object.entries(record)) {
      if (value === null || value === undefined) {
        values[key] = "";
      } else if (ARRAY_FIELDS.includes(key) && Array.isArray(value)) {
        values[key] = value.join("\n");
      } else if (value instanceof Date) {
        values[key] = ["completedAt", "preferredDate"].includes(key)
          ? value.toISOString().slice(0, 10)
          : value.toISOString();
      } else if (typeof value === "boolean") {
        values[key] = value ? "on" : "";
      } else {
        values[key] = String(value);
      }
    }

    if (resource === "products") {
      const gallery = await db
        .select({ url: productImages.url })
        .from(productImages)
        .where(eq(productImages.productId, id))
        .orderBy(asc(productImages.sortOrder));
      values.gallery = gallery.map((image) => image.url).join("\n");
    }
    if (resource === "projects") {
      const gallery = await db
        .select({ url: projectImages.url })
        .from(projectImages)
        .where(eq(projectImages.projectId, id))
        .orderBy(asc(projectImages.sortOrder));
      values.gallery = gallery.map((image) => image.url).join("\n");
    }
    return values;
  } catch {
    return null;
  }
}

export async function getCustomerReplies(resource: "messages" | "service-requests", id: string) {
  const clause = resource === "messages"
    ? eq(customerReplies.inquiryId, id)
    : eq(customerReplies.serviceRequestId, id);
  return db.select().from(customerReplies).where(clause).orderBy(desc(customerReplies.sentAt)).limit(50);
}

export async function listCampaignTemplates() {
  const rows = await db.select({
    id: designTemplates.id,
    name: designTemplates.name,
    theme: designTemplates.theme,
    design: designTemplates.design,
  }).from(designTemplates).where(eq(designTemplates.type, "campaign")).orderBy(asc(designTemplates.name));
  return rows.flatMap((row) => {
    const design = designConfigSchema.safeParse(row.design);
    if (!design.success || !isDesignTheme(row.theme)) {
      console.error(`[admin-campaign] Ignoring invalid campaign template ${row.id}.`);
      return [];
    }
    return [{ id: row.id, name: row.name, theme: row.theme, design: design.data }];
  });
}

export async function getFormOptions() {
  try {
    const [categoryRows, serviceRows, courseRows] = await Promise.all([
      db.select({ id: categories.id, name: categories.name }).from(categories).orderBy(asc(categories.name)),
      db.select({ id: services.id, title: services.title }).from(services).orderBy(asc(services.title)),
      db.select({ id: trainingCourses.id, title: trainingCourses.title }).from(trainingCourses).orderBy(asc(trainingCourses.title)),
    ]);
    return {
      categoryId: categoryRows.map((row) => ({ value: row.id, label: row.name })),
      serviceId: serviceRows.map((row) => ({ value: row.id, label: row.title })),
      courseId: courseRows.map((row) => ({ value: row.id, label: row.title })),
    };
  } catch {
    return { categoryId: [], serviceId: [], courseId: [] };
  }
}

export type OrderWithItems = {
  order: typeof orders.$inferSelect;
  items: (typeof orderItems.$inferSelect)[];
  history: (typeof orderStatusHistory.$inferSelect)[];
};

export async function getAdminOrders(query = ""): Promise<OrderWithItems[]> {
  const term = `%${query}%`;
  try {
    const clause = query
      ? or(ilike(orders.reference, term), ilike(orders.customerName, term), ilike(orders.phone, term))
      : undefined;
    const rows = await db.select().from(orders).where(clause).orderBy(desc(orders.createdAt)).limit(100);
    return await Promise.all(
      rows.map(async (order) => {
        const [items, history] = await Promise.all([
          db.select().from(orderItems).where(eq(orderItems.orderId, order.id)),
          db.select().from(orderStatusHistory).where(eq(orderStatusHistory.orderId, order.id)).orderBy(asc(orderStatusHistory.createdAt)),
        ]);
        return { order, items, history };
      }),
    );
  } catch {
    return [];
  }
}
