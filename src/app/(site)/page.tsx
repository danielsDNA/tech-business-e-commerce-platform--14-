import Link from "next/link";
import { ArrowUpRight, BadgeCheck, Clock, Mail, MapPin, Phone, Star } from "lucide-react";
import { getSettings } from "@/lib/settings";
import { FrameButton } from "@/components/ui/frame-button";
import { CtaButton } from "@/components/ui/cta-button";
import { ProcessRadial } from "@/components/site/process-radial";
import { getProducts, getProjects, getServices, getTestimonials, getTrainingCourses, getFaqs } from "@/lib/queries";
import { Counter, Marquee, Reveal, Stagger } from "@/components/motion";
import { SectionHead } from "@/components/site/ui";
import { BlobProductCard } from "@/components/site/blob-product-card";
import { ServiceIndex } from "@/components/site/service-index";
import { ReasonCards } from "@/components/site/reason-cards";
import { FaqAccordion } from "@/components/site/faq-accordion";
import { CinematicHero } from "@/components/site/hero";
import { SocialLinks, WhatsAppGlyph, type SocialLinksMap } from "@/components/brand/social-icons";
import { formatDate, whatsappLink } from "@/lib/utils";
import { formatMoney } from "@/lib/money";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, services, projects, products, testimonials] = await Promise.all([
    getSettings(),
    getServices({ limit: 8 }),
    getProjects({ featuredOnly: true, limit: 4 }),
    getProducts({ featuredOnly: true, limit: 4 }),
    getTestimonials(3),
  ]);
  const training = await getTrainingCourses(3);
  const homeFaqs = (await getFaqs({ homeOnly: true })).slice(0, 4);

  const { brand, hero, home, social } = settings;
  const showcaseProjects = projects.length ? projects : await getProjects({ limit: 4 });
  const showcaseProducts = products.length ? products : await getProducts({ limit: 4 });

  const socials: SocialLinksMap = {
    facebook: social.facebook,
    instagram: social.instagram,
    linkedin: social.linkedin,
    github: social.github,
    x: social.x,
    youtube: social.youtube,
    tiktok: social.tiktok,
    whatsapp: brand.whatsapp ? `https://wa.me/${brand.whatsapp.replace(/[^0-9]/g, "")}` : "",
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: brand.fullName,
    description: settings.seo.description,
    url: settings.seo.siteUrl,
    email: brand.email,
    telephone: brand.phone,
    address: { "@type": "PostalAddress", addressLocality: brand.location, addressCountry: "UG" },
    image: hero.image,
    priceRange: brand.currency,
    sameAs: Object.values(socials).filter(Boolean),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <CinematicHero settings={settings} />

      <div className="border-y border-line bg-surface/30 py-4">
        <Marquee items={hero.ticker.split("·").map((item) => item.trim()).filter(Boolean)} />
      </div>

      {/* ------------------------------------------------------ capabilities */}
      <section className="shell py-18 md:py-24">
        <Reveal>
          <SectionHead
            eyebrow={home.servicesEyebrow}
            title={home.servicesTitle}
            intro={home.servicesIntro}
            action={{ href: "/services", label: "All services" }}
          />
        </Reveal>
        <Reveal delay={0.05}>
          <ServiceIndex
            items={services.map((service) => ({
              id: service.id,
              title: service.title,
              slug: service.slug,
              excerpt: service.excerpt,
              imageUrl: service.imageUrl,
              startingPrice: service.startingPrice,
              priceMax: service.priceMax,
            }))}
          />
        </Reveal>
      </section>

      {/* -------------------------------------------------------- recent work */}
      <section className="border-y border-line bg-surface/20 py-18 md:py-24">
        <div className="shell">
          <Reveal>
            <SectionHead
              eyebrow={home.projectsEyebrow}
              title={home.projectsTitle}
              intro={home.projectsIntro}
              action={{ href: "/portfolio", label: "View portfolio" }}
            />
          </Reveal>
          <Stagger className="mt-10 grid gap-5 md:grid-cols-2" selector="article">
            {showcaseProjects.map((project, index) => (
              <article
                key={project.id}
                className={`frame-card group overflow-hidden ${index === 0 ? "md:col-span-2" : ""}`}
                style={{ ["--frame-color" as string]: index === 0 ? "var(--brand-blue)" : "var(--brand-cyan)" }}
              >
                <span className="cross cross-tr h-10 w-10" aria-hidden="true" />
                <Link href={`/portfolio/${project.slug}`} className="block">
                  <div className={`zoom-media relative overflow-hidden bg-surface-2 ${index === 0 ? "aspect-[16/9]" : "aspect-[16/10]"}`}>
                    {project.coverImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={project.coverImage} alt={project.title} loading="lazy" className="h-full w-full object-cover" />
                    ) : (
                      <div className="grid h-full w-full place-items-center text-xs uppercase tracking-widest text-muted">{project.category}</div>
                    )}
                    <div className="project-tile__scrim absolute inset-0" />
                    <div className="absolute inset-x-5 bottom-5 flex flex-wrap items-end justify-between gap-3">
                      <div>
                        <p className="project-tile__meta text-[10px] uppercase tracking-[0.18em] text-brand-cyan">
                          {project.category} · {formatDate(project.completedAt)}
                        </p>
                        <h3 className={`project-tile__title mt-2 font-display tracking-tight ${index === 0 ? "text-2xl md:text-4xl" : "text-xl md:text-2xl"}`}>
                          {project.title}
                        </h3>
                        <p className="project-tile__summary mt-1.5 max-w-xl text-xs md:text-[13px]">{project.summary}</p>
                      </div>
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/25 bg-white/15 text-white backdrop-blur transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:bg-brand-blue group-hover:text-white">
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </div>
                  </div>
                </Link>
              </article>
            ))}
          </Stagger>
        </div>
      </section>

      {/* ------------------------------------------------------------- why us */}
      <section className="shell py-18 md:py-24">
        <Reveal className="text-center">
          <p className="eyebrow">{home.whyEyebrow}</p>
          <h2 className="display-sm mx-auto mt-3 max-w-2xl text-balance">{home.whyTitle}</h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-muted">{home.whyBody}</p>
        </Reveal>
        <Reveal delay={0.05} className="mt-10">
          <ReasonCards cards={home.whyCards.length ? home.whyCards : home.whyPoints.map((point, index) => ({ title: `Reason ${index + 1}`, body: point, href: "/contact" }))} />
        </Reveal>
        <Reveal delay={0.08} className="mt-8">
          <div className="flex flex-wrap items-center justify-center gap-4">
            <FrameButton href="/about" trailing={<ArrowUpRight className="h-3.5 w-3.5" />}>
              More about DanielsMrP
            </FrameButton>
            <CtaButton href="/contact" size="sm">Start a project</CtaButton>
          </div>
        </Reveal>
      </section>

      {/* -------------------------------------------------------------- stats */}
      <section className="border-y border-line bg-surface/30 py-12">
        <div className="shell grid grid-cols-2 gap-8 md:grid-cols-4">
          {home.stats.map((stat) => (
            <Reveal key={stat.label} className="text-center md:text-left">
              <p className="font-display text-4xl tracking-tight md:text-5xl">
                <Counter value={stat.value} suffix={stat.suffix ?? ""} />
              </p>
              <p className="mt-2 text-[11px] uppercase tracking-[0.16em] text-muted">{stat.label}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ----------------------------------------------------------- products */}
      <section className="shell py-18 md:py-24">
        <Reveal>
          <SectionHead
            eyebrow={home.productsEyebrow}
            title={home.productsTitle}
            intro={home.productsIntro}
            action={{ href: "/shop", label: "Browse store" }}
          />
        </Reveal>
        <Stagger className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:gap-5" selector="article">
          {showcaseProducts.map((product, index) => (
            <BlobProductCard key={product.id} product={product} index={index} />
          ))}
        </Stagger>
        <p className="mt-6 text-xs text-muted">
          Prices shown in {brand.currency}. Delivery and installation options are confirmed when we reply to your order.
        </p>
      </section>

      {/* ----------------------------------------------------------- training */}
      {training.length ? (
        <section className="shell py-18 md:py-24">
          <Reveal>
            <SectionHead
              eyebrow="Training & online studies"
              title="Learn the skills we use on site."
              intro="Small intakes in networking, CCTV, web development, graphics design and IT support. Registration details are published by our team."
              action={{ href: "/training", label: "All classes" }}
            />
          </Reveal>
          <Stagger className="mt-10 grid gap-5 md:grid-cols-3" selector="article">
            {training.map((course) => (
              <article key={course.id} className="card card-hover flex flex-col overflow-hidden">
                <Link href="/training" className="zoom-media block aspect-[16/9] overflow-hidden bg-surface-2">
                  {course.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={course.imageUrl} alt={course.title} loading="lazy" className="h-full w-full object-cover" />
                  ) : (
                    <div className="grid h-full place-items-center text-[10px] uppercase tracking-widest text-muted">Training</div>
                  )}
                </Link>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex flex-wrap gap-1.5">
                    <span className="badge badge-info capitalize">{course.mode}</span>
                    <span className="badge">{course.level}</span>
                    {course.isRegistrationOpen ? <span className="badge badge-success">Open</span> : <span className="badge badge-neutral">Waitlist</span>}
                  </div>
                  <h3 className="mt-2 font-display text-base leading-snug tracking-tight">{course.title}</h3>
                  <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-muted">{course.summary}</p>
                  <p className="mt-3 text-[11px] text-muted">Starts {formatDate(course.startsOn)} · {course.duration}</p>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <span className="font-display text-sm text-brand-red">{course.fee > 0 ? formatMoney(course.fee, brand) : "Fee on request"}</span>
                    <CtaButton href="/training#register" size="sm">Register</CtaButton>
                  </div>
                </div>
              </article>
            ))}
          </Stagger>
        </section>
      ) : null}

      {/* ------------------------------------------------------------ process */}
      <section className="border-y border-line bg-surface/20 py-18 md:py-24">
        <div className="shell">
          <Reveal>
            <SectionHead eyebrow="How we work" title={home.processTitle} />
          </Reveal>
          <div className="mt-10">
            <ProcessRadial />
          </div>
        </div>
      </section>

      {/* --------------------------------------------------------------- faq */}
      {homeFaqs.length ? (
        <section className="shell py-18 md:py-24">
          <Reveal>
            <SectionHead
              eyebrow="FAQ"
              title="Answers before you ask."
              intro="Short, honest answers about pricing, delivery and installation. The full list lives on the FAQ page, and the chat assistant can answer instantly."
              action={{ href: "/faq", label: "All questions" }}
            />
          </Reveal>
          <Reveal delay={0.05} className="mt-8">
            <FaqAccordion
              items={homeFaqs.map((item) => ({ id: item.id, question: item.question, answer: item.answer, category: item.category }))}
            />
          </Reveal>
        </section>
      ) : null}

      {/* ------------------------------------------------------- testimonials */}
      {testimonials.length ? (
        <section className="shell py-18 md:py-24">
          <Reveal>
            <SectionHead eyebrow="Client voices" title={home.testimonialsTitle} />
          </Reveal>
          <Stagger className="mt-10 grid gap-5 md:grid-cols-3" selector="figure">
            {testimonials.map((testimonial) => (
              <figure key={testimonial.id} className="card flex h-full flex-col p-6">
                <div className="flex gap-0.5 text-brand-amber">
                  {Array.from({ length: Math.min(5, Math.max(1, testimonial.rating)) }).map((_, index) => (
                    <Star key={index} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
                <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-ink/90">“{testimonial.quote}”</blockquote>
                <figcaption className="mt-6 border-t border-line pt-4">
                  <p className="font-display text-sm">{testimonial.name}</p>
                  <p className="text-[11px] text-muted">{testimonial.role}</p>
                </figcaption>
              </figure>
            ))}
          </Stagger>
        </section>
      ) : null}

      {/* ----------------------------------------------------------- contact */}
      <section className="shell pb-24">
        <Reveal className="orbit-panel relative overflow-hidden p-8 md:p-12">
          <span className="orbit-red-ring h-20 w-20" aria-hidden="true" />
          <div className="relative grid gap-9 lg:grid-cols-[1.3fr_0.7fr] lg:items-center">
            <div>
              <p className="eyebrow">Contact</p>
              <h2 className="display-sm mt-3 max-w-2xl text-balance">{home.contactTitle}</h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">{home.contactBody}</p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <CtaButton href="/contact">Request a quote</CtaButton>
                <FrameButton href="/services" trailing={<ArrowUpRight className="h-3.5 w-3.5" />}>
                  Browse services
                </FrameButton>
                <a
                  href={whatsappLink(brand.whatsapp, `Hello ${brand.name}, I would like a quote.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline"
                >
                  <WhatsAppGlyph className="h-4 w-4 text-[#25D366]" /> Chat on WhatsApp
                </a>
                <SocialLinks links={socials} />
              </div>
            </div>
            <div className="space-y-3 text-sm">
              <a href={`mailto:${brand.email}`} className="flex items-center gap-3 rounded-xl border border-line px-4 py-3 text-muted transition-colors hover:border-brand-cyan hover:text-ink">
                <Mail className="h-4 w-4 text-brand-cyan" /> {brand.email}
              </a>
              <a href={`tel:${brand.phone.replace(/\s/g, "")}`} className="flex items-center gap-3 rounded-xl border border-line px-4 py-3 text-muted transition-colors hover:border-brand-cyan hover:text-ink">
                <Phone className="h-4 w-4 text-brand-cyan" /> {brand.phone}
              </a>
              <p className="flex items-center gap-3 rounded-xl border border-line px-4 py-3 text-muted">
                <MapPin className="h-4 w-4 text-brand-cyan" /> {brand.location}
              </p>
              <p className="flex items-center gap-3 px-1 text-[11px] text-muted">
                <Clock className="h-3.5 w-3.5 text-brand-cyan" /> {brand.hours}
              </p>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
