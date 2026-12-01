import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Check, Palette, ShieldCheck } from "lucide-react";
import { getSettings } from "@/lib/settings";
import { requireAdmin } from "@/lib/auth";
import { saveSettingsAction } from "@/app/control-room/actions";
import { changePasswordAction } from "@/lib/auth-actions";
import { ImageField } from "@/components/admin/fields";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { robots: { index: false, follow: false } };

const TABS = [
  { key: "brand", label: "Brand & contact" },
  { key: "hero", label: "Hero" },
  { key: "home", label: "Homepage" },
  { key: "about", label: "About page" },
  { key: "theme", label: "Design & template" },
  { key: "gallery", label: "Photo gallery" },
  { key: "email", label: "Email (Resend)" },
  { key: "chatbot", label: "Chatbot" },
  { key: "commerce", label: "Store & payments" },
  { key: "seo", label: "SEO" },
  { key: "security", label: "Security" },
];

const TEMPLATES = [
  { id: "midnight", name: "Midnight", description: "Deep navy, electric blue, soft glass. The signature DanielsMrP look.", swatches: ["#080e19", "#111d30", "#168bff"] },
  { id: "obsidian", name: "Obsidian", description: "Near-black editorial palette with a sharp lime accent and square corners.", swatches: ["#06090b", "#111a1e", "#c8f751"] },
  { id: "aurora", name: "Aurora", description: "Indigo gradients, violet and teal accents, generously rounded panels.", swatches: ["#070a1c", "#131a3f", "#7c5cff"] },
];

