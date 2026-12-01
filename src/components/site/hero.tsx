"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowUpRight, BadgeCheck, Clock, MapPin } from "lucide-react";
import { CtaButton } from "@/components/ui/cta-button";
import { FrameButton } from "@/components/ui/frame-button";
import type { SiteSettings } from "@/lib/settings";
import { BrandMark } from "@/components/brand/logo";
import { SocialLinks, type SocialLinksMap } from "@/components/brand/social-icons";
import { WhatsAppGlyph } from "@/components/brand/social-icons";
import { formatMoneyShort } from "@/lib/money";
import { whatsappLink } from "@/lib/utils";

export function CinematicHero({ settings }: { settings: SiteSettings }) {
  const mediaRef = useRef<HTMLDivElement | null>(null);
  const portraitRef = useRef<HTMLDivElement | null>(null);
  const { hero, brand, social, home } = settings;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cleanup = () => {};
    let cancelled = false;

    (async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const ctx = gsap.context(() => {
        if (mediaRef.current) {
          gsap.to(mediaRef.current, {
            yPercent: 12,
            scale: 1.08,
            ease: "none",
            scrollTrigger: { trigger: mediaRef.current, start: "top top", end: "bottom top", scrub: true },
          });
        }
        if (portraitRef.current) {
          gsap.to(portraitRef.current, {
            yPercent: -6,
            ease: "none",
            scrollTrigger: { trigger: portraitRef.current, start: "top bottom", end: "bottom top", scrub: true },
          });
        }
      });
      cleanup = () => ctx.revert();
    })();

    return () => {
      cancelled = true;
      cleanup();
    };
  }, []);

  const socialMap: SocialLinksMap = {
    facebook: social.facebook,
    instagram: social.instagram,
    linkedin: social.linkedin,
    github: social.github,
    x: social.x,
    youtube: social.youtube,
    tiktok: social.tiktok,
    // WhatsApp has its own dedicated button in the hero, so it is excluded here.
    whatsapp: "",
  };

  const banner = hero.adBanner;

  return (
    <section className="relative isolate overflow-hidden border-b border-line">
      <div className="hero-cinema" aria-hidden="true">
        <div className="hero-cinema__media" ref={mediaRef}>
          {hero.videoUrl ? (
            <video
              src={hero.videoUrl}
              poster={hero.image || undefined}
              autoPlay
              muted
              loop
              playsInline
              className="h-full w-full object-cover"
            />
          ) : hero.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={hero.image} alt="" />
          ) : null}
        </div>
        <div className="hero-cinema__wash" />
        <div className="hero-cinema__grid" />
        <div className="hero-cinema__beam -right-24 top-10" />
        <div className="hero-cinema__beam -left-40 bottom-0 opacity-60" />
      </div>

      <div className="shell relative z-10 py-10 md:py-14 lg:py-16">
        <div className="fade-up relative lg:flex lg:items-center">
          {/* text panel: outlined rounded frame with the disc breaking out on the right */}
          <div className="orbit-panel w-full p-6 md:p-9 lg:w-[74%] lg:pr-44 xl:pr-52">
            <div className="flex flex-wrap items-center gap-3">
              <BrandMark className="h-9 w-9" />
              <p className="eyebrow">{hero.eyebrow}</p>
            </div>

            <h1 className="display mt-6 max-w-[19ch] text-balance">
              {hero.headline}{" "}
              <span className="serif-accent text-brand-blue-bright">{hero.headlineAccent}</span>
            </h1>

            <p className="mt-5 max-w-lg text-sm leading-relaxed text-ink/75 md:text-[15px]">{hero.description}</p>

            <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-3">
              <CtaButton href={hero.primaryCtaHref}>{hero.primaryCtaLabel}</CtaButton>
              <FrameButton href={hero.secondaryCtaHref} trailing={<ArrowUpRight className="h-3.5 w-3.5" />}>
                {hero.secondaryCtaLabel}
              </FrameButton>
              <a
                href={whatsappLink(brand.whatsapp, `Hello ${brand.name}, I would like to discuss a project.`)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat with us on WhatsApp"
                title="Chat on WhatsApp"
                className="grid h-11 w-11 place-items-center rounded-full border border-[#25D366]/50 bg-[#25D366] text-[#04220f] shadow-[0_10px_24px_-14px_rgba(37,211,102,0.9)] transition-transform hover:-translate-y-0.5 hover:scale-105"
              >
                <WhatsAppGlyph className="h-5 w-5" />
              </a>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line pt-5 text-[11px] text-muted">
              <span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-brand-cyan" /> {brand.address}</span>
              <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-brand-cyan" /> {brand.hours}</span>
              <span className="flex items-center gap-1.5">
                <BadgeCheck className="h-3.5 w-3.5 text-brand-cyan" /> Delivery from {formatMoneyShort(brand.deliveryFee, brand)}
              </span>
              <SocialLinks links={socialMap} className="ml-auto" />
            </div>

            {banner.enabled && (banner.title || banner.image) ? (
              <a href={banner.href || "/shop"} className="hero-banner mt-6">
                {banner.image ? (
                  <span className="hero-banner__media">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={banner.image} alt="" loading="lazy" />
                  </span>
                ) : null}
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-brand-red">
                    <span className="h-1.5 w-1.5 rounded-full bg-brand-red" aria-hidden="true" />
                    {banner.label || "This month"}
                  </span>
                  <span className="hero-banner__title mt-0.5 block truncate text-[13px]">{banner.title}</span>
                  <span className="hero-banner__text mt-0.5 hidden truncate text-[11px] sm:block">{banner.text}</span>
                </span>
                <span className="flex shrink-0 items-center gap-1 text-[11px] font-medium text-brand-cyan">
                  {banner.ctaLabel || "Learn more"} <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </a>
            ) : null}
          </div>

          {/* portrait disc, reserved for the owner's own photograph */}
          <div
            ref={portraitRef}
            className="relative mx-auto mt-10 w-[78%] max-w-[330px] sm:max-w-[360px] lg:absolute lg:right-0 lg:top-1/2 lg:mt-0 lg:w-[34%] lg:max-w-[380px] lg:-translate-y-1/2"
          >
            <span className="orbit-ring" aria-hidden="true" />
            <span className="orbit-red-ring" aria-hidden="true" />
            <div className="orbit-disc aspect-square bg-surface-2">
              {hero.portrait ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={hero.portrait} alt={`${hero.portraitCaption || brand.ownerName}, ${hero.portraitNote || brand.ownerTitle}`} className="h-full w-full object-cover" />
              ) : (
                <div className="grid h-full w-full place-items-center text-xs uppercase tracking-[0.2em] text-muted">
                  Add your photo
                </div>
              )}
              <span className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-t from-brand-navy/70 via-transparent to-transparent" />
            </div>
            <div className="glass absolute inset-x-4 bottom-3 flex items-center justify-between gap-2 rounded-xl border border-line px-3 py-2">
              <span className="min-w-0">
                <span className="block truncate text-[12px] font-medium text-ink">{hero.portraitCaption || brand.ownerName}</span>
                <span className="block truncate text-[9px] uppercase tracking-[0.14em] text-muted">{hero.portraitNote || brand.ownerTitle}</span>
              </span>
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-blue text-white">
                <BadgeCheck className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:mt-10">
          {home.stats.slice(0, 4).map((stat, index) => (
            <div key={stat.label} className="hero-stat" style={{ ["--stat-index" as string]: index }}>
              <p className="hero-stat__value">
                {stat.value}
                <span className="hero-stat__suffix">{stat.suffix ?? ""}</span>
              </p>
              <p className="hero-stat__label">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
