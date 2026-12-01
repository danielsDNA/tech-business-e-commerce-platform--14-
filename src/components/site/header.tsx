"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, Phone, X } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { CartGlyph } from "@/components/brand/cart-glyph";
import { BrandLogo } from "@/components/brand/logo";
import { CtaButton } from "@/components/ui/cta-button";
import { useCart } from "@/components/cart-provider";
import { cn } from "@/lib/utils";

type HeaderProps = {
  brandName: string;
  subBrand: string;
  logoUrl: string;
  tagline: string;
  phone: string;
  email: string;
  announcement: { enabled: boolean; text: string; href: string };
};

const NAV = [
  { href: "/", label: "Home" },
  { href: "/portfolio", label: "Work" },
  { href: "/services", label: "Services" },
  { href: "/shop", label: "Store" },
  { href: "/training", label: "Training" },
  { href: "/gallery", label: "Gallery" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader({ brandName, subBrand, logoUrl, tagline, phone, email, announcement }: HeaderProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const lastY = useRef(0);
  const { count, ready } = useCart();

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 12);
      // auto-hide while scrolling down, reveal immediately when scrolling up
      setHidden(y > 180 && y > lastY.current + 4);
      lastY.current = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      {announcement.enabled && announcement.text ? (
        <div className="promo-strip relative z-50 border-b border-white/10">
          <div className="shell flex items-center justify-center gap-2 py-1.5 text-center text-[11px] font-medium tracking-wide sm:text-xs">
            <span className="hidden h-1.5 w-1.5 shrink-0 rounded-full bg-white sm:block" />
            <Link href={announcement.href || "/services"}>{announcement.text}</Link>
            <ArrowUpRight className="h-3 w-3 shrink-0" />
          </div>
        </div>
      ) : null}

      <header
        className={cn(
          "site-header sticky top-0 z-40 border-b transition-[transform,background-color,border-color,box-shadow] duration-300",
          scrolled
            ? "border-line bg-canvas shadow-[0_16px_40px_-30px_rgba(0,0,0,0.75)]"
            : "border-transparent bg-canvas",
          hidden && !open ? "-translate-y-full" : "translate-y-0",
        )}
      >
        <div className="shell flex h-[70px] items-center justify-between gap-3">
          <Link href="/" aria-label={`${brandName} home`} className="group flex items-center gap-3">
            {logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logoUrl} alt={brandName} className="h-10 w-auto transition-transform duration-500 group-hover:scale-[1.03]" />
            ) : (
              <span className="transition-transform duration-500 group-hover:scale-[1.02]">
                <BrandLogo size="md" name={brandName} descriptor={subBrand} />
              </span>
            )}
          </Link>

          {/* desktop nav: sliding underline + active pill */}
          <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Primary">
            {NAV.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "nav-link group relative overflow-hidden rounded-md px-3 py-2 text-[12.5px] font-medium uppercase tracking-[0.08em] transition-colors",
                    active ? "is-active text-ink" : "text-muted hover:text-ink",
                  )}
                >
                  <span className="relative z-10">{item.label}</span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute inset-x-2 bottom-1 h-[2px] origin-left bg-brand-red transition-transform duration-300",
                      active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100",
                    )}
                  />
                  <span
                    aria-hidden="true"
                    className={cn(
                      "nav-pill absolute inset-0 -z-0 rounded-md opacity-0 transition-opacity duration-300",
                      active ? "opacity-100" : "group-hover:opacity-100",
                    )}
                  />
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5">
            <a
              href={`tel:${phone.replace(/\s/g, "")}`}
              aria-label={`Call ${phone}`}
              className="nav-icon hidden h-9 w-9 place-items-center rounded-md border border-line text-muted transition-colors hover:border-brand-red hover:text-brand-red xl:grid"
            >
              <Phone className="h-3.5 w-3.5" />
            </a>
            <ThemeToggle />
            <Link
              href="/cart"
              className="nav-icon relative grid h-9 w-9 place-items-center rounded-md border border-line text-ink transition-colors hover:border-brand-cyan hover:text-brand-cyan"
              aria-label="Shopping cart"
            >
              <CartGlyph className="h-[18px] w-[18px]" />
              {ready && count > 0 ? (
                <span className="absolute -right-1.5 -top-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-brand-red px-1 text-[10px] font-bold text-white">
                  {count}
                </span>
              ) : null}
            </Link>
            <span className="hidden md:inline-flex">
              <CtaButton href="/contact" size="sm" tone="blue">Start a project</CtaButton>
            </span>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              aria-expanded={open}
              className="nav-icon grid h-9 w-9 place-items-center rounded-md border border-line text-ink lg:hidden"
            >
              <Menu className="h-[18px] w-[18px]" />
            </button>
          </div>
        </div>
        <div className="h-px w-full bg-gradient-to-r from-transparent via-brand-red/60 to-transparent" />
      </header>

      <div
        className={cn(
          "fixed inset-0 z-50 transition-opacity duration-400 lg:hidden",
          open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
        )}
        aria-hidden={!open}
      >
        <div className="absolute inset-0 bg-canvas-deep/80 backdrop-blur-md" onClick={() => setOpen(false)} />
        <div
          className={cn(
            "absolute inset-y-0 right-0 flex w-full max-w-sm flex-col border-l border-line bg-canvas p-6 transition-transform duration-400",
            open ? "translate-x-0" : "translate-x-full",
          )}
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-[0.22em] text-muted">Menu</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="grid h-9 w-9 place-items-center rounded-md border border-line text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <nav className="mt-8 flex flex-col" aria-label="Mobile">
            {NAV.map((item, index) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "group flex items-baseline gap-3 border-b border-line py-3.5 font-display text-2xl tracking-tight transition-colors",
                  isActive(item.href) ? "text-brand-red" : "text-ink hover:text-brand-red",
                )}
              >
                <span className="text-[10px] tracking-[0.2em] text-muted">0{index + 1}</span>
                {item.label}
                <ArrowUpRight className="ml-auto h-4 w-4 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            ))}
            <Link href="/cart" onClick={() => setOpen(false)} className="flex items-baseline gap-3 border-b border-line py-3.5 font-display text-2xl tracking-tight text-ink">
              <span className="text-[10px] tracking-[0.2em] text-muted">08</span>Cart
            </Link>
            <Link href="/track" onClick={() => setOpen(false)} className="flex items-baseline gap-3 border-b border-line py-3.5 font-display text-2xl tracking-tight text-ink">
              <span className="text-[10px] tracking-[0.2em] text-muted">09</span>Track order
            </Link>
          </nav>
          <div className="mt-auto space-y-3 pt-6 text-sm text-muted">
            <a href={`tel:${phone.replace(/\s/g, "")}`} className="block hover:text-ink">{phone}</a>
            <a href={`mailto:${email}`} className="block hover:text-ink">{email}</a>
            <p className="text-[11px] uppercase tracking-[0.16em] text-muted/80">{tagline}</p>
            <CtaButton href="/contact" className="w-full">Request a quote</CtaButton>
          </div>
        </div>
      </div>
    </>
  );
}