export default async function AdminSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; saved?: string; error?: string }>;
}) {
  const [settings, admin] = await Promise.all([getSettings(), requireAdmin()]);
  const { tab = "brand", saved, error } = await searchParams;
  const activeTab = TABS.some((item) => item.key === tab) ? tab : "brand";

  return (
    <div className="space-y-5">
      <div>
        <p className="eyebrow">Website content</p>
        <h1 className="display-sm mt-2 text-3xl md:text-4xl">Content & settings</h1>
        <p className="mt-1.5 max-w-2xl text-xs text-muted">
          Every section of the public website is editable here · copy, imagery, pricing rules, templates, SEO and payment options.
          Changes publish immediately.
        </p>
      </div>

      {saved ? <p className="rounded-xl border border-success/40 bg-success/10 px-4 py-2.5 text-xs text-success">Settings saved. The public site is updated.</p> : null}
      {error === "weak" ? <p className="rounded-xl border border-danger/40 bg-danger/10 px-4 py-2.5 text-xs text-danger">New password must be at least 10 characters.</p> : null}
      {error === "invalid" && activeTab === "security" ? <p className="rounded-xl border border-danger/40 bg-danger/10 px-4 py-2.5 text-xs text-danger">Current password is incorrect.</p> : null}
      {error && error !== "weak" && error !== "invalid" ? <p className="rounded-xl border border-danger/40 bg-danger/10 px-4 py-2.5 text-xs text-danger">{error}</p> : null}

      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {TABS.map((item) => (
          <Link key={item.key} href={`/control-room/settings?tab=${item.key}`} className={`chip ${activeTab === item.key ? "chip-active" : ""}`}>
            {item.label}
          </Link>
        ))}
      </div>

      {activeTab === "brand" ? (
        <Section title="Brand & contact information" description="Used across the header, footer, invoices, order messages and structured data." section="brand" tab={activeTab}>
          <Field name="name" label="Brand name" defaultValue={settings.brand.name} />
          <Field name="fullName" label="Legal / full business name" defaultValue={settings.brand.fullName} />
          <Field name="monogram" label="Monogram (fallback logo)" defaultValue={settings.brand.monogram} />
          <Field
            name="subBrand"
            label="Descriptor under the name"
            defaultValue={settings.brand.subBrand}
            help="Shown under the company name at exactly the same width, e.g. Tech-Knowledge."
          />
          <Field name="tagline" label="Tagline" defaultValue={settings.brand.tagline} />
          <Field name="ownerName" label="Owner name" defaultValue={settings.brand.ownerName} />
          <Field name="ownerTitle" label="Owner title" defaultValue={settings.brand.ownerTitle} />
          <Field name="email" label="Email" defaultValue={settings.brand.email} />
          <Field name="phone" label="Phone" defaultValue={settings.brand.phone} />
          <Field name="whatsapp" label="WhatsApp number" defaultValue={settings.brand.whatsapp} help="Include country code, e.g. +256…" />
          <Field name="address" label="Address" defaultValue={settings.brand.address} />
          <Field name="location" label="Location description" defaultValue={settings.brand.location} />
          <Field name="hours" label="Working hours" defaultValue={settings.brand.hours} />
          <Field name="mapUrl" label="Map link" defaultValue={settings.brand.mapUrl} />
          <Field name="currency" label="Currency" defaultValue={settings.brand.currency} />
          <Field name="deliveryFee" label="Delivery fee (base UGX)" type="number" defaultValue={String(settings.brand.deliveryFee)} />
          <Field name="freeDeliveryFrom" label="Free delivery above (base UGX)" type="number" defaultValue={String(settings.brand.freeDeliveryFrom)} />
          <div>
            <label className="label" htmlFor="settings-currency">Display currency</label>
            <select id="settings-currency" name="currency" defaultValue={settings.brand.currency} className="select">
              <option value="UGX">UGX · Ugandan Shilling</option>
              <option value="USD">USD · US Dollar</option>
            </select>
            <p className="mt-1 text-[11px] text-muted">Orders are always stored in UGX; this only changes how prices are shown.</p>
          </div>
          <Field
            name="usdRate"
            label="UGX per 1 USD"
            type="number"
            defaultValue={String(settings.brand.usdRate)}
            help="Used to convert prices when USD is selected. Update it as the rate moves."
          />
          <label className="flex items-center gap-2 rounded-xl border border-line px-3 py-3 text-sm md:col-span-2">
            <input type="checkbox" name="showBothCurrencies" defaultChecked={settings.brand.showBothCurrencies} className="accent-[var(--accent)]" />
            Show the converted amount next to the selected currency
          </label>
          <Field name="descriptor" label="Short descriptor" defaultValue={settings.brand.descriptor} full />
          <div className="md:col-span-2">
            <ImageField name="logoUrl" label="Official brand logo" defaultValue={settings.brand.logoUrl} help="Upload the existing DanielsMrP logo. Leave blank to use the monogram." />
          </div>
          <div className="md:col-span-2 border-t border-line pt-4">
            <h3 className="text-[10px] uppercase tracking-[0.16em] text-muted">Social profiles</h3>
            <p className="mt-1 text-[11px] text-muted">Only networks with a link are shown on the site. Leave a field blank to hide that icon.</p>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              {["facebook", "instagram", "linkedin", "github", "x", "youtube", "tiktok"].map((network) => (
                <Field
                  key={network}
                  name={`social_${network}`}
                  label={`${network} URL`}
                  defaultValue={settings.social[network as keyof typeof settings.social]}
                />
              ))}
            </div>
          </div>
          <div className="md:col-span-2 border-t border-line pt-4">
            <h3 className="text-[10px] uppercase tracking-[0.16em] text-muted">Announcement bar</h3>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <Field name="announcementText" label="Announcement text" defaultValue={settings.announcement.text} />
              <Field name="announcementHref" label="Announcement link" defaultValue={settings.announcement.href} />
              <label className="flex items-center gap-2 text-sm sm:col-span-2">
                <input type="checkbox" name="announcementEnabled" defaultChecked={settings.announcement.enabled} className="accent-[var(--accent)]" />
                Show announcement bar on the public site
              </label>
            </div>
          </div>
        </Section>
      ) : null}

      {activeTab === "hero" ? (
        <Section title="Homepage hero" description="The first screen of the website. Keep the headline short and the description under 45 words." section="hero" tab={activeTab}>
          <Field name="eyebrow" label="Eyebrow" defaultValue={settings.hero.eyebrow} full />
          <Field name="headline" label="Headline line 1" defaultValue={settings.hero.headline} />
          <Field name="headlineAccent" label="Accent line (serif italic)" defaultValue={settings.hero.headlineAccent} />
          <Field name="subheadline" label="Small badge line" defaultValue={settings.hero.subheadline} />
          <Field name="badgeTitle" label="Floating badge title" defaultValue={settings.hero.badgeTitle} />
          <Field name="badgeText" label="Floating badge text" defaultValue={settings.hero.badgeText} />
          <Field name="primaryCtaLabel" label="Primary CTA label" defaultValue={settings.hero.primaryCtaLabel} />
          <Field name="primaryCtaHref" label="Primary CTA link" defaultValue={settings.hero.primaryCtaHref} />
          <Field name="secondaryCtaLabel" label="Secondary CTA label" defaultValue={settings.hero.secondaryCtaLabel} />
          <Field name="secondaryCtaHref" label="Secondary CTA link" defaultValue={settings.hero.secondaryCtaHref} />
          <Field name="description" label="Description" defaultValue={settings.hero.description} full textarea />
          <Field name="ticker" label="Ticker items (separate with ·)" defaultValue={settings.hero.ticker} full />
          <div className="md:col-span-2">
            <ImageField
              name="image"
              label="Cinematic hero background"
              defaultValue={settings.hero.image}
              help="Wide, dark image or a video still. It drifts and parallaxes as visitors scroll."
            />
          </div>
          <Field
            name="videoUrl"
            label="Hero background video (optional)"
            defaultValue={settings.hero.videoUrl}
            full
            help="MP4 or WEBM URL. Leave empty to use the cinematic image, which still drifts and parallaxes on scroll."
          />
          <div className="md:col-span-2">
            <ImageField
              name="portrait"
              label="Your personal photo (hero circle)"
              defaultValue={settings.hero.portrait}
              help="Square portrait works best. This is the dedicated space reserved for your own picture."
            />
          </div>
          <Field name="portraitCaption" label="Photo caption (your name)" defaultValue={settings.hero.portraitCaption} />
          <Field name="portraitNote" label="Photo note (your role)" defaultValue={settings.hero.portraitNote} />
          <Field name="imageSecondary" label="Small floating image (optional)" defaultValue={settings.hero.imageSecondary} full />
          <div className="md:col-span-2 rounded-xl border border-line p-3">
            <h3 className="text-[10px] uppercase tracking-[0.16em] text-muted">Hero advertisement banner</h3>
            <label className="mt-3 flex items-center gap-2 text-sm">
              <input type="checkbox" name="adBannerEnabled" defaultChecked={settings.hero.adBanner.enabled} className="accent-[var(--accent)]" />
              Show the banner inside the hero panel
            </label>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <ImageField name="adBannerImage" label="Banner image" defaultValue={settings.hero.adBanner.image} />
              <Field name="adBannerLabel" label="Small label" defaultValue={settings.hero.adBanner.label} />
              <Field name="adBannerTitle" label="Banner headline" defaultValue={settings.hero.adBanner.title} />
              <Field name="adBannerCtaLabel" label="Banner link label" defaultValue={settings.hero.adBanner.ctaLabel} />
              <Field name="adBannerText" label="Supporting line" defaultValue={settings.hero.adBanner.text} full />
              <Field name="adBannerHref" label="Banner link" defaultValue={settings.hero.adBanner.href} full />
            </div>
          </div>
        </Section>
      ) : null}

      {activeTab === "home" ? (
        <Section title="Homepage sections" description="Section headings, the 'why us' copy, process steps and business statistics." section="home" tab={activeTab}>
          <Field name="servicesEyebrow" label="Services eyebrow" defaultValue={settings.home.servicesEyebrow} />
          <Field name="servicesTitle" label="Services title" defaultValue={settings.home.servicesTitle} />
          <Field name="servicesIntro" label="Services intro" defaultValue={settings.home.servicesIntro} full textarea />
          <Field name="projectsEyebrow" label="Projects eyebrow" defaultValue={settings.home.projectsEyebrow} />
          <Field name="projectsTitle" label="Projects title" defaultValue={settings.home.projectsTitle} />
          <Field name="projectsIntro" label="Projects intro" defaultValue={settings.home.projectsIntro} full textarea />
          <Field name="productsEyebrow" label="Products eyebrow" defaultValue={settings.home.productsEyebrow} />
          <Field name="productsTitle" label="Products title" defaultValue={settings.home.productsTitle} />
          <Field name="productsIntro" label="Products intro" defaultValue={settings.home.productsIntro} full textarea />
          <Field name="whyEyebrow" label="Why us eyebrow" defaultValue={settings.home.whyEyebrow} />
          <Field name="whyTitle" label="Why us title" defaultValue={settings.home.whyTitle} />
          <Field name="whyBody" label="Why us body" defaultValue={settings.home.whyBody} full textarea />
          <div className="md:col-span-2"><ImageField name="whyImage" label="Why us image" defaultValue={settings.home.whyImage} /></div>
          <Field name="whyPoints" label="Why us points (one per line)" defaultValue={settings.home.whyPoints.join("\n")} full textarea />
          <Field
            name="whyCards"
            label="Why choose us cards (Title | Text | /link)"
            defaultValue={settings.home.whyCards.map((card) => `${card.title} | ${card.body} | ${card.href}`).join("\n")}
            full
            textarea
            help="One card per line. These render as the three bracket-corner cards under the why-us heading."
          />
          <Field name="processTitle" label="Process title" defaultValue={settings.home.processTitle} />
          <Field name="testimonialsTitle" label="Testimonials title" defaultValue={settings.home.testimonialsTitle} />
          <Field name="contactTitle" label="Contact section title" defaultValue={settings.home.contactTitle} full />
          <Field name="contactBody" label="Contact section body" defaultValue={settings.home.contactBody} full textarea />
          <Field name="processSteps" label="Process steps (Title | Body)" defaultValue={settings.home.processSteps.map((step) => `${step.title} | ${step.body}`).join("\n")} full textarea />
          <Field
            name="stats"
            label="Statistics (value | suffix | label)"
            defaultValue={settings.home.stats.map((stat) => `${stat.value} | ${stat.suffix ?? ""} | ${stat.label}`).join("\n")}
            full
            textarea
            help="Only publish figures you can verify."
          />
        </Section>
      ) : null}

      {activeTab === "about" ? (
        <Section title="About page" description="Story, mission, values, capabilities and credentials." section="about" tab={activeTab}>
          <Field name="eyebrow" label="Eyebrow" defaultValue={settings.about.eyebrow} />
          <Field name="title" label="Title" defaultValue={settings.about.title} />
          <Field name="intro" label="Profile summary (infographic)" defaultValue={settings.about.intro} full textarea />
          <Field name="mission" label="Mission" defaultValue={settings.about.mission} full textarea />
          <Field name="vision" label="Vision" defaultValue={settings.about.vision} full textarea />
          <div className="md:col-span-2"><ImageField name="image" label="About image" defaultValue={settings.about.image} /></div>
          <Field name="story" label="Story paragraphs (one per line)" defaultValue={settings.about.story.join("\n")} full textarea />
          <Field name="values" label="Values (Title | Body)" defaultValue={settings.about.values.map((value) => `${value.title} | ${value.body}`).join("\n")} full textarea />
          <Field name="capabilities" label="Capabilities (one per line)" defaultValue={settings.about.capabilities.join("\n")} full textarea />
          <Field name="experience" label="Experience (Title | Body)" defaultValue={settings.about.experience.map((entry) => `${entry.title} | ${entry.body}`).join("\n")} full textarea />
          <Field name="education" label="Education (one per line)" defaultValue={settings.about.education.join("\n")} full textarea />
          <Field name="certifications" label="Certifications (one per line)" defaultValue={settings.about.certifications.join("\n")} full textarea />
          <Field
            name="infoSkills"
            label="Infographic skills (Label | percent)"
            defaultValue={settings.about.infoSkills.map((skill) => `${skill.label} | ${skill.value}`).join("\n")}
            full
            textarea
            help="Drives the skill meters in the personal infographic on the About page."
          />
          <Field
            name="hobbies"
            label="Beyond work (Label | icon)"
            defaultValue={settings.about.hobbies.map((hobby) => `${hobby.label} | ${hobby.icon}`).join("\n")}
            full
            textarea
            help="Icons: training, reading, tinkering, community, design, network."
          />
        </Section>
      ) : null}

      {activeTab === "theme" ? (
        <Section title="Design template" description="Switch the whole website's visual identity. Every page and the dashboard adopt the selected template." section="theme" tab={activeTab}>
          <div className="md:col-span-2 grid gap-3 sm:grid-cols-3">
            {TEMPLATES.map((template) => (
              <label key={template.id} className={`cursor-pointer rounded-xl border p-4 transition-colors ${settings.theme.template === template.id ? "border-accent bg-accent-soft" : "border-line hover:border-line-strong"}`}>
                <div className="flex items-center justify-between">
                  <span className="font-display text-sm">{template.name}</span>
                  <input type="radio" name="template" value={template.id} defaultChecked={settings.theme.template === template.id} className="accent-[var(--accent)]" />
                </div>
                <div className="mt-3 flex gap-1.5">
                  {template.swatches.map((swatch) => (
                    <span key={swatch} className="h-5 w-5 rounded-full border border-white/20" style={{ background: swatch }} />
                  ))}
                </div>
                <p className="mt-3 text-[11px] leading-relaxed text-muted">{template.description}</p>
              </label>
            ))}
          </div>
          <div>
            <label className="label" htmlFor="defaultMode">Default colour mode</label>
            <select id="defaultMode" name="defaultMode" defaultValue={settings.theme.defaultMode} className="select">
              <option value="dark">Dark (recommended)</option>
              <option value="light">Light</option>
            </select>
            <p className="mt-1 text-[11px] text-muted">Visitors can still switch modes with the header toggle.</p>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-muted">
            <Palette className="h-4 w-4 text-accent" /> Template saves apply instantly · open the website in a new tab to review.
          </div>
        </Section>
      ) : null}

      {activeTab === "gallery" ? (
        <Section
          title="Field work photo gallery"
          description="Photos shown at /gallery. One image per line as URL | caption. Upload a file first, then paste the URL it returns."
          section="gallery"
          tab={activeTab}
        >
          <Field name="eyebrow" label="Eyebrow" defaultValue={settings.gallery.eyebrow} />
          <Field name="title" label="Title" defaultValue={settings.gallery.title} />
          <Field name="intro" label="Intro" defaultValue={settings.gallery.intro} full textarea />
          <Field
            name="images"
            label="Images (URL | caption)"
            defaultValue={settings.gallery.images.map((image) => `${image.url} | ${image.caption}`).join("\n")}
            full
            textarea
            help="Order here is the order on the page. Leave the caption blank to hide it."
          />
        </Section>
      ) : null}

      {activeTab === "email" ? (
        <Section
          title="Email delivery with Resend"
          description="Order confirmations and inquiry notifications are delivered with Resend. The API key lives only in the environment variables, never in the database."
          section="email"
          tab={activeTab}
        >
          <label className="flex items-center gap-2 rounded-xl border border-line px-3 py-3 text-sm">
            <input type="checkbox" name="sendOrderConfirmations" defaultChecked={settings.email.sendOrderConfirmations} className="accent-[var(--accent)]" />
            Email customers when they order and when the status changes
          </label>
          <label className="flex items-center gap-2 rounded-xl border border-line px-3 py-3 text-sm">
            <input type="checkbox" name="sendInquiryNotifications" defaultChecked={settings.email.sendInquiryNotifications} className="accent-[var(--accent)]" />
            Email us on new inquiries and acknowledge the sender
          </label>
          <Field name="fromName" label="From name" defaultValue={settings.email.fromName} />
          <Field
            name="fromAddress"
            label="From address"
            defaultValue={settings.email.fromAddress}
            help="Use onboarding@resend.dev until your domain is verified, then switch to e.g. hello@yourdomain.com."
          />
          <Field name="notifyAddress" label="Notification inbox" defaultValue={settings.email.notifyAddress} help="Where order and inquiry alerts are sent. Falls back to the business email." />
          <Field name="footerNote" label="Email footer line" defaultValue={settings.email.footerNote} full />
          <div className="md:col-span-2 rounded-xl border border-line bg-surface-2/50 p-3 text-[11px] leading-relaxed text-muted">
            Required environment variables: <code className="rounded bg-surface px-1">RESEND_API_KEY</code>, optional
            <code className="mx-1 rounded bg-surface px-1">RESEND_FROM_EMAIL</code>,
            <code className="mx-1 rounded bg-surface px-1">RESEND_FROM_NAME</code>,
            <code className="mx-1 rounded bg-surface px-1">ORDERS_NOTIFY_EMAIL</code>,
            <code className="mx-1 rounded bg-surface px-1">INQUIRY_NOTIFY_EMAIL</code>.
            Without a key the site keeps working and simply skips sending.
          </div>
        </Section>
      ) : null}

      {activeTab === "chatbot" ? (
        <Section
          title="Website chat assistant"
          description="The assistant answers from your FAQ list using keywords. Edit the welcome copy here and add or reword answers under FAQ & chatbot."
          section="chatbot"
          tab={activeTab}
        >
          <label className="flex items-center gap-2 rounded-xl border border-line px-3 py-3 text-sm md:col-span-2">
            <input type="checkbox" name="enabled" defaultChecked={settings.chatbot.enabled} className="accent-[var(--accent)]" />
            Show the chat assistant on the website
          </label>
          <Field name="title" label="Panel title" defaultValue={settings.chatbot.title} />
          <Field name="subtitle" label="Panel subtitle" defaultValue={settings.chatbot.subtitle} />
          <Field name="placeholder" label="Input placeholder" defaultValue={settings.chatbot.placeholder} />
          <Field name="whatsappLabel" label="WhatsApp button label" defaultValue={settings.chatbot.whatsappLabel} />
          <Field name="greeting" label="Greeting message" defaultValue={settings.chatbot.greeting} full textarea />
          <Field name="fallback" label="Reply when no answer matches" defaultValue={settings.chatbot.fallback} full textarea />
          <Field
            name="quickReplies"
            label="Quick reply buttons (one per line, max 6)"
            defaultValue={settings.chatbot.quickReplies.join("\n")}
            full
            textarea
          />
          <p className="md:col-span-2 rounded-xl border border-line bg-surface-2/50 p-3 text-[11px] leading-relaxed text-muted">
            Answers are matched by question text and the comma-separated keywords you set on each FAQ. Products, services and
            training intakes are also searchable by name. No external AI service is called, so the assistant never invents prices.
          </p>
        </Section>
      ) : null}

      {activeTab === "commerce" ? (
        <Section title="Store & payment options" description="Control checkout availability and which payment methods customers can select. Payment status is only trusted from verified webhooks or manual confirmation." section="commerce" tab={activeTab}>
          <label className="flex items-center gap-2 rounded-xl border border-line px-3 py-3 text-sm">
            <input type="checkbox" name="onlineCheckoutEnabled" defaultChecked={settings.commerce.onlineCheckoutEnabled} className="accent-[var(--accent)]" />
            Online checkout enabled
          </label>
          <label className="flex items-center gap-2 rounded-xl border border-line px-3 py-3 text-sm">
            <input type="checkbox" name="whatsappOrdersEnabled" defaultChecked={settings.commerce.whatsappOrdersEnabled} className="accent-[var(--accent)]" />
            WhatsApp ordering enabled
          </label>
          <Field name="checkoutNote" label="Checkout note" defaultValue={settings.commerce.checkoutNote} full textarea />
          <div className="md:col-span-2">
            <label className="label" htmlFor="settings-payment-methods">Payment methods (editable)</label>
            <textarea
              id="settings-payment-methods"
              name="paymentMethods"
              rows={8}
              className="textarea font-mono text-[12px]"
              defaultValue={settings.commerce.paymentMethods
                .map((method) => `${method.id} | ${method.label} | ${method.description} | ${method.requiresProof ? "yes" : "no"} | ${method.enabled ? "on" : "off"}`)
                .join("\n")}
            />
            <p className="mt-1 text-[11px] leading-relaxed text-muted">
              One per line: <code className="rounded bg-surface px-1">id | Label | Description | screenshot yes/no | on/off</code>.
              Add MTN, Airtel, bank or any other option here; disabled lines stay hidden at checkout. Customers are asked for a
              screenshot when the fourth column is <em>yes</em>.
            </p>
          </div>
          <p className="md:col-span-2 flex items-start gap-2 rounded-xl border border-line bg-surface-2/50 p-3 text-[11px] leading-relaxed text-muted">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
            Payment screenshots are stored with the order and verified by you under Orders. To add an online card gateway later,
            configure Flutterwave or Pesapal keys in the environment and point their webhook at
            <code className="mx-1 rounded bg-surface px-1">/api/payments/webhook</code>. Secrets are verified server-side and card data is never stored.
          </p>
        </Section>
      ) : null}

      {activeTab === "seo" ? (
        <Section title="SEO & sharing" description="Titles, descriptions, Open Graph imagery and canonical URL. The sitemap and robots.txt are generated from these values." section="seo" tab={activeTab}>
          <Field name="title" label="Meta title" defaultValue={settings.seo.title} full />
          <Field name="description" label="Meta description" defaultValue={settings.seo.description} full textarea />
          <Field name="keywords" label="Keywords (comma separated)" defaultValue={settings.seo.keywords} full />
          <Field name="siteUrl" label="Canonical site URL" defaultValue={settings.seo.siteUrl} />
          <Field name="twitterHandle" label="Twitter / X handle" defaultValue={settings.seo.twitterHandle} />
          <div className="md:col-span-2"><ImageField name="ogImage" label="Open Graph image" defaultValue={settings.seo.ogImage} help="1200 × 630 recommended." /></div>
        </Section>
      ) : null}

      {activeTab === "security" ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <form action={changePasswordAction} className="card p-5">
            <h2 className="font-display text-lg">Change administrator password</h2>
            <p className="mt-1 text-xs text-muted">Signed in as {admin.email}. Use at least 10 characters and store it in a password manager.</p>
            <div className="mt-4 grid gap-4">
              <div>
                <label className="label" htmlFor="currentPassword">Current password</label>
                <input id="currentPassword" name="currentPassword" type="password" required className="input" autoComplete="current-password" />
              </div>
              <div>
                <label className="label" htmlFor="newPassword">New password</label>
                <input id="newPassword" name="newPassword" type="password" required minLength={10} className="input" autoComplete="new-password" />
              </div>
              <button type="submit" className="btn btn-primary btn-sm">Update password</button>
            </div>
          </form>
          <div className="card p-5">
            <h2 className="font-display text-lg">Security posture</h2>
            <ul className="mt-3 space-y-2.5 text-xs text-muted">
              {[
                "Passwords hashed with scrypt + per-user salt",
                "Server-side sessions with 12-hour expiry",
                "Admin dashboard never linked from public pages",
                "Rate limiting on login, checkout, tracking and forms",
                "Stock and prices always recomputed server-side",
                "Payment status only set by verified actions",
                "Uploads type-checked and size limited",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" /> {item}
                </li>
              ))}
            </ul>
            <Link href="/" target="_blank" className="btn btn-outline btn-sm mt-4">
              Review public site <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Section({
  title,
  description,
  section,
  tab,
  children,
}: {
  title: string;
  description: string;
  section: string;
  tab: string;
  children: React.ReactNode;
}) {
  return (
    <form action={saveSettingsAction} className="card p-5">
      <input type="hidden" name="section" value={section} />
      <input type="hidden" name="tab" value={tab} />
      <div className="border-b border-line pb-4">
        <h2 className="font-display text-lg">{title}</h2>
        <p className="mt-1 max-w-2xl text-[11px] leading-relaxed text-muted">{description}</p>
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-2">{children}</div>
      <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-line pt-4">
        <button type="submit" className="btn btn-primary btn-sm">Save & publish</button>
        <a href="/" target="_blank" className="text-[11px] text-muted hover:text-accent">Preview website ↗</a>
      </div>
    </form>
  );
}

function Field({
  name,
  label,
  defaultValue,
  type = "text",
  full,
  textarea,
  help,
  disabled,
}: {
  name: string;
  label: string;
  defaultValue: string;
  type?: string;
  full?: boolean;
  textarea?: boolean;
  help?: string;
  disabled?: boolean;
}) {
  return (
    <div className={full ? "md:col-span-2" : undefined}>
      <label className="label" htmlFor={`settings-${name}`}>{label}</label>
      {textarea ? (
        <textarea id={`settings-${name}`} name={name} defaultValue={defaultValue} rows={6} className="textarea" disabled={disabled} />
      ) : (
        <input id={`settings-${name}`} name={name} type={type} defaultValue={defaultValue} className="input" disabled={disabled} />
      )}
      {help ? <p className="mt-1 text-[11px] text-muted">{help}</p> : null}
    </div>
  );
}
