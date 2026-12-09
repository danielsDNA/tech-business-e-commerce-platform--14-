/**
 * DanielsMrP Tech-Knowledge · database schema.
 *
 * Portable PostgreSQL schema authored with Drizzle ORM. The same tables can run
 * on a local PostgreSQL instance, Supabase, Neon, Railway or RDS. All monetary
 * amounts are integer UGX amounts (never floats) and order line prices are
 * historical snapshots so later catalogue edits never rewrite past orders.
 */
import {
  boolean,
  check,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
};

/* ------------------------------------------------------------------ auth --- */

export const profiles = pgTable(
  "profiles",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: text("email").notNull(),
    passwordHash: text("password_hash").notNull(),
    fullName: text("full_name").notNull().default("Administrator"),
    role: text("role").notNull().default("admin"),
    isActive: boolean("is_active").notNull().default(true),
    lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
    ...timestamps,
  },
  (table) => [uniqueIndex("profiles_email_uq").on(table.email)],
);

export const adminSessions = pgTable(
  "admin_sessions",
  {
    token: text("token").primaryKey(),
    profileId: uuid("profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("admin_sessions_profile_idx").on(table.profileId)],
);

/* -------------------------------------------------------------- catalogue --- */

export const categories = pgTable(
  "categories",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    description: text("description").notNull().default(""),
    imageUrl: text("image_url").notNull().default(""),
    sortOrder: integer("sort_order").notNull().default(0),
    isActive: boolean("is_active").notNull().default(true),
    ...timestamps,
  },
  (table) => [uniqueIndex("categories_slug_uq").on(table.slug)],
);

export const products = pgTable(
  "products",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    categoryId: uuid("category_id").references(() => categories.id, { onDelete: "set null" }),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    sku: text("sku").notNull(),
    shortDescription: text("short_description").notNull().default(""),
    description: text("description").notNull().default(""),
    price: integer("price").notNull(),
    discountPrice: integer("discount_price"),
    stock: integer("stock").notNull().default(0),
    imageUrl: text("image_url").notNull().default(""),
    features: jsonb("features").$type<string[]>().notNull().default([]),
    isFeatured: boolean("is_featured").notNull().default(false),
    isPublished: boolean("is_published").notNull().default(true),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("products_slug_uq").on(table.slug),
    uniqueIndex("products_sku_uq").on(table.sku),
    index("products_category_idx").on(table.categoryId),
    index("products_published_idx").on(table.isPublished),
  ],
);

export const productImages = pgTable(
  "product_images",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    url: text("url").notNull(),
    alt: text("alt").notNull().default(""),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (table) => [index("product_images_product_idx").on(table.productId)],
);

/* --------------------------------------------------------------- services --- */

export const services = pgTable(
  "services",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    title: text("title").notNull(),
    slug: text("slug").notNull(),
    excerpt: text("excerpt").notNull().default(""),
    description: text("description").notNull().default(""),
    icon: text("icon").notNull().default("network"),
    imageUrl: text("image_url").notNull().default(""),
    benefits: jsonb("benefits").$type<string[]>().notNull().default([]),
    deliverables: jsonb("deliverables").$type<string[]>().notNull().default([]),
    startingPrice: integer("starting_price"),
    priceMax: integer("price_max"),
    isFeatured: boolean("is_featured").notNull().default(false),
    isPublished: boolean("is_published").notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
    ...timestamps,
  },
  (table) => [uniqueIndex("services_slug_uq").on(table.slug)],
);

export const serviceRequests = pgTable(
  "service_requests",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    serviceId: uuid("service_id").references(() => services.id, { onDelete: "set null" }),
    name: text("name").notNull(),
    email: text("email").notNull().default(""),
    phone: text("phone").notNull(),
    location: text("location").notNull().default(""),
    preferredContact: text("preferred_contact").notNull().default("WhatsApp"),
    preferredDate: date("preferred_date"),
    budget: text("budget").notNull().default(""),
    description: text("description").notNull(),
    status: text("status").notNull().default("new"),
    adminNotes: text("admin_notes").notNull().default(""),
    ...timestamps,
  },
  (table) => [index("service_requests_status_idx").on(table.status)],
);

/* ------------------------------------------------------------------ work --- */

