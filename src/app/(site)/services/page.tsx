import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { PageHero } from "@/components/site/ui";
import { Reveal, Stagger } from "@/components/motion";
import { getServices } from "@/lib/queries";
import { FrameButton } from "@/components/ui/frame-button";
import { CtaButton } from "@/components/ui/cta-button";
import { getSettings } from "@/lib/settings";
import { whatsappLink } from "@/lib/utils";
import { priceRangeLabel } from "@/lib/money";
import { WhatsAppGlyph } from "@/components/brand/social-icons";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Technology services · networking, CCTV, software & support",
  description:
    "Explore DanielsMrP services: networking and WiFi, MikroTik hotspot systems, CCTV installation, computer repair, web and software development, databases, branding and IT support.",
};

export default async function ServicesPage() {
  const [services, settings] = await Promise.all([getServices(), getSettings()]);

  return (
    <>
      <PageHero
        eyebrow="Services"
        title={<>Technology services that hold the <span className="serif-accent text-accent">whole stack</span> together.</>}
        intro="From the cable in the ceiling to the dashboard your team uses every day · one accountable partner for infrastructure, software and support."
        meta={
          <div className="flex flex-wrap gap-2">
            <span className="tag">Site surveys</span>
            <span className="tag">Fixed quotations in UGX</span>
            <span className="tag">Installation & handover</span>
            <span className="tag">Maintenance plans</span>
          </div>
        }
      />

      <section className="shell py-14 md:py-20">
        <Stagger className="grid gap-5 md:grid-cols-2" selector="article">
          {services.map((service, index) => (
            <article key={service.id} className="card card-hover group flex flex-col overflow-hidden">
              <Link href={`/services/${service.slug}`} className="zoom-media block aspect-[16/9] overflow-hidden bg-surface-2">
                {service.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={service.imageUrl} alt={service.title} loading="lazy" className="h-full w-full object-cover" />
                ) : (
                  <div className="grid h-full w-full place-items-center text-xs uppercase tracking-widest text-muted">{service.title}</div>
                )}
              </Link>
              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-muted">Service {String(index + 1).padStart(2, "0")}</p>
                  <p className="text-[11px] text-accent">{priceRangeLabel(service.startingPrice, service.priceMax, settings.brand)}</p>
                </div>
                <h2 className="mt-3 font-display text-xl tracking-tight md:text-2xl">
                  <Link href={`/services/${service.slug}`} className="transition-colors group-hover:text-accent">{service.title}</Link>
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">{service.excerpt}</p>
                {service.benefits.length ? (
                  <ul className="mt-4 grid gap-1.5">
                    {service.benefits.slice(0, 3).map((benefit) => (
                      <li key={benefit} className="flex items-start gap-2 text-xs text-ink/80">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                        {benefit}
                      </li>
                    ))}
                  </ul>
                ) : null}
                <div className="mt-auto flex items-center justify-between pt-5">
                  <Link href={`/services/${service.slug}`} className="text-xs font-medium text-ink transition-colors hover:text-accent">
                    View service & request quote
                  </Link>
                  <span className="grid h-9 w-9 place-items-center rounded-full border border-line text-muted transition-all group-hover:border-accent group-hover:bg-accent group-hover:text-accent-contrast">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </div>
            </article>
          ))}
        </Stagger>

        {!services.length ? (
          <p className="card p-10 text-center text-sm text-muted">Services are being updated. Please contact us for current offerings.</p>
        ) : null}
      </section>

      <section className="shell pb-20">
        <Reveal className="card grid gap-8 p-8 md:grid-cols-[1.3fr_0.7fr] md:items-center md:p-12">
          <div>
            <p className="eyebrow">Not sure where to start?</p>
            <h2 className="display-sm mt-3 text-balance">Book a site survey and get a documented scope.</h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
              We assess your location, existing equipment and requirements, then propose a right sized solution with clear pricing.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <CtaButton href="/contact">Request a quotation</CtaButton>
            <a
              href={whatsappLink(settings.brand.whatsapp, `Hello ${settings.brand.name}, I would like to book a site survey.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline"
            >
              <WhatsAppGlyph className="h-4 w-4 text-[#25D366]" /> WhatsApp {settings.brand.phone}
            </a>
          </div>
        </Reveal>
      </section>
    </>
  );
}
