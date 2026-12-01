/**
 * DanielsMrP Tech-Knowledge: idempotent seed.
 *
 * Usage:
 *   node scripts/seed.mjs
 *
 * Reads DATABASE_URL (falls back to the local development database).
 * Safe to re-run: existing slugs/SKUs/emails are left untouched.
 */
import { Client } from "pg";
import { randomBytes, scryptSync } from "node:crypto";

const connectionString =
  process.env.DATABASE_URL || "postgresql://postgres:postgres@127.0.0.1:5432/app_db";

const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || "admin@danielsmrp.com").toLowerCase();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
if (!ADMIN_PASSWORD || ADMIN_PASSWORD.length < 12) {
  throw new Error("Set ADMIN_PASSWORD to a unique password of at least 12 characters before seeding");
}

const img = (id, w = 1200, h = 800) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=${w}&h=${h}`;

function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  return `scrypt$${salt}$${scryptSync(password, salt, 64).toString("hex")}`;
}

const categories = [
  { name: "MikroTik & Routers", slug: "mikrotik-routers", image: img(28348054, 800, 600), description: "MikroTik routers, RouterBOARDs and licence-ready devices for ISPs and businesses." },
  { name: "WiFi Access Points", slug: "wifi-access points", image: img(29711663, 800, 600), description: "Ceiling and wall access points for hotels, schools and offices." },
  { name: "CCTV & Surveillance", slug: "cctv-surveillance", image: img(5966513, 800, 600), description: "IP cameras, NVRs and storage for reliable security coverage." },
  { name: "Switches & Networking", slug: "switches-networking", image: img(2881227, 800, 600), description: "Managed, unmanaged and PoE switches plus patch panels." },
  { name: "Cables & Connectors", slug: "cables-connectors", image: img(32698413, 800, 600), description: "Cat6 cable, trunking, RJ45 connectors and installation consumables." },
  { name: "Storage & Memory", slug: "storage-memory", image: img(17489157, 800, 600), description: "SSDs, hard drives, RAM modules and surveillance-grade storage." },
  { name: "Computer Accessories", slug: "computer-accessories", image: img(9242899, 800, 600), description: "Adapters, docks, keyboards and repair components." },
  { name: "Power & Backup", slug: "power-backup", image: img(37730212, 800, 600), description: "UPS units, surge protection and backup power for critical equipment." },
];

const products = [
  { slug: "mikrotik-hap-ac3", name: "MikroTik hAP ac³ Dual Band Router", sku: "DMPMTK001", price: 385000, discountPrice: null, stock: 12, category: "mikrotik-routers", featured: true, image: img(28348054, 800, 800), short: "Five-port gigabit RouterOS home/office router with dual band WiFi and PoE-out.", features: ["RouterOS v7 with full hotspot/mangle support", "5 × Gigabit ports, PoE-out on port 5", "2.4/5GHz 802.11ac with external antennas", "Ideal for hotspot vouchers and queues"] },
  { slug: "mikrotik-rb4011igs", name: "MikroTik RB4011iGS+RM Router", sku: "DMPMTK002", price: 720000, discountPrice: 685000, stock: 4, category: "mikrotik-routers", featured: true, image: img(32698507, 800, 800), short: "Rack mount 10-port gigabit router with SFP+ for high-throughput business networks.", features: ["10 × Gigabit Ethernet + 1 × SFP+", "Quad-core CPU for heavy routing", "Rack mount ears included", "Supports BGP, OSPF and MPLS"] },
  { slug: "mikrotik-crs326-24g", name: "MikroTik CRS326-24G Cloud Router Switch", sku: "DMPMTK003", price: 895000, discountPrice: null, stock: 3, category: "switches-networking", featured: false, image: img(5050305, 800, 800), short: "24-port managed gigabit switch with two SFP+ cages and RouterOS/SwOS dual boot.", features: ["24 × Gigabit ports", "2 × SFP+ 10Gbps", "Managed VLAN and PoE planning", "Silent desktop or rack layout"] },
  { slug: "ubiquiti-u6-plus", name: "Ubiquiti UniFi U6+ Access Point", sku: "DMPAP001", price: 615000, discountPrice: null, stock: 8, category: "wifi-access points", featured: true, image: img(29711663, 800, 800), short: "WiFi 6 ceiling access point for dense office and hospitality coverage.", features: ["WiFi 6 (802.11ax) dual band", "Up to 300+ concurrent clients", "PoE-powered with injection included", "Managed via UniFi controller"] },
  { slug: "tplink-eap610", name: "TP Link EAP610 AX1800 Access Point", sku: "DMPAP002", price: 430000, discountPrice: 399000, stock: 15, category: "wifi-access points", featured: false, image: img(4218546, 800, 800), short: "Cost-effective WiFi 6 ceiling AP with central management and captive portal.", features: ["AX1800 dual band", "Omada SDN central management", "Captive portal and vouchers", "PoE or DC powered"] },
  { slug: "hikvision-dome-2mp", name: "Hikvision 2MP IR Dome Camera", sku: "DMPCCTV001", price: 185000, discountPrice: null, stock: 18, category: "cctv-surveillance", featured: true, image: img(7364948, 800, 800), short: "Indoor IR dome IP camera with 30m night vision and mobile viewing.", features: ["2MP (1920 × 1080) resolution", "30m IR range", "ONVIF compatible with NVR", "Mobile app remote viewing"] },
  { slug: "hikvision-colorvu-bullet", name: "Hikvision 4MP ColorVu Bullet Camera", sku: "DMPCCTV002", price: 320000, discountPrice: null, stock: 9, category: "cctv-surveillance", featured: false, image: img(96612, 800, 800), short: "Full-colour night vision bullet camera for entrances and perimeter coverage.", features: ["4MP full-colour night vision", "IP67 weather rated", "Human/vehicle detection", "H.265+ compression"] },
  { slug: "hikvision-nvr-8ch", name: "Hikvision 8-Channel NVR with 1TB", sku: "DMPCCTV003", price: 780000, discountPrice: 749000, stock: 5, category: "cctv-surveillance", featured: true, image: img(5589597, 800, 800), short: "Eight-channel NVR with surveillance-grade 1TB drive, pre installed.", features: ["8 IP camera channels", "1TB surveillance HDD included", "HDMI + VGA output", "Remote access via Hikvision mobile app"] },
  { slug: "cat6-outdoor-cable-305m", name: "Cat6 Outdoor Cable — 305m Drum", sku: "DMPCAB001", price: 245000, discountPrice: null, stock: 20, category: "cables-connectors", featured: false, image: img(32698413, 800, 800), short: "UV-resistant external-grade Cat6 drum for site cabling and CCTV runs.", features: ["305m full drum", "Solid copper conductors", "UV-resistant jacket", "Suitable for PoE runs"] },
  { slug: "apc-1kva-ups", name: "APC 1KVA Online UPS", sku: "DMPPWR001", price: 850000, discountPrice: null, stock: 4, category: "power-backup", featured: false, image: img(37730212, 800, 800), short: "True online UPS protecting routers, NVRs and servers from outages and surges.", features: ["1000VA / 900W online topology", "LCD status display", "Automatic voltage regulation", "Runtime expandable with external batteries"] },
  { slug: "nvme-ssd-1tb", name: "1TB NVMe SSD", sku: "DMPSTO001", price: 310000, discountPrice: 289000, stock: 10, category: "storage-memory", featured: true, image: img(17489157, 800, 800), short: "Fast NVMe storage for workstation upgrades and NVR/PC builds.", features: ["1TB capacity", "PCIe Gen3 ×4 NVMe", "Up to 3,400MB/s reads", "5-year limited warranty"] },
  { slug: "deco-x50-mesh", name: "TP Link Deco X50 Mesh Router (2-pack)", sku: "DMPNET010", price: 540000, discountPrice: null, stock: 6, category: "wifi-access points", featured: false, image: img(32698507, 800, 800), short: "Seamless mesh WiFi for homes and small offices with app management.", features: ["WiFi 6 mesh, 2 units", "Up to 3,000 sq ft coverage", "Parental controls and guest network", "Wired backhaul ready"] },
  { slug: "laptop-ram-8gb-ddr4", name: "8GB DDR4 Laptop RAM Module", sku: "DMPSTO002", price: 165000, discountPrice: null, stock: 22, category: "storage-memory", featured: false, image: img(9242899, 800, 800), short: "Reliable DDR4 SODIMM upgrade for laptops — installed free in-store.", features: ["8GB DDR4 SODIMM", "2666MHz", "Free installation in-store", "Upgrade assessment included"] },
  { slug: "24-port-patch-panel", name: "24-Port Cat6 Patch Panel", sku: "DMPCAB002", price: 155000, discountPrice: null, stock: 0, category: "cables-connectors", featured: false, image: img(2881227, 800, 800), short: "Rack mount patch panel for structured cabling projects. Currently on back order.", features: ["24 × Cat6 keystone ports", "1U rack mount", "Labelling strip included", "Back order — 2 weeks"] },
];

const services = [
  { slug: "networking-wifi-installation", title: "Networking & WiFi Installation", excerpt: "Structured cabling, routing and wireless coverage designed for your building — not a generic template.", price: 450000, featured: true, image: img(5050305), benefits: ["Coverage verified with site survey", "Tidy, labelled structured cabling", "Guest isolation and bandwidth rules", "Documented IP plan"], deliverables: ["Site survey and heat map", "Rack and cable installation", "Router/firewall configuration", "Handover documentation", "30-day snag support"], description: "We design and install local area networks that stay reliable as your business grows. That includes structured cabling, rack builds, switch configuration, VLAN segregation and wireless coverage planning.\n\nEvery deployment starts with a walkthrough and ends with documentation: labelled ports, an IP plan and admin credentials handed over to you. No mystery configurations." },
  { slug: "mikrotik-configuration-hotspot-systems", title: "MikroTik Configuration & Hotspot Systems", excerpt: "Voucher-based hotspots, bandwidth queues and secure RouterOS configurations for hotels, schools and ISPs.", price: 600000, featured: true, image: img(28348054), benefits: ["Voucher or user-manager authentication", "Fair bandwidth allocation per user", "Secure remote administration", "Backup of working configuration"], deliverables: ["RouterOS hardening", "Hotspot + walled garden setup", "Voucher printing templates", "Bandwidth queue rules", "Configuration backup"], description: "MikroTik is powerful — and easy to get wrong. We configure RouterOS for real-world reliability: hotspot authentication, voucher generation, bandwidth control, firewall rules and safe remote access.\n\nWe leave you with a backup of the working configuration and a plain-language guide for day-to-day management." },
  { slug: "cctv-security-camera-installation", title: "CCTV & Security Camera Installation", excerpt: "IP surveillance with clean cabling, useful fields of view and remote access that actually works.", price: 750000, featured: true, image: img(5966513), benefits: ["Camera positions chosen for evidence value", "Remote viewing on phone and desktop", "Correct storage sizing for retention", "Neat external cabling"], deliverables: ["Security needs assessment", "Camera and NVR installation", "Mobile app configuration", "Storage and retention setup", "Operator walkthrough"], description: "A camera system is only useful if it captures the right thing at the right quality. We plan coverage first, then install IP cameras, NVRs and storage sized to your retention requirements.\n\nRemote access is configured securely so owners and managers can review footage without exposing the network." },
  { slug: "computer-repair-maintenance", title: "Computer Repair & Maintenance", excerpt: "Diagnostics, repairs and preventive maintenance for desktops, laptops and office fleets.", price: 80000, featured: true, image: img(10558599), benefits: ["Clear diagnosis before any work", "Genuine or verified parts only", "Data safety as the priority", "Preventive maintenance plans"], deliverables: ["Diagnostic report", "Repair or upgrade", "Data backup where possible", "Performance tune-up", "90-day workmanship warranty"], description: "From slow machines to failed drives, we diagnose the actual cause before recommending work. Repairs include hardware replacement, operating system recovery, virus removal and upgrade advice.\n\nOffices benefit from scheduled maintenance that catches failing hardware and storage limits before they cause downtime." },
  { slug: "hardware-software-troubleshooting", title: "Hardware & Software Troubleshooting", excerpt: "On-site or remote resolution for the issues that stop work — with root-cause notes.", price: 100000, featured: false, image: img(38264265), benefits: ["Fast triage by phone or WhatsApp", "Remote support where possible", "Root cause documented", "Clear escalation path"], deliverables: ["Fault triage", "On-site or remote diagnosis", "Fix and verification", "Written summary of cause", "Prevention advice"], description: "Not every problem needs a new machine. We troubleshoot boot failures, driver conflicts, network faults, printer issues and software errors — then explain what happened so it can be prevented.\n\nMaintenance clients receive priority response during business hours." },
  { slug: "website-design-development", title: "Website Design & Development", excerpt: "Fast, accessible, SEO-ready websites built on modern frameworks with content you control.", price: 1800000, featured: true, image: img(6424590), benefits: ["Mobile-first responsive build", "Content editable without a developer", "Technical SEO foundations", "Measured performance budget"], deliverables: ["Discovery and sitemap", "UI design system", "Next.js build and deployment", "Analytics and search console setup", "Owner training"], description: "We design and build websites that load quickly, rank sensibly and are easy for your team to update. Our stack is Next.js, TypeScript and Tailwind, deployed on Vercel with a managed database.\n\nEvery build ships with metadata, structured data, an XML sitemap and a short training session so the site stays useful long after launch." },
  { slug: "software-development", title: "Software Development", excerpt: "Custom business systems — POS, inventory, school management and internal dashboards.", price: 2500000, featured: true, image: img(34803969), benefits: ["Built around your real workflow", "Role-based access control", "Data you can export", "Maintainable TypeScript codebase"], deliverables: ["Requirements workshops", "Data model and architecture", "Web application build", "Testing and training", "Deployment and handover"], description: "Off-the-shelf tools often force your team into someone else's process. We build focused systems: point of sale, stock control, school records, quoting tools and internal dashboards.\n\nOur applications use a modern TypeScript stack with PostgreSQL, role-based permissions and audit history, so your data stays trustworthy." },
  { slug: "database-design-management", title: "Database Design & Management", excerpt: "Schema design, migrations, backups and performance tuning for PostgreSQL and MySQL.", price: 500000, featured: false, image: img(17489157), benefits: ["Normalised, documented schema", "Repeatable migrations", "Automated backups", "Index and query tuning"], deliverables: ["Data model diagrams", "Schema and constraints", "Migration history", "Backup and restore runbook", "Performance report"], description: "Good databases outlive applications. We design schemas with clear relationships, constraints and indexes — then set up backup and restore procedures that are actually tested.\n\nExisting systems are reviewed for missing constraints, slow queries and unsafe backup practices." },
  { slug: "graphics-design-branding", title: "Graphics Design & Branding", excerpt: "Logos, identity systems and print-ready collateral that stay consistent everywhere.", price: 350000, featured: false, image: img(943096), benefits: ["Consistent visual identity", "Print and digital ready files", "Brand usage guidelines", "Social media templates"], deliverables: ["Brand discovery", "Logo system", "Colour and typography rules", "Stationery and signage artwork", "Source files handover"], description: "Identity work that respects the practical requirements of signage, uniforms, social media and print. You receive organised source files and a short guide to keep everything consistent.\n\nWe can extend an existing identity without distorting it — or build a new one from the strategy up." },
  { slug: "it-consultation-technical-support", title: "IT Consultation & Technical Support", excerpt: "Independent advice, audits and retained support for organisations without in-house IT.", price: 250000, featured: false, image: img(9242898), benefits: ["Vendor-neutral recommendations", "Documented infrastructure audit", "Budget and roadmap planning", "Priority support options"], deliverables: ["Infrastructure audit", "Risk register", "Prioritised recommendations", "Procurement guidance", "Optional support retainer"], description: "We act as your technical advisor: auditing existing systems, identifying risks, reviewing vendor quotations and helping you plan a realistic technology budget.\n\nSupport retainers include defined response times, scheduled maintenance and monthly reporting." },
];

const projects = [
  { slug: "hotel-hotspot-network", title: "Hotel WiFi & Voucher Hotspot Network", category: "Networking", client: "Boutique hotel, Kampala", location: "Kololo, Kampala", completed: "2025-11-14", featured: true, image: img(5050305), summary: "A 14-access point network with voucher billing for guests and private staff SSIDs.", technologies: ["MikroTik RB4011", "UniFi U6+", "VLAN", "RouterOS hotspot"], challenges: "Guests experienced dead zones across two wings, and the network had no way to monetise WiFi. Existing cabling was unlabelled and shared with the front office.\n\nThe hotel needed zero-downtime during the changeover.", solutions: "We surveyed both wings, separated guest and staff traffic into VLANs and installed ceiling access points on a staged schedule.\n\nMikroTik hotspot vouchers were issued at reception with printed templates for 24-hour and weekly access. The result: measurable coverage in every room and a new revenue line." },
  { slug: "school-cctv-rollout", title: "School Campus CCTV Rollout", category: "Security", client: "Secondary school", location: "Wakiso", completed: "2026-01-22", featured: true, image: img(38143085), summary: "24-camera IP surveillance with 30-day retention and controlled staff access.", technologies: ["Hikvision ColorVu", "8-ch NVR ×2", "PoE switches", "UPS backup"], challenges: "The school had repeated incidents at gates and walkways with no usable footage. Power interruptions also disabled earlier cameras.", solutions: "Camera positions were chosen with the administration for evidentiary value, not just coverage counts. Two NVRs retained 30 days of footage, backed by a UPS on the network rack.\n\nOnly the head teacher and security lead received remote access, issued with individual accounts." },
  { slug: "retail-pos-inventory", title: "Retail POS & Inventory Platform", category: "Software", client: "Retail chain, 3 branches", location: "Kampala & Entebbe", completed: "2025-09-03", featured: true, image: img(34803969), summary: "A custom point of sale and stock platform unifying three shops with live stock balances.", technologies: ["Next.js", "PostgreSQL", "Drizzle ORM", "Role-based access", "Vercel"], challenges: "Sales were recorded in notebooks and a spreadsheet per branch. Stock transfers were untraceable and month-end reconciliation took days.", solutions: "We built a web POS with barcode capture, branch dashboards, till reconciliation and transfer tracking. Every sale writes an immutable line-item record.\n\nMonth-end reporting now takes minutes, and branch managers see live stock without phoning each other." },
  { slug: "clinic-network-rebuild", title: "Clinic Network Rebuild & Server Room", category: "Networking", client: "Private clinic", location: "Ntinda, Kampala", completed: "2025-06-18", featured: false, image: img(37730212), summary: "Rack rebuild, patient records segregation and backup schedule for a busy clinic.", technologies: ["MikroTik", "VLAN segmentation", "UPS", "Windows Server"], challenges: "Reception, laboratory and records shared a single flat network. Backups were copied manually to an external drive.", solutions: "We rebuilt the rack with labelled patching, separated clinical systems from guest WiFi and configured nightly encrypted backups with tested restore steps.\n\nThe clinic passed its information-handling review without additional work." },
  { slug: "cafe-wifi-brand", title: "Café WiFi & Brand Identity Refresh", category: "Branding", client: "Independent café", location: "Kampala", completed: "2025-04-02", featured: false, image: img(943096), summary: "Guest WiFi with a branded captive portal, plus menus, signage and social templates.", technologies: ["MikroTik hotspot", "Captive portal", "Illustrator", "Brand guidelines"], challenges: "The café wanted reliable guest WiFi and a visual identity that worked on a small signage budget.", solutions: "We installed a compact MikroTik-based hotspot with a branded login page, then designed menus, signage and social templates from one flexible identity system.\n\nOwners can print new menus themselves without design assistance." },
  { slug: "isp-hotspot-billing", title: "ISP Hotspot Billing & Bandwidth Control", category: "Networking", client: "Community ISP", location: "Mbarara", completed: "2026-02-09", featured: false, image: img(1148820), summary: "RouterOS hotspot billing, fair-use queues and monitoring for a growing wireless ISP.", technologies: ["MikroTik CCR", "User Manager", "Bandwidth queues", "SNMP monitoring"], challenges: "The ISP's subscriber base had outgrown a flat network: no usage controls, frequent disputes and no visibility into link performance.", solutions: "We redesigned the network into subscriber VLANs, implemented User Manager billing profiles and fair-use queues, and added monitoring dashboards with alerting.\n\nDisputes dropped because usage data became transparent to both sides." },
];

const testimonials = [
  { name: "Aisha N.", role: "Hotel General Manager", quote: "Guests stopped complaining about WiFi within a week. The voucher system even became a small revenue line for us — and the documentation made training reception simple.", rating: 5 },
  { name: "Robert K.", role: "School Administrator", quote: "The CCTV installation was tidy and done during holidays so no lessons were disrupted. Being able to review incidents from my phone has changed how we handle security.", rating: 5 },
  { name: "Patricia M.", role: "Retail Operations Lead", quote: "Our three branches finally see the same stock numbers. Month-end used to take three days; now it is under an hour. Clear communication throughout the build.", rating: 5 },
  { name: "Brian T.", role: "IT Officer", quote: "DanielsMrP rebuilt our rack and network segmentation with proper labelling. When we later added cameras, the network was already ready for it.", rating: 5 },
];

const gallery = [img(5050305, 1000, 750), img(37730212, 1000, 750), img(2881227, 1000, 750)];
const projectGallery = [img(5050305, 1000, 750), img(5966513, 1000, 750), img(32698413, 1000, 750)];

const client = new Client({ connectionString });
await client.connect();

const ranges = {'networking-wifi-installation': (450000, 4500000), 'mikrotik-configuration-hotspot-systems': (600000, 6000000), 'cctv-security-camera-installation': (750000, 12000000), 'computer-repair-maintenance': (80000, 600000), 'hardware-software-troubleshooting': (100000, 750000), 'website-design-development': (1800000, 8000000), 'software-development': (2500000, 25000000), 'database-design-management': (500000, 4000000), 'graphics-design-branding': (350000, 2500000), 'it-consultation-technical-support': (250000, 3000000)};

async function main() {
  // ---------------------------------------------------------------- admin
  const passwordHash = hashPassword(ADMIN_PASSWORD);
  await client.query(
    `insert into profiles (email, password_hash, full_name, role)
     values ($1, $2, $3, 'admin')
     on conflict (email) do nothing`,
    [ADMIN_EMAIL, passwordHash, "DanielsMrP Administrator"],
  );

  // ----------------------------------------------------------- categories
  for (const category of categories) {
    await client.query(
      `insert into categories (name, slug, description, image_url)
       values ($1, $2, $3, $4)
       on conflict (slug) do nothing`,
      [category.name, category.slug, category.description, category.image],
    );
  }
  const categoryRows = await client.query("select id, slug from categories");
  const categoryIdBySlug = new Map(categoryRows.rows.map((row) => [row.slug, row.id]));

  // ------------------------------------------------------------- products
  for (const product of products) {
    const inserted = await client.query(
      `insert into products
        (name, slug, sku, category_id, short_description, description, price, discount_price, stock, image_url, features, is_featured, is_published)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,true)
       on conflict (slug) do nothing
       returning id`,
      [
        product.name,
        product.slug,
        product.sku,
        categoryIdBySlug.get(product.category) ?? null,
        product.short,
        `${product.short}\n\nSupplied with genuine warranty support and tested by our technicians before dispatch. Installation, configuration and user training can be added at checkout or by requesting a quotation.\n\nNeed help sizing this for your site? Send us the details and we will recommend the right specification.`,
        product.price,
        product.discountPrice,
        product.stock,
        product.image,
        JSON.stringify(product.features),
        product.featured,
      ],
    );
    if (inserted.rows[0]?.id) {
      const galleryRows = projectGallery.slice(0, 2);
      for (const [index, url] of galleryRows.entries()) {
        await client.query(
          `insert into product_images (product_id, url, alt, sort_order) values ($1,$2,$3,$4)`,
          [inserted.rows[0].id, url, product.name, index],
        );
      }
    }
  }

  // ------------------------------------------------------------- services
  for (const [index, service] of services.entries()) {
    await client.query(
      `insert into services
        (title, slug, excerpt, description, image_url, benefits, deliverables, starting_price, is_featured, is_published, sort_order, price_max)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,true,$10,$11)
       on conflict (slug) do nothing`,
      [
        service.title,
        service.slug,
        service.excerpt,
        service.description,
        service.image,
        JSON.stringify(service.benefits),
        JSON.stringify(service.deliverables),
        service.price,
        service.featured,
        index,
        ranges[service.slug]?.[1] ?? null,
      ],
    );
  }
  const serviceRows = await client.query("select id, slug from services");
  const serviceIdBySlug = new Map(serviceRows.rows.map((row) => [row.slug, row.id]));

  // ------------------------------------------------------------- projects
  for (const [index, project] of projects.entries()) {
    const inserted = await client.query(
      `insert into projects
        (title, slug, summary, description, category, client, location, technologies, challenges, solutions, completed_at, cover_image, is_featured, is_published, sort_order)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,true,$14)
       on conflict (slug) do nothing
       returning id`,
      [
        project.title,
        project.slug,
        project.summary,
        `${project.summary}\n\n${project.solutions}`,
        project.category,
        project.client,
        project.location,
        JSON.stringify(project.technologies),
        project.challenges,
        project.solutions,
        project.completed,
        project.image,
        project.featured,
        index,
      ],
    );
    const projectId = inserted.rows[0]?.id;
    if (!projectId) continue;

    for (const [imageIndex, url] of gallery.entries()) {
      await client.query(
        `insert into project_images (project_id, url, alt, sort_order) values ($1,$2,$3,$4)`,
        [projectId, url, project.title, imageIndex],
      );
    }

    const linkedSlugs =
      project.category === "Security"
        ? ["cctv-security-camera-installation", "networking-wifi-installation"]
        : project.category === "Software"
          ? ["software-development", "database-design-management"]
          : project.category === "Branding"
            ? ["graphics-design-branding", "website-design-development"]
            : ["networking-wifi-installation", "mikrotik-configuration-hotspot-systems"];
    for (const slug of linkedSlugs) {
      const serviceId = serviceIdBySlug.get(slug);
      if (!serviceId) continue;
      await client.query(
        `insert into project_services (project_id, service_id) values ($1,$2) on conflict do nothing`,
        [projectId, serviceId],
      );
    }
  }

  // --------------------------------------------------------- testimonials
  const testimonialCount = await client.query("select count(*)::int as count from testimonials");
  if (testimonialCount.rows[0].count === 0) {
    for (const [index, testimonial] of testimonials.entries()) {
      await client.query(
        `insert into testimonials (name, role, quote, rating, is_published, sort_order)
         values ($1,$2,$3,$4,true,$5)`,
        [testimonial.name, testimonial.role, testimonial.quote, testimonial.rating, index],
      );
    }
  }

  // ------------------------------------------------------- demo orders
  const orderCount = await client.query("select count(*)::int as count from orders");
  if (orderCount.rows[0].count === 0) {
    const productRows = await client.query("select id, name, sku, image_url, price, discount_price from products order by price desc limit 3");
    if (productRows.rows.length >= 2) {
      const demoOrders = [
        { reference: "DMP-DEMO01", name: "Aisha N.", phone: "+256700111222", email: "aisha@example.com", district: "Kampala", address: "Plot 12, Kololo", status: "completed", payment: "paid", method: "mtn_momo", channel: "online" },
        { reference: "DMP-DEMO02", name: "Robert K.", phone: "+256700333444", email: "robert@example.com", district: "Wakiso", address: "School Road, Nansana", status: "pending", payment: "unpaid", method: "cash_on_delivery", channel: "whatsapp" },
      ];
      const customerIds = [];
      for (const demo of demoOrders) {
        const customer = await client.query(
          `insert into customers (name, email, phone, address, district) values ($1,$2,$3,$4,$5) returning id`,
          [demo.name, demo.email, demo.phone, demo.address, demo.district],
        );
        customerIds.push(customer.rows[0].id);
      }
      for (const [index, demo] of demoOrders.entries()) {
        const picks = index === 0 ? productRows.rows.slice(0, 2) : productRows.rows.slice(1, 2);
        const subtotal = picks.reduce((sum, row) => sum + (row.discount_price ?? row.price), 0);
        const deliveryFee = subtotal >= 1000000 ? 0 : 20000;
        const order = await client.query(
          `insert into orders
            (reference, customer_id, customer_name, email, phone, address, district, instructions, payment_method, payment_status, status, channel, subtotal, delivery_fee, total)
           values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) returning id`,
          [
            demo.reference,
            customerIds[index],
            demo.name,
            demo.email,
            demo.phone,
            demo.address,
            demo.district,
            index === 0 ? "Please call before delivery" : "Deliver after 4pm",
            demo.method,
            demo.payment,
            demo.status,
            demo.channel,
            subtotal,
            deliveryFee,
            subtotal + deliveryFee,
          ],
        );
        for (const row of picks) {
          const unit = row.discount_price ?? row.price;
          await client.query(
            `insert into order_items (order_id, product_id, name, sku, image_url, unit_price, quantity, line_total)
             values ($1,$2,$3,$4,$5,$6,1,$7)`,
            [order.rows[0].id, row.id, row.name, row.sku, row.image_url, unit, unit],
          );
        }
        await client.query(
          `insert into order_status_history (order_id, status, note) values ($1,$2,$3)`,
          [order.rows[0].id, "pending", "Order placed — awaiting confirmation"],
        );
        if (demo.status === "completed") {
          await client.query(
            `insert into order_status_history (order_id, status, note) values ($1,$2,$3)`,
            [order.rows[0].id, "completed", "Delivered and signed for"],
          );
        }
      }
    }
  }

  const summary = await client.query(`
    select
      (select count(*)::int from products) as products,
      (select count(*)::int from services) as services,
      (select count(*)::int from projects) as projects,
      (select count(*)::int from categories) as categories,
      (select count(*)::int from orders) as orders
  `);
  console.log("Seed complete:", summary.rows[0]);
  console.log(`Administrator: ${ADMIN_EMAIL} (password from ADMIN_PASSWORD)`);
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await client.end();
  });