export const projects = pgTable(
  "projects",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    title: text("title").notNull(),
    slug: text("slug").notNull(),
    summary: text("summary").notNull().default(""),
    description: text("description").notNull().default(""),
    category: text("category").notNull().default("Networking"),
    client: text("client").notNull().default(""),
    location: text("location").notNull().default(""),
    technologies: jsonb("technologies").$type<string[]>().notNull().default([]),
    challenges: text("challenges").notNull().default(""),
    solutions: text("solutions").notNull().default(""),
    completedAt: date("completed_at"),
    coverImage: text("cover_image").notNull().default(""),
    isFeatured: boolean("is_featured").notNull().default(false),
    isPublished: boolean("is_published").notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
    ...timestamps,
  },
  (table) => [uniqueIndex("projects_slug_uq").on(table.slug)],
);

export const projectImages = pgTable(
  "project_images",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    url: text("url").notNull(),
    alt: text("alt").notNull().default(""),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (table) => [index("project_images_project_idx").on(table.projectId)],
);

export const projectServices = pgTable(
  "project_services",
  {
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    serviceId: uuid("service_id")
      .notNull()
      .references(() => services.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.projectId, table.serviceId] })],
);

/* --------------------------------------------------------------- commerce --- */

export const customers = pgTable(
  "customers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    email: text("email").notNull().default(""),
    phone: text("phone").notNull(),
    address: text("address").notNull().default(""),
    district: text("district").notNull().default(""),
    notes: text("notes").notNull().default(""),
    ...timestamps,
  },
  (table) => [
    index("customers_phone_idx").on(table.phone),
    index("customers_email_idx").on(table.email),
  ],
);

export const orders = pgTable(
  "orders",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    reference: text("reference").notNull(),
    customerId: uuid("customer_id").references(() => customers.id, { onDelete: "set null" }),
    customerName: text("customer_name").notNull(),
    email: text("email").notNull().default(""),
    phone: text("phone").notNull(),
    address: text("address").notNull().default(""),
    district: text("district").notNull().default(""),
    instructions: text("instructions").notNull().default(""),
    paymentMethod: text("payment_method").notNull().default("cash_on_delivery"),
    paymentStatus: text("payment_status").notNull().default("unpaid"),
    status: text("status").notNull().default("pending"),
    channel: text("channel").notNull().default("online"),
    subtotal: integer("subtotal").notNull(),
    deliveryFee: integer("delivery_fee").notNull().default(0),
    total: integer("total").notNull(),
    adminNotes: text("admin_notes").notNull().default(""),
    paymentProofUrl: text("payment_proof_url").notNull().default(""),
    paymentProofNote: text("payment_proof_note").notNull().default(""),
    paymentProofUploadedAt: timestamp("payment_proof_uploaded_at", { withTimezone: true }),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("orders_reference_uq").on(table.reference),
    index("orders_status_idx").on(table.status),
    index("orders_phone_idx").on(table.phone),
  ],
);

export const orderItems = pgTable(
  "order_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    productId: uuid("product_id").references(() => products.id, { onDelete: "set null" }),
    name: text("name").notNull(),
    sku: text("sku").notNull().default(""),
    imageUrl: text("image_url").notNull().default(""),
    unitPrice: integer("unit_price").notNull(),
    quantity: integer("quantity").notNull(),
    lineTotal: integer("line_total").notNull(),
  },
  (table) => [index("order_items_order_idx").on(table.orderId)],
);

export const orderStatusHistory = pgTable(
  "order_status_history",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    status: text("status").notNull(),
    note: text("note").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("order_status_history_order_idx").on(table.orderId)],
);

