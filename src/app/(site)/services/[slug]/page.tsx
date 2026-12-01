import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Check, PackageCheck } from "lucide-react";
import { getProjectsForService, getServiceBySlug, getServices } from "@/lib/queries";
import { getSettings } from "@/lib/settings";
import { InquiryForm } from "@/components/site/inquiry-form";
import { FrameButton } from "@/components/ui/frame-button";
import { CtaButton } from "@/components/ui/cta-button";
import { Reveal } from "@/components/motion";
import { whatsappLink } from "@/lib/utils";
import { formatMoney, priceRangeLabel } from "@/lib/money";
import { WhatsAppGlyph } from "@/components/brand/social-icons";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) return { title: "Service not found" };
  return {
    title: service.title,
    description: service.excerpt || service.description.slice(0, 155),
    openGraph: {
      title: service.title,
      description: service.excerpt,
      images: service.imageUrl ? [{ url: service.imageUrl }] : undefined,
    },
  };
}

export default async function ServiceDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const [service, settings, allServices] = await Promise.all([getServiceBySlug(slug), getSettings(), getServices()]);
  if (!service || !service.isPublished) notFound();

  const relatedProjects = await getProjectsForService(service.id);

  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <div className="glow-orb -left-20 top-0 h-64 w-64 opacity-40" />
        <div className="shell relative py-12 md:py-16">
          <Link href="/services" className="inline-flex items-center gap-2 text-xs text-muted transition-colors hover:text-ink">
            <ArrowLeft className="h-3.5 w-3.5" /> All services
          </Link>
          <div className="mt-6 grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <div>
              <p className="eyebrow">Service · {settings.brand.name}</p>
              <h1 className="display-sm mt-4 max-w-2xl text-balance">{service.title}</h1>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted md:text-base">{service.excerpt}</p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <CtaButton href="#request">Request a quotation</CtaButton>
                <a
                  href={whatsappLink(settings.brand.whatsapp, `Hello ${settings.brand.name}, I need help with: ${service.title}.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline"
                >
                  <WhatsAppGlyph className="h-4 w-4 text-[#25D366]" /> WhatsApp
                </a>
                <span className="text-sm text-muted">
                  {service.startingPrice || service.priceMax ? (
                    <><strong className="font-medium text-ink">{priceRangeLabel(service.startingPrice, service.priceMax, settings.brand)}</strong></>
                  ) : (
                    "Custom quotation"
                  )}
                </span>
              </div>
            </div>
            <div className="overflow-hidden edge-half-lg border border-line">
              {service.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={service.imageUrl} alt={service.title} className="aspect-[4/3] w-full object-cover" />
              ) : (
                <div className="grid aspect-[4/3] place-items-center bg-surface-2 text-xs uppercase tracking-widest text-muted">{service.title}</div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="shell grid gap-12 py-14 lg:grid-cols-[1.35fr_0.65fr] md:py-20">
        <div className="space-y-12">
          <Reveal>
            <h2 className="font-display text-2xl">What this service covers</h2>
            <div className="prose-rich mt-4 max-w-2xl text-sm">
              {service.description.split(/\n{2,}/).map((paragraph, index) => (
                <p key={index} className="whitespace-pre-line">{paragraph}</p>
              ))}
            </div>
          </Reveal>

          <div className="grid gap-6 md:grid-cols-2">
            <Reveal className="card p-6">
              <h3 className="eyebrow">Benefits</h3>
              <ul className="mt-4 space-y-2.5">
                {service.benefits.length ? service.benefits.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-ink/90">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" /> {item}
                  </li>
                )) : <li className="text-sm text-muted">Discuss requirements with our team.</li>}
              </ul>
            </Reveal>
            <Reveal className="card p-6" delay={0.06}>
              <h3 className="eyebrow">Deliverables</h3>
              <ul className="mt-4 space-y-2.5">
                {service.deliverables.length ? service.deliverables.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-ink/90">
                    <PackageCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" /> {item}
                  </li>
                )) : <li className="text-sm text-muted">Scope confirmed after survey.</li>}
              </ul>
            </Reveal>
          </div>

          {relatedProjects.length ? (
            <Reveal>
              <h2 className="font-display text-2xl">Related projects</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {relatedProjects.map((project) => (
                  <Link key={project.id} href={`/portfolio/${project.slug}`} className="card card-hover group overflow-hidden">
                    <div className="zoom-media aspect-[16/10] overflow-hidden bg-surface-2">
                      {project.coverImage ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={project.coverImage} alt={project.title} loading="lazy" className="h-full w-full object-cover" />
                      ) : (
                        <div className="grid h-full place-items-center text-xs uppercase tracking-widest text-muted">{project.category}</div>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-3 p-4">
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.18em] text-muted">{project.category}</p>
                        <p className="mt-1 font-display text-sm tracking-tight group-hover:text-accent">{project.title}</p>
                      </div>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-muted" />
                    </div>
                  </Link>
                ))}
              </div>
            </Reveal>
          ) : null}

          <div id="request" className="scroll-mt-24">
            <h2 className="font-display text-2xl">Request this service</h2>
            <p className="mt-2 text-sm text-muted">Share your requirements · we reply with availability, timeline and a fixed quotation.</p>
            <div className="card mt-5 p-6">
              <InquiryForm
                mode="service"
                defaultServiceId={service.id}
                services={allServices.map((item) => ({ id: item.id, title: item.title }))}
              />
            </div>
          </div>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="card p-6">
            <p className="eyebrow">Talk to an engineer</p>
            <p className="mt-3 font-display text-xl">{settings.brand.phone}</p>
            <p className="mt-1 text-xs text-muted">{settings.brand.hours}</p>
            <div className="mt-4 grid gap-2">
              <a href={`tel:${settings.brand.phone.replace(/\s/g, "")}`} className="btn btn-outline btn-sm">Call now</a>
              <a href={`mailto:${settings.brand.email}`} className="btn btn-ghost btn-sm">{settings.brand.email}</a>
            </div>
          </div>
          <div className="card p-6">
            <p className="eyebrow">Other services</p>
            <ul className="mt-4 space-y-2">
              {allServices.filter((item) => item.id !== service.id).slice(0, 6).map((item) => (
                <li key={item.id}>
                  <Link href={`/services/${item.slug}`} className="flex items-center justify-between gap-2 text-sm text-muted transition-colors hover:text-accent">
                    {item.title} <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          {service.startingPrice || service.priceMax ? (
            <div className="card p-6">
              <p className="eyebrow">Indicative pricing</p>
              <p className="mt-2 font-display text-xl">{priceRangeLabel(service.startingPrice, service.priceMax, settings.brand)}</p>
              {service.startingPrice && service.priceMax ? (
                <p className="mt-1 text-[11px] text-muted">
                  From {formatMoney(service.startingPrice, settings.brand)} up to {formatMoney(service.priceMax, settings.brand)}.
                </p>
              ) : null}
              <p className="mt-2 text-[11px] leading-relaxed text-muted">
                Guide price only. The final quotation follows a site survey and material list.
              </p>
            </div>
          ) : null}
        </aside>
      </section>
    </>
  );
}
