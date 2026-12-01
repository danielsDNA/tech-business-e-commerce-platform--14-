import { and, asc, desc, eq, ilike, inArray, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import {
  categories,
  orderItems,
  orders,
  productImages,
  products,
  projectImages,
  projectServices,
  projects,
  services,
  faqs,
  termsSections,
  testimonials,
  trainingCourses,
} from "@/db/schema";

/** Read helpers tolerate a cold/unavailable database so pages never explode. */
async function safe<T>(runner: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await runner();
  } catch {
    return fallback;
  }
}

export async function getServices(options: { featuredOnly?: boolean; limit?: number } = {}) {
  return safe(async () => {
    const where: SQL[] = [eq(services.isPublished, true)];
    if (options.featuredOnly) where.push(eq(services.isFeatured, true));
    return db
      .select()
      .from(services)
      .where(and(...where))
      .orderBy(asc(services.sortOrder), asc(services.title))
      .limit(options.limit ?? 50);
  }, []);
}

export async function getServiceBySlug(slug: string) {
  return safe(async () => {
    const rows = await db.select().from(services).where(eq(services.slug, slug)).limit(1);
    return rows[0] ?? null;
  }, null);
}

export async function getProjects(options: { featuredOnly?: boolean; limit?: number; category?: string; search?: string } = {}) {
  return safe(async () => {
    const where: SQL[] = [eq(projects.isPublished, true)];
    if (options.featuredOnly) where.push(eq(projects.isFeatured, true));
    if (options.category && options.category !== "all") where.push(eq(projects.category, options.category));
    if (options.search) {
      const term = `%${options.search}%`;
      const searchClause = or(
        ilike(projects.title, term),
        ilike(projects.summary, term),
        ilike(projects.category, term),
        sql`${projects.technologies}::text ILIKE ${term}`,
      );
      if (searchClause) where.push(searchClause);
    }
    return db
      .select()
      .from(projects)
      .where(and(...where))
      .orderBy(asc(projects.sortOrder), desc(projects.completedAt))
      .limit(options.limit ?? 50);
  }, []);
}

export async function getProjectBySlug(slug: string) {
  return safe(async () => {
    const rows = await db.select().from(projects).where(eq(projects.slug, slug)).limit(1);
    const project = rows[0];
    if (!project) return null;
    const [images, linkedServices] = await Promise.all([
      db.select().from(projectImages).where(eq(projectImages.projectId, project.id)).orderBy(asc(projectImages.sortOrder)),
      db
        .select({ id: services.id, title: services.title, slug: services.slug, excerpt: services.excerpt })
        .from(projectServices)
        .innerJoin(services, eq(services.id, projectServices.serviceId))
        .where(eq(projectServices.projectId, project.id)),
    ]);
    return { project, images, linkedServices };
  }, null);
}

export async function getProjectsForService(serviceId: string, limit = 3) {
  return safe(
    () =>
      db
        .select({
          id: projects.id,
          title: projects.title,
          slug: projects.slug,
          summary: projects.summary,
          category: projects.category,
          coverImage: projects.coverImage,
          completedAt: projects.completedAt,
        })
        .from(projectServices)
        .innerJoin(projects, eq(projects.id, projectServices.projectId))
        .where(and(eq(projectServices.serviceId, serviceId), eq(projects.isPublished, true)))
        .limit(limit),
    [],
  );
}

export async function getServicesForProject(projectId: string) {
  return safe(
    () =>
      db
        .select({ id: services.id, title: services.title, slug: services.slug, excerpt: services.excerpt })
        .from(projectServices)
        .innerJoin(services, eq(services.id, projectServices.serviceId))
        .where(eq(projectServices.projectId, projectId)),
    [],
  );
}

export async function getOtherProjects(currentSlug: string, limit = 2) {
  return safe(
    () =>
      db
        .select({
          id: projects.id,
          title: projects.title,
          slug: projects.slug,
          summary: projects.summary,
          category: projects.category,
          coverImage: projects.coverImage,
          completedAt: projects.completedAt,
        })
        .from(projects)
        .where(and(eq(projects.isPublished, true), sql`${projects.slug} <> ${currentSlug}`))
        .orderBy(asc(projects.sortOrder))
        .limit(limit),
    [],
  );
}

export async function getProjectCategories() {
  return safe(async () => {
    const rows = await db
      .selectDistinct({ category: projects.category })
      .from(projects)
      .where(eq(projects.isPublished, true))
      .orderBy(asc(projects.category));
    return rows.map((row) => row.category).filter(Boolean);
  }, []);
}

export async function getCategories() {
  return safe(
    () =>
      db
        .select()
        .from(categories)
        .where(eq(categories.isActive, true))
        .orderBy(asc(categories.sortOrder), asc(categories.name)),
    [],
  );
}