export const quotes = pgTable(
  "quotes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    reference: text("reference").notNull(),
    clientName: text("client_name").notNull(),
    companyName: text("company_name").notNull().default(""),
    clientEmail: text("client_email").notNull(),
    clientPhone: text("client_phone").notNull().default(""),
    sourceType: text("source_type").notNull().default("manual"),
    sourceId: uuid("source_id"),
    items: jsonb("items").$type<{ description: string; quantity: number; unitPrice: number }[]>().notNull().default([]),
    subtotal: integer("subtotal").notNull().default(0),
    discount: integer("discount").notNull().default(0),
    tax: integer("tax").notNull().default(0),
    total: integer("total").notNull().default(0),
    validUntil: date("valid_until"),
    status: text("status").notNull().default("draft"),
    terms: text("terms").notNull().default(""),
    notes: text("notes").notNull().default(""),
    theme: text("theme").notNull().default("modern-corporate"),
    design: jsonb("design").$type<Record<string, unknown>>().notNull().default({}),
    createdBy: uuid("created_by").references(() => profiles.id, { onDelete: "set null" }),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("quotes_reference_uq").on(table.reference),
    index("quotes_status_idx").on(table.status),
    index("quotes_client_email_idx").on(table.clientEmail),
  ],
);

/* ------------------------------------------------------------ engagement --- */

export const testimonials = pgTable("testimonials", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  role: text("role").notNull().default(""),
  quote: text("quote").notNull(),
  rating: integer("rating").notNull().default(5),
  avatarUrl: text("avatar_url").notNull().default(""),
  isPublished: boolean("is_published").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  ...timestamps,
});

export const messages = pgTable(
  "messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    email: text("email").notNull().default(""),
    phone: text("phone").notNull().default(""),
    subject: text("subject").notNull().default("Website inquiry"),
    message: text("message").notNull(),
    status: text("status").notNull().default("new"),
    ...timestamps,
  },
  (table) => [index("messages_status_idx").on(table.status)],
);

export const customerReplies = pgTable(
  "customer_replies",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    inquiryId: uuid("inquiry_id").references(() => messages.id, { onDelete: "cascade" }),
    serviceRequestId: uuid("service_request_id").references(() => serviceRequests.id, { onDelete: "cascade" }),
    recipientEmail: text("recipient_email").notNull(),
    subject: text("subject").notNull(),
    body: text("body").notNull(),
    sentAt: timestamp("sent_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("customer_replies_inquiry_idx").on(table.inquiryId),
    index("customer_replies_service_request_idx").on(table.serviceRequestId),
    check("customer_replies_single_target_chk", sql`num_nonnulls(${table.inquiryId}, ${table.serviceRequestId}) = 1`),
  ],
);

export const trainingCourses = pgTable(
  "training_courses",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    title: text("title").notNull(),
    slug: text("slug").notNull(),
    summary: text("summary").notNull().default(""),
    description: text("description").notNull().default(""),
    mode: text("mode").notNull().default("online"),
    level: text("level").notNull().default("Beginner"),
    duration: text("duration").notNull().default(""),
    startsOn: date("starts_on"),
    schedule: text("schedule").notNull().default(""),
    fee: integer("fee").notNull().default(0),
    seats: integer("seats").notNull().default(0),
    imageUrl: text("image_url").notNull().default(""),
    highlights: jsonb("highlights").$type<string[]>().notNull().default([]),
    isRegistrationOpen: boolean("is_registration_open").notNull().default(true),
    isPublished: boolean("is_published").notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
    ...timestamps,
  },
  (table) => [uniqueIndex("training_courses_slug_uq").on(table.slug)],
);

export const trainingRegistrations = pgTable(
  "training_registrations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    courseId: uuid("course_id").references(() => trainingCourses.id, { onDelete: "set null" }),
    name: text("name").notNull(),
    email: text("email").notNull().default(""),
    phone: text("phone").notNull(),
    mode: text("mode").notNull().default("online"),
    message: text("message").notNull().default(""),
    status: text("status").notNull().default("new"),
    adminNotes: text("admin_notes").notNull().default(""),
    ...timestamps,
  },
  (table) => [index("training_registrations_status_idx").on(table.status)],
);

export const trainingCertificates = pgTable(
  "training_certificates",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    registrationId: uuid("registration_id")
      .notNull()
      .references(() => trainingRegistrations.id, { onDelete: "cascade" }),
    certificateNumber: text("certificate_number").notNull(),
    studentName: text("student_name").notNull(),
    courseTitle: text("course_title").notNull(),
    completedOn: date("completed_on").notNull(),
    verificationCode: uuid("verification_code").notNull().defaultRandom(),
    theme: text("theme").notNull().default("elegant-minimal"),
    design: jsonb("design").$type<Record<string, unknown>>().notNull().default({}),
    issuedAt: timestamp("issued_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("training_certificates_registration_uq").on(table.registrationId),
    uniqueIndex("training_certificates_number_uq").on(table.certificateNumber),
    uniqueIndex("training_certificates_verification_uq").on(table.verificationCode),
  ],
);

