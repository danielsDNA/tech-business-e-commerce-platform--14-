import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { SocialLinks, WhatsAppGlyph, type SocialLinksMap } from "@/components/brand/social-icons";
import { PageHero } from "@/components/site/ui";
import { InquiryForm } from "@/components/site/inquiry-form";
import { getServices } from "@/lib/queries";
import { getSettings } from "@/lib/settings";
import { whatsappLink } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact & service requests",
  description:
    "Talk to DanielsMrP about networking, CCTV, software or IT support. Request a quotation, book a site survey or send a message · we reply within one business day.",
};

export default async function ContactPage() {
  const [settings, services] = await Promise.all([getSettings(), getServices()]);
  const { brand } = settings;

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title={<>Tell us what needs to <span className="serif-accent text-accent">work better</span>.</>}
        intro="Send a service request with your site details, or simply message us. Every enquiry reaches the owner directly in the dashboard."
        meta={
          <a
            href={whatsappLink(brand.whatsapp, `Hello ${brand.name}, I would like to discuss a project.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="cta-red cta-red--sm"
          >
            <WhatsAppGlyph className="h-4 w-4" /> Chat on WhatsApp
          </a>
        }
      />

      <section className="shell grid gap-6 py-12 md:grid-cols-2 lg:grid-cols-4">
        {[
          { Icon: Phone, label: "Call", value: brand.phone, href: `tel:${brand.phone.replace(/\s/g, "")}` },
          { Icon: Mail, label: "Email", value: brand.email, href: `mailto:${brand.email}` },
          { Icon: Phone, label: "WhatsApp", value: brand.whatsapp, href: whatsappLink(brand.whatsapp, `Hello ${brand.name}`) },
          { Icon: Clock, label: "Working hours", value: brand.hours },
        ].map(({ Icon, label, value, href }) => {
          const content = (
            <>
              <span className="grid h-9 w-9 place-items-center rounded-full border border-line bg-surface-2 text-accent">
                <Icon className="h-4 w-4" />
              </span>
              <span>
                <span className="block text-[10px] uppercase tracking-[0.18em] text-muted">{label}</span>
                <span className="mt-1 block text-sm text-ink">{value}</span>
              </span>
            </>
          );
          return href ? (
            <a key={label} href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="card card-hover flex items-start gap-3 p-5">
              {content}
            </a>
          ) : (
            <div key={label} className="card flex items-start gap-3 p-5">{content}</div>
          );
        })}
      </section>

      <section className="shell grid gap-6 pb-16 lg:grid-cols-2 lg:items-start">
        <div className="card p-6 md:p-8">
          <p className="eyebrow">Service request</p>
          <h2 className="display-sm mt-3 text-2xl md:text-3xl">Book a technician or site survey</h2>
          <p className="mt-3 text-sm text-muted">
            Provide as much detail as possible · the site, number of devices and deadlines. We confirm availability before any work begins.
          </p>
          <div className="mt-6">
            <InquiryForm mode="service" compact services={services.map((service) => ({ id: service.id, title: service.title }))} />
          </div>
        </div>

        <div className="space-y-6">
          <div className="card p-6 md:p-8">
            <p className="eyebrow">General message</p>
            <h2 className="font-display text-2xl">Questions, partnerships or support</h2>
            <div className="mt-5">
              <InquiryForm mode="message" compact />
            </div>
          </div>

          <div className="card p-6">
            <p className="eyebrow flex items-center gap-1.5"><MapPin className="h-3 w-3" /> Location</p>
            <p className="mt-2 text-sm">{brand.location}</p>
            <p className="mt-1 text-xs text-muted">{brand.address}</p>
            <a href={brand.mapUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm mt-4">
              Open in maps
            </a>
            <SocialLinks
              className="mt-4"
              links={{
                facebook: settings.social.facebook,
                instagram: settings.social.instagram,
                linkedin: settings.social.linkedin,
                github: settings.social.github,
                x: settings.social.x,
                youtube: settings.social.youtube,
                tiktok: settings.social.tiktok,
                whatsapp: brand.whatsapp ? `https://wa.me/${brand.whatsapp.replace(/[^0-9]/g, "")}` : "",
              } satisfies SocialLinksMap}
            />
            <hr className="my-5 border-line" />
            <p className="text-xs leading-relaxed text-muted">
              On site visits are scheduled after a short phone or WhatsApp consultation. Nationwide projects are supported with
              travel agreed upfront.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