export type ProductWithCategory = {
  id: string;
  name: string;
  slug: string;
  sku: string;
  shortDescription: string;
  description: string;
  price: number;
  discountPrice: number | null;
  stock: number;
  imageUrl: string;
  features: string[];
  isFeatured: boolean;
  categoryName: string | null;
  categorySlug: string | null;
};

const productSelection = {
  id: products.id,
  name: products.name,
  slug: products.slug,
  sku: products.sku,
  shortDescription: products.shortDescription,
  description: products.description,
  price: products.price,
  discountPrice: products.discountPrice,
  stock: products.stock,
  imageUrl: products.imageUrl,
  features: products.features,
  isFeatured: products.isFeatured,
  categoryName: categories.name,
  categorySlug: categories.slug,
};

export async function getProducts(
  options: { category?: string; search?: string; sort?: string; featuredOnly?: boolean; limit?: number; includeOutOfStock?: boolean } = {},
): Promise<ProductWithCategory[]> {
  return safe(async () => {
    const where: SQL[] = [eq(products.isPublished, true)];
    if (options.featuredOnly) where.push(eq(products.isFeatured, true));
    if (options.category && options.category !== "all") where.push(eq(categories.slug, options.category));
    if (options.search) {
      const term = `%${options.search}%`;
      const clause = or(
        ilike(products.name, term),
        ilike(products.shortDescription, term),
        ilike(products.sku, term),
        ilike(products.description, term),
      );
      if (clause) where.push(clause);
    }
    if (!options.includeOutOfStock) where.push(sql`${products.stock} > 0 OR ${products.isPublished} = true`);

    const order =
      options.sort === "price-asc"
        ? asc(sql`COALESCE(${products.discountPrice}, ${products.price})`)
        : options.sort === "price-desc"
          ? desc(sql`COALESCE(${products.discountPrice}, ${products.price})`)
          : options.sort === "name"
            ? asc(products.name)
            : desc(products.isFeatured);

    return db
      .select(productSelection)
      .from(products)
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .where(and(...where))
      .orderBy(order, desc(products.createdAt))
      .limit(options.limit ?? 60);
  }, []);
}

export async function getProductBySlug(slug: string) {
  return safe(async () => {
    const rows = await db
      .select({
        ...productSelection,
        categoryId: products.categoryId,
      })
      .from(products)
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .where(and(eq(products.slug, slug), eq(products.isPublished, true)))
      .limit(1);
    const product = rows[0];
    if (!product) return null;
    const [images, related] = await Promise.all([
      db.select().from(productImages).where(eq(productImages.productId, product.id)).orderBy(asc(productImages.sortOrder)),
      db
        .select(productSelection)
        .from(products)
        .leftJoin(categories, eq(products.categoryId, categories.id))
        .where(and(eq(products.isPublished, true), product.categoryId ? eq(products.categoryId, product.categoryId) : sql`true`, sql`${products.id} <> ${product.id}`))
        .limit(3),
    ]);
    return { product, images, related };
  }, null);
}

export async function getTrainingCourses(limit = 12) {
  return safe(
    () =>
      db
        .select()
        .from(trainingCourses)
        .where(eq(trainingCourses.isPublished, true))
        .orderBy(asc(trainingCourses.sortOrder), asc(trainingCourses.startsOn))
        .limit(limit),
    [],
  );
}

export async function getFaqs(options: { homeOnly?: boolean } = {}) {
  return safe(async () => {
    const where: SQL[] = [eq(faqs.isPublished, true)];
    if (options.homeOnly) where.push(eq(faqs.showOnHome, true));
    return db.select().from(faqs).where(and(...where)).orderBy(asc(faqs.sortOrder), asc(faqs.question)).limit(80);
  }, []);
}

export async function getTermsSections() {
  return safe(
    () =>
      db
        .select()
        .from(termsSections)
        .where(eq(termsSections.isPublished, true))
        .orderBy(asc(termsSections.sortOrder)),
    [],
  );
}

export async function getTestimonials(limit = 6) {
  return safe(
    () =>
      db
        .select()
        .from(testimonials)
        .where(eq(testimonials.isPublished, true))
        .orderBy(asc(testimonials.sortOrder))
        .limit(limit),
    [],
  );
}

export async function getProductsByIds(ids: string[]) {
  if (!ids.length) return [];
  return safe(
    () =>
      db
        .select(productSelection)
        .from(products)
        .leftJoin(categories, eq(products.categoryId, categories.id))
        .where(inArray(products.id, ids)),
    [],
  );
}

export async function getOrderByReference(reference: string) {
  return safe(async () => {
    const rows = await db.select().from(orders).where(eq(orders.reference, reference.trim().toUpperCase())).limit(1);
    const order = rows[0];
    if (!order) return null;
    const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
    return { order, items };
  }, null);
}

export async function getFeaturedTestimonialCount() {
  return safe(async () => {
    const rows = await db.select({ count: sql<number>`count(*)::int` }).from(testimonials);
    return rows[0]?.count ?? 0;
  }, 0);
}
