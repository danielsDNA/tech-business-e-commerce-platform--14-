import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { getSettings } from "@/lib/settings";
import { siteLinks } from "@/lib/nav";
import { BrandLogo } from "@/components/brand/logo";
import { SocialLinks, type SocialLinksMap } from "@/components/brand/social-icons";
import { NewsletterForm } from "@/components/site/newsletter-form";

export async function SiteFooter() {
  const settings = await getSettings();
  const { brand, social } = settings;
  const year = new Date().getFullYear();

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

  return (
    <footer className="site-footer relative mt-24">
      <div className="shell py-14 md:py-18">
        <div className="grid gap-9 lg:grid-cols-[1.05fr_1.95fr] lg:gap-10">
          <div className="lg:col-span-1">
            <Link href="/" aria-label={`${brand.name} home`} className="transition-opacity hover:opacity-90">
              {brand.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={brand.logoUrl} alt={brand.name} className="h-11 w-auto" />
              ) : (
                <BrandLogo size="md" name={brand.name} descriptor={brand.subBrand} framed={false} />
              )}
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#9aa7b8]">{brand.descriptor}</p>
            <div className="mt-5">
              <SocialLinks links={socials} />
            </div>
            <p className="mt-4 text-[11px] text-[#8b98a9]">{brand.location}</p>
          </div>

          <div className="footer-links-grid">
          <div>
            <p className="site-footer__heading">Explore</p>
            <ul className="mt-5 space-y-2.5 text-sm">
              {siteLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="site-footer__link">{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="site-footer__heading">Capabilities</p>
            <ul className="mt-5 space-y-2.5 text-sm">
              <li><Link href="/services" className="site-footer__link">Networking & WiFi</Link></li>
              <li><Link href="/services" className="site-footer__link">MikroTik & hotspot</Link></li>
              <li><Link href="/services" className="site-footer__link">CCTV & security</Link></li>
              <li><Link href="/services" className="site-footer__link">Software development</Link></li>
              <li><Link href="/services" className="site-footer__link">IT support & repair</Link></li>
              <li><Link href="/training" className="site-footer__link">Training & studies</Link></li>
            </ul>
          </div>

          <div>
            <p className="site-footer__heading">Contact</p>
            <ul className="mt-5 space-y-3 text-sm text-[#9aa7b8]">
              <li className="flex gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-cyan" />
                <a href={brand.mapUrl || "/contact"} target={brand.mapUrl ? "_blank" : undefined} rel="noopener noreferrer" className="site-footer__link">{brand.address}</a>
              </li>
              <li className="flex gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand-cyan" />
                <a href={`tel:${brand.phone.replace(/\s/g, "")}`} className="site-footer__link">{brand.phone}</a>
              </li>
              <li className="flex gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-cyan" />
                <a href={`mailto:${brand.email}`} className="site-footer__link">{brand.email}</a>
              </li>
            </ul>
            <p className="mt-4 text-xs text-[#8b98a9]">{brand.hours}</p>
            <Link href="/contact" className="cta-red cta-red--sm mt-5">
              Request a quote <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          </div>
        </div>

        <div className="mt-12 grid gap-6 border-t border-white/10 pt-8 md:grid-cols-[1.2fr_1fr] md:items-center">
          <div>
            <p className="site-footer__heading">Stay in the loop</p>
            <p className="mt-2 max-w-md text-xs leading-relaxed text-[#8b98a9]">
              New equipment, training intakes and maintenance tips. Occasional emails, no noise.
            </p>
          </div>
          <NewsletterForm />
        </div>

        <div className="site-footer__meta mt-10 flex flex-col gap-3 border-t border-white/10 pt-6 text-[11px] text-[#8b98a9] md:flex-row md:items-center md:justify-between">
          <p>© {year} {brand.fullName}. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/terms">Terms & conditions</Link>
            <Link href="/faq">FAQ</Link>
            <Link href="/track">Track an order</Link>
            <Link href="/shop">Store</Link>
            <span className="text-[#6f7c8c]">Prices in {brand.currency}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