export const faqs = pgTable(
  "faqs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    question: text("question").notNull(),
    answer: text("answer").notNull(),
    category: text("category").notNull().default("General"),
    keywords: text("keywords").notNull().default(""),
    showOnHome: boolean("show_on_home").notNull().default(false),
    useInChatbot: boolean("use_in_chatbot").notNull().default(true),
    isPublished: boolean("is_published").notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
    ...timestamps,
  },
  (table) => [index("faqs_published_idx").on(table.isPublished)],
);

export const termsSections = pgTable(
  "terms_sections",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    title: text("title").notNull(),
    body: text("body").notNull().default(""),
    sortOrder: integer("sort_order").notNull().default(0),
    isPublished: boolean("is_published").notNull().default(true),
    ...timestamps,
  },
  (table) => [index("terms_sections_published_idx").on(table.isPublished)],
);

export const subscribers = pgTable(
  "subscribers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: text("email").notNull(),
    unsubscribeToken: uuid("unsubscribe_token").notNull().defaultRandom(),
    source: text("source").notNull().default("website"),
    isActive: boolean("is_active").notNull().default(true),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("subscribers_email_uq").on(table.email),
    uniqueIndex("subscribers_unsubscribe_token_uq").on(table.unsubscribeToken),
  ],
);

export const designTemplates = pgTable(
  "design_templates",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    type: text("type").notNull(),
    name: text("name").notNull(),
    theme: text("theme").notNull(),
    design: jsonb("design").$type<Record<string, unknown>>().notNull(),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("design_templates_type_name_uq").on(table.type, table.name),
    index("design_templates_type_idx").on(table.type),
  ],
);

export const emailCampaigns = pgTable(
  "email_campaigns",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    subject: text("subject").notNull(),
    previewText: text("preview_text").notNull().default(""),
    content: jsonb("content").$type<Record<string, unknown>>().notNull(),
    theme: text("theme").notNull().default("modern-corporate"),
    status: text("status").notNull().default("draft"),
    recipientCount: integer("recipient_count").notNull().default(0),
    sentCount: integer("sent_count").notNull().default(0),
    createdBy: uuid("created_by").references(() => profiles.id, { onDelete: "set null" }),
    sentAt: timestamp("sent_at", { withTimezone: true }),
    ...timestamps,
  },
  (table) => [index("email_campaigns_status_idx").on(table.status)],
);

export const emailCampaignDeliveries = pgTable(
  "email_campaign_deliveries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    campaignId: uuid("campaign_id").notNull().references(() => emailCampaigns.id, { onDelete: "cascade" }),
    subscriberId: uuid("subscriber_id").notNull().references(() => subscribers.id, { onDelete: "cascade" }),
    status: text("status").notNull().default("pending"),
    error: text("error").notNull().default(""),
    sentAt: timestamp("sent_at", { withTimezone: true }),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("email_campaign_deliveries_campaign_subscriber_uq").on(table.campaignId, table.subscriberId),
    index("email_campaign_deliveries_campaign_idx").on(table.campaignId),
  ],
);

export const siteSettings = pgTable("site_settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").$type<unknown>().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export type Product = typeof products.$inferSelect;
export type Category = typeof categories.$inferSelect;
export type Service = typeof services.$inferSelect;
export type Project = typeof projects.$inferSelect;
export type Testimonial = typeof testimonials.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type OrderItem = typeof orderItems.$inferSelect;
export type Message = typeof messages.$inferSelect;
export type ServiceRequest = typeof serviceRequests.$inferSelect;
export type Customer = typeof customers.$inferSelect;
export type Profile = typeof profiles.$inferSelect;
export type TrainingCourse = typeof trainingCourses.$inferSelect;
export type TrainingRegistration = typeof trainingRegistrations.$inferSelect;
export type Faq = typeof faqs.$inferSelect;
export type TermsSection = typeof termsSections.$inferSelect;
