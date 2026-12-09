# DanielsMrP Tech-Knowledge — Technology Business & E‑Commerce Platform

A production-ready, fully dynamic full-stack platform for **DanielsMrP Tech-Knowledge**: a technology services business, portfolio, service marketplace and online IT store priced in **UGX**.

Every public page is driven by the database, and the owner manages products, categories, inventory, orders, customers, services, portfolio, testimonials, inquiries, service requests, website copy, design template and SEO from a private administration dashboard — without touching source code.

> **Design language:** the official DanielsMrP palette (logo red ring `#E5242A`, navy `#0A1A3C`, brand blue `#0B5CE0`, cyan `#22B8F0`) on a midnight canvas, with signature outlined "cross" cards, an overlapping-disc hero panel, glassmorphism, editorial typography, GSAP scroll choreography and a marquee ticker. Three switchable visual templates are included.

## Deployment status

**Vercel/Supabase deployment is pending:** the build needs database settings. No Supabase data has been changed and the app has not been deployed. Follow §13 to configure the required environment variables, apply the schema to staging, and test before production.

### Email delivery (Resend)
Transactional email is handled by [Resend](https://resend.com) in `src/lib/email.ts`. Four flows ship today:

| Flow | Trigger | Recipient |
| --- | --- | --- |
| Order received | `POST /api/checkout` | Customer (and owner alert) |
| Order status change | Admin updates an order | Customer |
| New inquiry | `POST /api/contact` | Owner (and acknowledgement to sender) |
| Subscription welcome | `POST /api/subscribe` | Subscriber (stored in `subscribers` for future campaigns) |

Environment variables:

```env
RESEND_API_KEY=re_...
RESEND_FROM_EMAIL=onboarding@resend.dev   # or hello@yourdomain.com after DNS verification
RESEND_FROM_NAME=DanielsMrP Tech-Knowledge
ORDERS_NOTIFY_EMAIL=orders@danielsmrp.com
INQUIRY_NOTIFY_EMAIL=hello@danielsmrp.com
```

Sending is best-effort: without a key, or if Resend rejects a message, the order or form still succeeds and the failure is logged. Copy, sender name, sender address, notification inbox, footer line and the two on/off switches are editable in **Settings → Email (Resend)**.

### FAQ and chat assistant
* `/faq` renders every published question with category filters, search and an accessible accordion, plus FAQPage structured data.
* The floating assistant (bottom-left) answers from the same FAQ list using keyword scoring against each question plus its comma-separated keywords; it also searches live services, products (with real stock and price) and training intakes, and falls back to a WhatsApp handoff. No external AI service is called, so it cannot invent prices.
* Admin: **FAQ & chatbot answers** for CRUD (question, answer, category, keywords, show-on-home, use-in-chatbot, published, order) and **Settings → Chatbot** for on/off, titles, greeting, placeholder, fallback copy, WhatsApp label and up to six quick-reply buttons.

### Motion layer
`src/components/site/tech-backdrop.tsx` renders a fixed, pointer-events-none backdrop: a drifting technical grid, a slow scan line, two counter-rotating orbit rings, coloured signal dots and a cursor spotlight that eases toward the pointer. `AnimatedCursor` adds a red dot plus a cyan trailing ring that expands and turns lime over links and buttons. Both are disabled automatically for touch devices and `prefers-reduced-motion`. The site header is theme-aware (white bar with dark links in light mode, black bar with white links in dark mode) and hides on scroll down.

### Brand lockup, buttons and popups
* The header and footer lockup renders the company name from **Settings → Brand → name** and the second line from **Descriptor under the name** (`subBrand`, default "Tech-Knowledge"). The descriptor is laid out with `justify-between` so it spans exactly the same width as the wordmark, and no hyphen is used anywhere.
* Blue actions (Start a project, Buy now, promotion strip, chat launcher) are **solid** `#0B5CE0` with a lighter `#1668F0` hover. Red remains the general primary action.
* Opening the **Ask Me** assistant raises a full-screen veil (blur + dim) above the page and header so only the chat stays sharp; clicking the veil closes it. The mobile menu uses the same treatment.
* Floating actions are compact: a small "Ask Me" pill (bottom-left) and a smaller circular WhatsApp button (bottom-right). Scrolling gives the WhatsApp button a clean lift-and-settle with a single soft ring. There is no water trail or splash.

### Terms and policies
`/terms` is generated from the `terms_sections` table. Each record is one numbered clause with a title, body, sort order and publish flag, so the owner edits legal text entirely from **Control room → Terms & policies** and it appears on the public page immediately (verified end to end).

### Colour system
Black canvas with the official logo palette: red `#E5242A`, white, brand blue `#0B5CE0`, cyan `#22B8F0` and lime `#C6F542`. Red carries primary actions and prices, lime carries confirmation actions, and every card/button follows a two-round/two-sharp corner rule of `1.35rem 0 1.35rem 0` (form fields use rounded top corners and sharp bottom corners). Social icons take each platform's real brand colour on hover, WhatsApp links show the icon only, and the navbar is solid, auto-hides on scroll down and reveals on scroll up.

### Infographic, process and value design
* **About page** opens with a personal infographic (`src/components/site/about-infographic.tsx`): portrait ring in the centre, colour profile/education/experience chips, contact nodes, skill meters and a "beyond work" row. Driven by About settings, including **Infographic skills** (`Label | percent`) and **Beyond work** (`Label | icon`).
* **How we work** uses a radial process (`src/components/site/process-radial.tsx`) matching the approved reference: dark hub with segmented red arcs and "our PROCESS" lettering, a curved connector with dot endpoints, and red pill stages with black icon discs (gathering, structure, design, build, testing, launch). Stages and descriptions come from *Settings → Homepage → Process steps*; the wheel, hover lift and scroll reveal are animated.
* **Core values** render as alternating light/dark banners with a gold chevron (`src/components/site/value-banners.tsx`).
* **Primary CTAs** ("Start a project", "Request a quotation", "Request a quote", "Reserve a seat", checkout and enquiry submits) all share `src/components/ui/cta-button.tsx` / the `.cta-red` style: sharp corners, red fill, animated sweeping border and light sweep on hover.
* **Product cards** are identical on the homepage, store listing and related products, with clear stock/discount badges plus **Add to cart**, **Buy now** and **View product** actions. Buy now resolves price and stock server-side before seeding the cart.
* Cards use a half-round/half-sharp corner treatment; the navigation bar is fully opaque once scrolled; every price follows the configured UGX or USD currency.

### Training & online studies
`/training` publishes upcoming and ongoing classes with mode (online, on-site, hybrid, self-paced), start date, schedule, duration, seats, fee and highlights, plus a registration form (`/api/training-registration`). The owner manages everything under **Control room → Training & studies** and reviews applicants in **Training registrations**.

### UI elements and credits
Reusable interface elements adapted from Uiverse.io (MIT licensed). Each adaptation keeps the original look, animation and behaviour, with scoped `uv-` class names and colours driven by the site's design tokens so they work in every template and colour mode.

| Element | File | Credit |
| --- | --- | --- |
| Framed fill button | `src/components/ui/frame-button.tsx` | From Uiverse.io by **adamgiebl** · [curly-wombat-58](https://uiverse.io/adamgiebl/curly-wombat-58) |
| Neon bracket button ("Start a project") | `src/components/ui/neon-button.tsx` | From Uiverse.io by **Cornerstone-04** · [helpless-cheetah-32](https://uiverse.io/Cornerstone-04/helpless-cheetah-32) |
| Search bar | `src/components/ui/search-bar.tsx` | From Uiverse.io by **TimTrayler** · [orange-bat-25](https://uiverse.io/TimTrayler/orange-bat-25) |
| Animated blob card | `src/components/site/blob-product-card.tsx` | From Uiverse.io by **dylanharriscameron** · [stupid-mole-90](https://uiverse.io/dylanharriscameron/stupid-mole-90) |

MIT License notices are kept at the top of each adapted file. Additional in-house components: bracket-corner reason cards (`src/components/site/reason-cards.tsx`), the editorial capability index (`src/components/site/service-index.tsx`) and the real cart glyph (`src/components/brand/cart-glyph.tsx`).

### Brand assets
* `public/brand/logo.svg` is a vector reproduction of the official lockup (red ring, layered D, navy/blue wordmark, "Tech-knowledge" descriptor). The header, footer, admin and login screens use the inline React version (`src/components/brand/logo.tsx`) so it stays crisp at any size.
* Upload the official logo file in **Settings → Brand & contact → Official brand logo** and it replaces every mark automatically. The logo's colours drive the design tokens.

---

## 1. Feature summary

### Public website
| Module | What it does |
| --- | --- |
| Homepage | Cinematic hero (drifting/parallaxing image or video), owner photo circle, editable advertisement banner, logo mark, price-range capability cards, featured work, store preview, why-us, animated statistics, process, testimonials, contact CTA, floating WhatsApp button with the official glyph |
| About | Story, mission, vision, values, capabilities, experience, education, certifications, statistics |
| Services | Dynamic index + individual pages with benefits, deliverables, indicative pricing, related projects and a service-request form |
| Portfolio | Search + category filtering, case-study pages with galleries, technologies, challenges/solutions, related services and next-project links |
| Store | Category filters, Google-style search (name/description/SKU), sorting, animated blob product cards, stock badges, discount pricing, related products, product schema.org data |
| Cart | Persistent (localStorage), quantity controls, live totals, delivery thresholds, WhatsApp order summary |
| Checkout | Customer & delivery details, admin-defined payment methods, **server-validated** stock and prices, order creation, WhatsApp confirmation, then a secure screenshot upload so payment can be verified |
| Order tracking | Reference + phone/email verification with full status history |
| Training | Upcoming and ongoing classes, registration form, admin-managed intakes |
| Gallery | Admin-managed photo gallery of field work (upload or URL, optional captions) |
| Terms | Admin-managed terms and conditions with a contents index |
| FAQ | Searchable, filterable accordion of owner-managed questions with structured data |
| Contact | General inquiry form and structured service-request form, contact cards, WhatsApp, map link |
| Extras | Dark/light mode, three templates, custom 404, XML sitemap, robots.txt, Open Graph metadata, structured data, accessible forms and loading/empty/error states |

### Administration (`/control-room`)
* Overview with verified revenue vs outstanding value, orders, stock value, low-stock list, best sellers, latest requests.
* Generic CRUD for **products, categories, services, projects, testimonials, service requests, messages, customers** with search, publish flags, image upload, delete confirmation.
* **Orders**: filter, inspect items and history, update fulfilment/payment status, internal notes, "mark paid & processing", automatic restock on cancellation.
* **Client follow-up**: reply to inquiries and service requests by email, with a saved reply history.
* **Quotations**: create manually or from a request/inquiry, edit line items and totals, download a designed PDF, or email the PDF to the client.
* **Training**: register learners manually, mark completion, and issue downloadable themed certificates.
* **Design studio**: three reusable themes (Elegant Minimal, Modern Corporate, Luxury Creative), editable typography/colours/layout/images, live preview, saved templates, PNG/JPG/PDF export.
* **Gallery**: upload photos, optionally caption them, and reorder the public gallery.
* **Email campaigns**: preview a designed email, explicitly confirm broadcasts to active subscribers, and provide an unsubscribe confirmation link. Campaign delivery is tracked per subscriber to avoid re-sending successful deliveries when retrying failures.
* **Content editor**: brand & contacts, display currency + exchange rate, social links (only configured networks render), announcement bar, hero copy, owner portrait, advertisement banner, background image/video, all homepage headings, process steps, statistics, about page, SEO, design template, store/payment settings.
* **Security**: change password, security posture checklist.
* No public admin link anywhere on the public site (documented below).

---

## 2. Technology stack

* **Next.js 16 (App Router)** + React 19 + TypeScript
* **Tailwind CSS v4** design tokens with dark/light themes and three template presets
* **GSAP + ScrollTrigger** for scroll choreography (dynamically imported, respects `prefers-reduced-motion`)
* **Lucide React** icons
* **PostgreSQL** with **Drizzle ORM** (schema in `src/db/schema.ts`)
* **Zod** validation on every public write endpoint
* **scrypt** password hashing (Node crypto) + database-backed server sessions
* Server Actions for administration, Route Handlers for public write/read APIs

The project uses a **portable PostgreSQL** database layer (`DATABASE_URL`), so it runs equally well on local PostgreSQL, **Supabase**, Neon, Railway, RDS or any managed Postgres. Supabase-specific integration is limited to optional file storage. See §10 for Supabase and other-database instructions.

---

## 3. Quick start (local development)

```bash
# 1. Install dependencies
npm install

# 2. Copy the guide template to an ignored local file, then set DATABASE_URL
#    and ADMIN_PASSWORD. Use either .env or .env.local.
cp .env.example .env
# On Windows PowerShell use: Copy-Item .env.example .env

# 3. Create the local schema
npx drizzle-kit push

# 4. Seed development demonstration content + the administrator account (idempotent)
node scripts/seed.mjs

# 5. Run the development server
npm run dev            # http://localhost:3000

# 6. Production checks
npx next typegen
npm exec tsc -- --noEmit
npm run build
npm run start
```

### Validation checklist (must pass before deploying)
```bash
npx next typegen
npm exec tsc -- --noEmit
npm run build
curl -s http://localhost:3000/api/health   # {"ok":true}
```

---

## 4. Administrator access (kept off the public site)

The dashboard is intentionally **not linked** from the header, footer, sitemap or robots file. The routes disallow crawlers.

| Item | Value |
| --- | --- |
| Login URL | **`/control-room/login`** |
| Dashboard | `/control-room` |
| Recommended email | `admin@danielsmrp.com` (configurable) |
| Initial password | Set `ADMIN_PASSWORD` before first login or running the seed script |

Use a unique password with at least 12 characters. Do not reuse a password from another service.

### How the first administrator is created
1. `node scripts/seed.mjs` inserts the admin using `ADMIN_EMAIL` / `ADMIN_PASSWORD`, or
2. On the first successful login, if no profile exists the server bootstraps one from `ADMIN_EMAIL` / `ADMIN_PASSWORD`. There is no built-in password fallback.

There is **no public registration**. Sessions are stored in `admin_sessions`, expire after 12 hours and are verified server-side on every protected page, server action and upload request.

---

## 5. Environment variables

A variable guide is committed as **`.env.example`**. It contains no API keys or production credentials. Copy it to the ignored `.env` or `.env.local` file for local development:

```bash
cp .env.example .env
```

On Windows PowerShell use `Copy-Item .env.example .env`. Next.js and `drizzle.config.ts` read `.env` and `.env.local`. Put real local values only in that ignored copy; for deployment, add them in Vercel **Project → Settings → Environment Variables**. Never commit `.env` or `.env.local`.

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | ✅ | PostgreSQL connection string (local, Supabase, Neon, RDS…) |
| `MIGRATION_DATABASE_URL` | recommended in hosted environments | Direct or session-pooler URL used only by Drizzle migration commands |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | yes for first admin | Initial administrator credentials; password must be unique and at least 12 characters |
| `COOKIE_SECURE` | yes in production | Set `true` on HTTPS production to mark the session cookie `Secure` |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | when using Supabase Storage | Server-only URL/key for uploads; never expose the key with a `NEXT_PUBLIC_` prefix |
| `UPLOAD_DRIVER` | yes on Vercel | Use `supabase`; local disk is only supported outside production |
| `NEXT_PUBLIC_GOOGLE_ANALYTICS_ID` | optional | GA4 measurement ID, such as `G-XXXXXXXXXX` |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | optional | Google Search Console HTML-tag verification token |
| `NEXT_PUBLIC_ENABLE_VERCEL_ANALYTICS` | optional | Set `true` to load Vercel Web Analytics |
| `NEXT_PUBLIC_ENABLE_VERCEL_SPEED_INSIGHTS` | optional | Set `true` to load Vercel Speed Insights |
| `RESEND_API_KEY` | optional | Resend API key for transactional email |
| `ORDERS_NOTIFY_EMAIL`, `INQUIRY_NOTIFY_EMAIL` | optional | Owner inbox overrides for new order and inquiry alerts |
| `REQUESTS_NOTIFY_EMAIL`, `TRAINING_NOTIFY_EMAIL` | optional | Owner inbox overrides for service request and training registration alerts |
| `ADMIN_SESSION_SECRET` | recommended | HMAC-signs administrator session cookies |
| `NEXT_PUBLIC_PUBLIC_URL`, `NEXT_PUBLIC_API_URL` | yes in hosted environments | Public site and API base URLs for the current environment |
| `UPLOAD_DRIVER` | yes on Vercel | Set to `supabase`; local disk is not persistent in production |
| `COOKIE_SECURE` | yes in production | Set to `true` for HTTPS session cookies |
| `PAYMENT_WEBHOOK_SECRET` | optional | HMAC secret for `/api/payments/webhook`; endpoint returns 503 until set |

`DATABASE_URL` must be set before the production build can collect page data. `.env` and `.env.local` are ignored by Git; only `.env.example` is committed.

---

## 6. Database architecture

Schema: `src/db/schema.ts` — UUID primary keys, foreign keys, indexes, constraints, timestamps and deliberate deletion policies.

```
profiles ─┬─< admin_sessions
categories ─< products ─< product_images
products ─< order_items >─ orders >─ customers
orders ─< order_status_history
services ─< service_requests
projects ─< project_images
projects >─< services        (project_services)
testimonials, messages, site_settings
```

Key rules:
* All money is an **integer UGX amount** (`price`, `discount_price`, `subtotal`, `delivery_fee`, `total`, `unit_price`, `line_total`).
* `order_items` stores a **historical snapshot** of name, SKU, image and unit price — editing or deleting a product never rewrites history (`product_id` is `ON DELETE SET NULL`).
* Stock decrements inside a transaction with `SELECT … FOR UPDATE`, so concurrent checkouts cannot oversell.
* Cancelling an order through the dashboard returns its items to stock.
* `site_settings` stores JSON per section, deep-merged over typed defaults in `src/lib/settings.ts`, so adding a new setting never breaks existing data.

### Migration files and default data (committed)
The repository ships reviewable SQL migrations in `drizzle/`:

| File | Purpose |
| --- | --- |
| `drizzle/0000_ordinary_millenium_guard.sql` | Complete schema: tables, foreign keys, indexes, constraints |
| `drizzle/0001_default_data.sql` | Default content (categories, products, services, projects, images, testimonial, FAQ, terms, training, site settings) |
| `drizzle/0002_auto_seed_rls_storage.sql` | `dmp_ensure_default_data()` (auto seed), Row Level Security on all 22 tables with 32 policies, and Supabase media buckets + policies |
| `drizzle/20261209164440_admin_workflows.sql` | Quote, reply, certificate, design-template and campaign-delivery tables; subscriber unsubscribe tokens |
| `drizzle/20261209164651_workflow_constraints.sql` | Reply-target integrity check and service-role-only RLS policies for new private tables |
| `drizzle/meta/` | Drizzle's migration journal/snapshots |

`0001_default_data.sql` is **idempotent**: every statement is guarded by its natural key (`slug`, `sku`, `question`, `title`, `key`) so re-running it never duplicates rows or overwrites content the owner has already edited. Verified by applying both files to an empty database and re-running the data file: counts stay identical.

```bash
# fresh database: schema, default content, then auto seed + security
psql "$DATABASE_URL" -f drizzle/0000_ordinary_millenium_guard.sql
psql "$DATABASE_URL" -f drizzle/0001_default_data.sql
psql "$DATABASE_URL" -f drizzle/0002_auto_seed_rls_storage.sql
psql "$DATABASE_URL" -f drizzle/20261209164440_admin_workflows.sql
psql "$DATABASE_URL" -f drizzle/20261209164651_workflow_constraints.sql

# administrator (hashes the password with scrypt)
ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='a strong password' node scripts/seed.mjs

# or, with Drizzle's own runner
npx drizzle-kit migrate
```

### Automatic default data and security (migration 0002)
`drizzle/0002_auto_seed_rls_storage.sql` keeps a fresh or restored database self sufficient:

* **`dmp_ensure_default_data()`** is a `security definer` PL/pgSQL function holding the entire default catalogue and content. It runs at the end of the migration and can be called any time (`select dmp_ensure_default_data();`) after a restore. Every insert is guarded by its natural key, so it never duplicates rows or overwrites owner edits. Applying `0002` alone to an empty schema seeds 14 products, 10 services, 6 projects, 8 FAQs, 10 policy sections, 3 training intakes and the site settings.
* **Row Level Security** is enabled on all 22 tables with 32 policies: `anon` and `authenticated` may `select` published marketing rows only (`products`, `services`, `projects`, images, testimonials, FAQs, terms, training, active categories), while orders, customers, messages, service requests, registrations, subscribers, profiles and sessions have **no** anonymous policy. The trusted `service_role` (and the table owner the app connects as) keeps full access, so the website and dashboard are unaffected.
* **Roles** `anon`, `authenticated` and `service_role` are created as login-less groups when missing, so the same file applies to plain PostgreSQL and to Supabase unchanged.
* **Media buckets** (`brand-assets`, `product-images`, `project-images`, `service-images`, `payment-proofs`) are created with public read for the four marketing buckets and service-role-only writes; `payment-proofs` stays private. The block is skipped automatically when the `storage` schema is absent.

Verify after applying:

```sql
select * from dmp_ensure_default_data();
select tablename, rowsecurity from pg_tables where schemaname = 'public' order by tablename;
select id, public from storage.buckets order by id;
```

### Applying schema changes after edits
```bash
npx drizzle-kit push        # fast local/prototype sync
npx drizzle-kit generate    # writes a new numbered file into drizzle/
npx drizzle-kit migrate     # applies pending migrations
```
Commit generated migrations to Git for production change control. The two admin workflow migrations above are tracked by Drizzle; apply them to an existing database after `0002_auto_seed_rls_storage.sql`. Do not apply remotely until the target is backed up and confirmed.

### Everything the default data seeds is editable
Nothing is hard-coded in the website. Each seeded record maps to a dashboard screen:

| Default data | Admin screen |
| --- | --- |
| Categories, products, stock, prices, galleries | Control room → Products / Categories |
| Services, benefits, deliverables, price ranges | Control room → Services |
| Portfolio projects, technologies, galleries | Control room → Portfolio |
| Testimonials | Control room → Testimonials |
| FAQ answers + chatbot knowledge | Control room → FAQ & chatbot |
| Terms and conditions | Control room → Terms & policies |
| Training intakes and registrations | Control room → Training & studies / Registrations |
| Hero copy, advertisement banner, portrait, background | Settings → Hero |
| Why us cards, process steps, statistics, section headings | Settings → Homepage |
| About infographic, skills, values, credentials | Settings → About page |
| Photo gallery | Settings → Photo gallery |
| Currency, delivery fee, logo, contacts, socials | Settings → Brand & contact |
| Chatbot copy and quick replies | Settings → Chatbot |
| Sender name/address, notification inbox, email toggles | Settings → Email (Resend) |
| Payment methods, checkout switches | Settings → Store & payments |
| Meta title/description, Open Graph image | Settings → SEO |
| Template and default colour mode | Settings → Design & template |

---

## 7. Currency, price ranges and social icons

**Currency.** Choose **UGX** or **USD** in *Settings → Brand & contact → Display currency*, with the current **UGX per 1 USD** rate. Optionally show the converted amount beside every price. Records are always stored as integer UGX, so switching currencies never rewrites past orders, invoices or the WhatsApp order summary.

**Service price ranges.** Each service has an editable **price range from / to** (UGX) in *Services → Edit*. Public cards and service pages render them as "from UGX x" or "UGX x to UGX y"; leave both blank to show "Request a quote".

**Social icons.** Only networks with a saved link appear, and they use each platform's real brand glyph (Facebook, Instagram, LinkedIn, GitHub, X, YouTube, TikTok, WhatsApp). Clear a field to hide that icon; nothing is hard-coded.

**Hero.** The hero is an outlined panel with an overlapping portrait disc reserved for your own photograph, a background image (or MP4/WEBM video) that drifts and parallaxes on scroll, and a rounded advertisement banner slot you can turn on or off and restyle from the dashboard.

## 8. Content & template management

Everything visible is editable at `/control-room/settings`:
* **Brand & contact** – names, logo (upload or URL), phone, WhatsApp, email, address, hours, map link, delivery fee and free-delivery threshold, social profiles, announcement bar.
* **Hero** – eyebrow, two headline lines, description, both CTA labels/links, badge text, ticker items, hero imagery.
* **Homepage** – every section heading and intro, why-us copy + image + bullet points, process steps, statistics.
* **About** – story paragraphs, mission, vision, values, capabilities, experience, education, certifications, image.
* **Design & template** – switch between **Midnight**, **Obsidian** and **Aurora**; choose default dark or light mode. Visitors can still toggle mode.
* **Store & payments** – enable/disable online checkout and WhatsApp ordering, edit the checkout note, enable or disable individual payment methods.
* **SEO** – meta title/description/keywords, canonical URL, Open Graph image and Twitter handle (powers metadata, sitemap and robots.txt).

List fields accept **one item per line**. Paired fields use the `Title | Body` format (process steps, values, experience). Statistics use `value | suffix | label`.

---

## 9. Commerce, stock & payments

### Order lifecycle
`pending → confirmed → processing → ready for delivery → completed`, plus `cancelled`, `payment_failed`, `refunded`.

### Trust boundaries
* Prices, discounts, delivery fees and totals are **recomputed on the server** from the database; client-submitted prices are ignored.
* Stock is validated and decremented in a single SQL transaction with row locks.
* `payment_status` is never accepted from the browser. It changes only through:
  * a verified provider webhook (`/api/payments/webhook`, HMAC-SHA256 checked, amount compared, idempotent), or
  * an administrator's explicit confirmation in the dashboard.
* Raw card data is never collected or stored.

### Payment flow: confirm on WhatsApp, then send a screenshot
1. The customer picks a method (WhatsApp confirmation, MTN, Airtel, bank, pay on delivery, or any method the owner adds).
2. Placing the order reserves stock server-side and returns a reference.
3. The success screen offers **Confirm on WhatsApp** with a pre-filled summary.
4. The customer attaches a **screenshot of the payment** (`/api/payment-proof`). Only JPG, PNG, WEBP or AVIF images up to 5 MB are accepted, the file is stored under a random name in `public/uploads/proofs`, and the order is matched by reference **and** the phone/email used at checkout. Executables, archives, SVG and HTML are rejected, so this cannot be used to upload malware.
5. The screenshot appears in **Control room → Orders → Payment screenshot**. The owner reviews it and either uses **Verify & mark paid** or **Reject screenshot**. Payment status never changes from the browser.

### Editable payment methods
In *Settings → Store & payments* the methods are a plain editable list, one per line:

```text
whatsapp_confirm | Confirm on WhatsApp | Place the order, then confirm and agree payment on WhatsApp. | yes | on
mtn_momo | MTN Mobile Money | Send to the number we confirm, then upload your screenshot. | yes | on
airtel_money | Airtel Money | Send to the number we confirm, then upload your screenshot. | yes | on
bank_transfer | Bank transfer | Deposit slip uploaded after payment. | yes | on
cash_on_delivery | Pay on delivery | Cash or mobile money on arrival. | no | on
card_gateway | Card / online gateway | Enabled once Flutterwave or Pesapal keys are configured. | no | off
```

The columns are `id | Label | Description | screenshot yes/no | on/off`. Add, rename, reorder or hide any method without touching code.

### WhatsApp ordering
Checkout creates a real order (stock reserved) then opens a pre-filled WhatsApp message containing the reference, items, totals, payment method and delivery address to the configured business number.

### Enabling a payment provider (Flutterwave or Pesapal)
1. Create the merchant account and obtain **server-side** keys.
2. Add secrets to the hosting environment (e.g. `FLUTTERWAVE_SECRET_KEY`, `PAYMENT_WEBHOOK_SECRET`) — never in client code.
3. Create a server route that initialises the transaction with the order reference and amount (server-side lookup), then redirects to the provider checkout.
4. Point the provider webhook at `https://your-domain/api/payments/webhook` and copy its secret into `PAYMENT_WEBHOOK_SECRET`.
5. Enable the **Card / online gateway** payment method in *Settings → Store & payments*.

The webhook implementation already verifies signatures, compares amounts and writes an audit row in `order_status_history`.

---

## 10. Using Supabase (or another database)

The database uses a portable PostgreSQL connection string. Optional Supabase-specific code is used for persistent file storage on Vercel.

### Supabase (staging first, then production)
Create separate Supabase projects for staging and production so Vercel Preview deployments and test data cannot modify production data. Choose a region near the Vercel deployment region.

1. In each project, open *Project settings → Database → Connection string*.
2. Set `DATABASE_URL` to the **transaction pooler** URI for the running Vercel app. Set `MIGRATION_DATABASE_URL` to the direct connection URI or a **session pooler** URI for schema commands:
   ```env
   DATABASE_URL=postgresql://postgres.<ref>:<password>@aws-0-<region>.pooler.supabase.com:6543/postgres
   MIGRATION_DATABASE_URL=postgresql://postgres:<password>@db.<ref>.supabase.co:5432/postgres
   ```
3. Apply the committed SQL files in order to a **new/empty** project: `drizzle/0000_ordinary_millenium_guard.sql`, `drizzle/0001_default_data.sql`, then `drizzle/0002_auto_seed_rls_storage.sql`. Use Supabase SQL Editor or `psql` with the project connection string. These create the schema, default content, security policies and storage buckets. `drizzle-kit migrate` currently tracks the schema migration in its journal; the two later SQL files are applied separately.
4. On an existing database, take a backup and review each migration before applying it. Do not use `drizzle-kit push` against production, reset the project, or run the demo seed script against production. The default-content inserts use `ON CONFLICT DO NOTHING`, so existing owner-edited rows are not overwritten.
5. To seed test orders and sample records, use the separate staging database only: `node scripts/seed.mjs`. It does not delete existing rows, but it adds demonstration records.
6. Supabase Storage buckets are created by migration `0002`. Set `UPLOAD_DRIVER=supabase`, `SUPABASE_URL`, and `SUPABASE_SERVICE_ROLE_KEY` in Vercel. Public marketing images go to `brand-assets`; payment proofs remain in the private `payment-proofs` bucket and are signed for administrators. Keep the service role key server-only.

### Neon / Railway / RDS / Azure
Change `DATABASE_URL` only. For Drizzle commands, set `MIGRATION_DATABASE_URL` (or `DATABASE_URL`); `drizzle.config.ts` reads `.env` and `.env.local` for local development.

### Backups
```bash
# Full logical backup (schema + data)
pg_dump "$DATABASE_URL" --clean --if-exists --no-owner --format=custom --file backups/danielsmrp-$(date +%F).dump

# Restore into a new/empty database
pg_restore --clean --if-exists --no-owner --dbname "$NEW_DATABASE_URL" backups/danielsmrp-2026-01-01.dump

# Plain SQL alternative
pg_dump "$DATABASE_URL" --no-owner > backup.sql
psql "$DATABASE_URL" < backup.sql
```
* Schedule `pg_dump` daily (cron/GitHub Actions/Render cron) and keep 30 days off-site.
* Supabase: *Database → Backups* provides daily backups; verify restore into a staging project quarterly.
* Media: keep uploaded images in an object store with versioning; database backups do not include local files.

---

## 11. Project structure

```
src/
├── app/
│   ├── (site)/                 # Public website (shared header/footer layout)
│   │   ├── page.tsx            # Homepage
│   │   ├── about/ services/ portfolio/ shop/           # Dynamic public pages
│   │   ├── cart/ checkout/ contact/ track/
│   ├── control-room/           # Private administration
│   │   ├── login/              # Unlinked login screen
│   │   ├── (dashboard)/        # Guarded dashboard shell
│   │   │   ├── page.tsx        # Analytics overview
│   │   │   ├── orders/         # Order processing
│   │   │   ├── settings/       # Content, template, SEO, payments, security
│   │   │   └── [resource]/     # Config-driven CRUD for every entity
│   │   ├── actions.ts          # Server actions (save/delete/order/settings)
│   ├── api/                    # checkout, track, contact, service-request, upload, payments/webhook, health
│   ├── sitemap.ts robots.ts not-found.tsx layout.tsx globals.css
├── components/                 # Design-system + site + admin components
├── db/                         # Drizzle client + schema
├── lib/                        # settings, auth, queries, admin config, rate limiter, utils
scripts/seed.mjs                # Idempotent seed data
```

---

## 12. Security notes

* scrypt password hashing with per-user salt and `timingSafeEqual` comparison.
* HTTP-only, same-site session cookies; database-backed sessions with expiry.
* Every admin page calls `requireAdmin()`; every admin server action re-verifies the session; `/api/upload` verifies it too.
* Zod validation + normalisation on public APIs; generic error messages on order lookup to avoid reference enumeration.
* In-memory sliding-window rate limits on login, checkout, tracking, contact and service requests.
* Uploads are MIME-whitelisted, size-limited (5 MB) and SVG content is screened for scripts.
* Secrets are only read from `process.env` on the server. No service keys exist in client bundles.
* `robots.txt` disallows `/control-room` and `/api`.

**Before scaling past one server:** move rate limiting to Redis/Upstash (`src/lib/rate-limit.ts` exposes one function), move uploads to object storage, and add transactional email (Resend/SES/Postmark) for order and inquiry notifications. A `mailer` hook can be added in `saveResourceAction` / checkout without changing UI code.

---

## 13. Production setup (step by step)

### 13.1 Database
1. Create separate staging and production databases; use staging for tests and previews.
2. Set `DATABASE_URL` to the runtime pooler URL and `MIGRATION_DATABASE_URL` to a direct/session-pooler URL. Never commit either value.
3. Apply the committed SQL files in order to a new database. For an existing database that already has `0000`–`0002`, apply the two `20261209*_admin_workflows.sql` and `20261209*_workflow_constraints.sql` migrations. Take a backup and review migrations first; do not use `drizzle-kit push` or reset production.
   ```bash
   # For local development only:
   npx drizzle-kit push
   ```
4. Use `node scripts/seed.mjs` only against local or staging databases; it adds sample records. For a fresh production database, set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in Vercel and let the first admin login bootstrap the account.
5. Schedule `pg_dump` (see §10) and test one restore into staging before production launch.

### 13.2 Email (Resend)
1. Create a Resend account and an API key; add `RESEND_API_KEY` to production env vars.
2. Verify your sending domain (SPF + DKIM records Resend provides), then set `RESEND_FROM_EMAIL` to an address on that domain. Until then `onboarding@resend.dev` only delivers to your own Resend account address.
3. Set `ORDERS_NOTIFY_EMAIL`, `INQUIRY_NOTIFY_EMAIL`, `REQUESTS_NOTIFY_EMAIL`, and `TRAINING_NOTIFY_EMAIL`, or fill the notification inbox in **Settings → Email**.
4. Place a test order and submit a test inquiry, service request, and training registration; confirm the client acknowledgements and owner alerts arrive. Campaigns send one email per active subscriber and include an unsubscribe link.

### 13.2b Analytics and Search Console
Analytics are optional and are controlled independently by environment variables.

**Google Analytics 4**
1. Create a GA4 property and copy the measurement ID (`G-XXXXXXXXXX`).
2. Add `NEXT_PUBLIC_GOOGLE_ANALYTICS_ID=G-XXXXXXXXXX` to production env vars.
3. Redeploy. The gtag script loads after hydration with `anonymize_ip`, on every page.
4. Open GA4 → Reports → Realtime to confirm traffic, and mark key events later (order placed, inquiry sent) with `gtag('event', …)` if you want conversions.

**Vercel Web Analytics**
1. Open the project in Vercel → **Analytics** and click **Enable**.
2. Set `NEXT_PUBLIC_ENABLE_VERCEL_ANALYTICS=true`.
3. Redeploy and check the Analytics tab after visits.

**Vercel Speed Insights**
1. Open the project in Vercel → **Speed Insights** and click **Enable**.
2. Set `NEXT_PUBLIC_ENABLE_VERCEL_SPEED_INSIGHTS=true`.
3. Redeploy and check Core Web Vitals after the site receives visits. The `@vercel/speed-insights` package and component are already included.

**Consent banner (optional)**
Set `NEXT_PUBLIC_ANALYTICS_REQUIRE_CONSENT=true` to delay every provider until the visitor accepts; the choice is stored in `localStorage` under `dmp-analytics-consent`.

**Google Search Console**
1. Add your domain as a property (Domain property needs DNS access; URL prefix works immediately).
2. Preferred: verify by DNS TXT record. Alternatively set `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` to the token from the HTML tag method; the layout renders the meta tag automatically.
3. Submit `https://your-domain/sitemap.xml` under **Sitemaps** (generated from your published products, services and projects).
4. Use **URL Inspection** on the homepage, a service page and a product page, then request indexing.
5. Confirm `/robots.txt` disallows `/control-room` and `/api`, and that admin pages carry `noindex`.
6. Watch **Pages → Why pages aren't indexed** during the first weeks, and keep canonical URLs aligned with **Settings → SEO → canonical site URL**.

### 13.3 Security and secrets
| Variable | Required in production | Notes |
| --- | --- | --- |
| `DATABASE_URL` | yes | Supabase transaction-pooler connection string |
| `MIGRATION_DATABASE_URL` | yes for schema commands | Supabase direct/session-pooler connection string |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | yes | initial admin; password must be unique and at least 12 characters |
| `ADMIN_SESSION_SECRET` | recommended | HMAC-signs admin session cookies; generate a random secret |
| `COOKIE_SECURE` | yes (`true`) | forces HTTPS-only session cookies |
| `UPLOAD_DRIVER` | yes (`supabase`) | disables ephemeral local-disk uploads in production |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | yes for uploads | private server-side Supabase Storage access |
| `SUPABASE_STORAGE_BUCKET_BRAND`, `SUPABASE_STORAGE_BUCKET_PROOFS` | optional | default to `brand-assets` and `payment-proofs` |
| `RESEND_API_KEY` | recommended | email delivery |
| `RESEND_FROM_EMAIL`, `RESEND_FROM_NAME` | recommended | verified sender |
| `ORDERS_NOTIFY_EMAIL`, `INQUIRY_NOTIFY_EMAIL` | optional | falls back to the business email |
| `PAYMENT_WEBHOOK_SECRET` | only for card gateway | HMAC secret for `/api/payments/webhook` |

Rotate `ADMIN_PASSWORD` and `PAYMENT_WEBHOOK_SECRET` if they have ever been shared in a chat or commit.

#### Where to get and set each value

| Value | Where to get it | Where to set it |
| --- | --- | --- |
| `DATABASE_URL` | Supabase **Project Settings → Database → Connection string → Transaction pooler** | Vercel **Project → Settings → Environment Variables** for Preview and Production; use the matching database for each |
| `MIGRATION_DATABASE_URL` | Supabase **Project Settings → Database → Connection string → Direct connection** or Session pooler | Local ignored `.env`/`.env.local` while running Drizzle; add to Vercel only if migrations run from Vercel CI |
| `SUPABASE_URL` | Supabase **Project Settings → API → Project URL** | Vercel Preview and Production settings |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase **Project Settings → API → API Keys → service_role/secret key** | Vercel Preview and Production settings only; never use a `NEXT_PUBLIC_` name or expose it to browser code |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Choose the administrator login; password must be unique and at least 12 characters | Vercel settings for each environment; on a fresh database these bootstrap the admin at first login |
| `ADMIN_SESSION_SECRET` | Generate locally with `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"` | Vercel settings for Preview and Production; use a different random value per environment |
| `RESEND_API_KEY` | Resend dashboard → **API Keys** | Vercel settings only if email delivery is enabled; configure a verified `RESEND_FROM_EMAIL` too |
| `RESEND_FROM_EMAIL` | Resend dashboard → **Domains**; use an address on a verified domain | Vercel settings if email delivery is enabled |
| `NEXT_PUBLIC_PUBLIC_URL`, `NEXT_PUBLIC_API_URL` | The site’s Vercel deployment domain and its `/api` URL | Vercel settings, using the matching Preview/Production domain |
| `UPLOAD_DRIVER`, `COOKIE_SECURE` | Set `supabase` and `true` for hosted production | Vercel settings for Preview and Production |
| `NEXT_PUBLIC_GOOGLE_ANALYTICS_ID` | Google Analytics → **Admin → Data streams → Web → Measurement ID** | Vercel settings; redeploy after changing |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Google Search Console → add a URL-prefix property → HTML tag verification token | Vercel settings; redeploy after changing. Alternatively verify a Domain property with a DNS TXT record and no app key |
| `PAYMENT_WEBHOOK_SECRET` | Generate a private random secret and use the same value in the payment provider webhook configuration | Vercel Production only if the payment webhook is enabled |

`@vercel/analytics` and `@vercel/speed-insights` do not need API keys: enable each in the Vercel project dashboard and set its corresponding `NEXT_PUBLIC_ENABLE_VERCEL_*` flag. Keep Preview connected to staging, never production data. `.env.example` documents variable names but has blank credential fields; put actual local test values only in `.env` or `.env.local`, which Git ignores.

### 13.4 Hosting (Vercel)
1. Import the private GitHub repository into Vercel with the **Next.js** framework preset.
2. Configure Vercel **Preview** with the staging Supabase project and **Production** with the production Supabase project. Never share the production `DATABASE_URL` or service-role key with Preview.
3. Add the environment variables above to the matching Vercel environment. Set `NEXT_PUBLIC_PUBLIC_URL` and `NEXT_PUBLIC_API_URL` to the matching deployment URL; set `COOKIE_SECURE=true` and `UPLOAD_DRIVER=supabase`.
4. Apply migrations to the selected Supabase project before its first app deployment. Deploy previews first, validate the site and API, then promote the reviewed commit to `main` for production.
5. Vercel's filesystem is ephemeral. The upload routes use Supabase Storage in production; local disk is restricted to local development.
6. Add the custom domain, set **Settings → SEO → canonical site URL**, and configure the same URL in Search Console.
7. Move rate limiting to Redis/Upstash before running multiple production instances (`src/lib/rate-limit.ts` currently uses an in-memory limiter).

### 13.5 Launch checklist
- [ ] `/api/health` returns `{"ok":true}` in production
- [ ] Admin password changed; login works; logout clears the session
- [ ] One end-to-end order: cart → checkout → WhatsApp confirm → screenshot upload → admin verify → customer email
- [ ] Inquiry form delivers both the owner alert and the sender acknowledgement
- [ ] Resend domain verified; no message stuck in "bounced"
- [ ] `/sitemap.xml` and `/robots.txt` serve the production domain; `control-room` not indexed
- [ ] Search Console and analytics connected
- [ ] Database backup and restore rehearsed
- [ ] Contact details, logo, portrait, gallery photos and terms replaced with real business content

## 14. Deployment notes (GitHub → Vercel)

1. Push the repository to GitHub (`main` = stable; use feature branches for larger changes).
2. Import the repo in Vercel; framework preset **Next.js**.
3. Configure distinct Preview and Production environment variables and Supabase projects.
4. Apply and verify migrations against staging, deploy a Preview, and test the public pages, admin login, uploads, checkout, emails and `/api/health`.
5. Back up production before applying reviewed SQL changes. Do not reset the production database or run the demo seed script there.
6. Promote the tested commit to `main`, set production environment variables and deploy.
7. Add the custom domain, update **Settings → SEO → canonical site URL**, then submit `/sitemap.xml` in Google Search Console.
8. Verify `/api/health` returns `{"ok":true}` and complete a production smoke test using a clearly identified test order.

---

## 15. Phase roadmap status

| Phase | Scope | Status |
| --- | --- | --- |
| 1 | Next.js/TypeScript/Tailwind foundation, DB client, folder structure | ✅ Complete |
| 2 | Brand design system, templates, public pages, GSAP animation, dark/light | ✅ Complete |
| 3 | PostgreSQL schema, seed, sessions, dashboard, uploads | ✅ Complete |
| 4 | Dynamic services, portfolio, testimonials, inquiries, content editing | ✅ Complete |
| 5 | Catalogue, categories, product pages, search/filter, cart, inventory | ✅ Complete |
| 6 | Checkout, WhatsApp ordering, payment method framework, webhook verification, order tracking, order management | ✅ Complete (live provider keys still required for card payments) |
| 7 | Security, validation, rate limiting, responsive QA, SEO, a11y, error states | ✅ Complete |
| 8 | GitHub/Vercel/Supabase production deployment | ⏳ Owner actions (see §12) |

### Known owner actions
* Replace the placeholder contact details and phone number.
* Upload your official logo file (Settings → Brand & contact) and your own photograph (Settings → Hero → Your personal photo) to replace the provided placeholder images.
* Replace or edit the sample hero advertisement banner, and add your social links so their icons appear.
* Confirm the statistics and testimonials published in the seed data, or replace them with verified figures.
* Change the administrator password and set production environment secrets.
* Configure Flutterwave/Pesapal keys and the webhook secret before enabling card payments.

---

© DanielsMrP Tech-Knowledge. Built with Next.js, Drizzle ORM and PostgreSQL. Prices in UGX.
