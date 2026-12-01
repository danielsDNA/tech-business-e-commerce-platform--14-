"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { useMoney } from "@/components/money-provider";

export type ServiceIndexItem = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  imageUrl: string;
  startingPrice: number | null;
  priceMax: number | null;
};

/**
 * Editorial capability index: numbered rows with a price range and an image
 * preview that follows keyboard focus or pointer hover.
 */
export function ServiceIndex({ items }: { items: ServiceIndexItem[] }) {
  const [active, setActive] = useState<string | null>(null);
  const { range } = useMoney();

  return (
    <div className="mt-10 border-t border-line">
      {items.map((service, index) => (
        <Link
          key={service.id}
          href={`/services/${service.slug}`}
          onMouseEnter={() => setActive(service.id)}
          onMouseLeave={() => setActive(null)}
          onFocus={() => setActive(service.id)}
          onBlur={() => setActive(null)}
          className="group relative grid grid-cols-[auto_1fr_auto] items-center gap-4 border-b border-line py-6 transition-colors hover:bg-surface/40 md:gap-8 md:px-2"
        >
          <span className="w-6 text-[10px] tracking-[0.2em] text-muted">
            {String(index + 1).padStart(2, "0")}
          </span>
          <div className="min-w-0">
            <h3 className="font-display text-xl leading-tight tracking-tight text-ink transition-colors group-hover:text-brand-blue-bright md:text-2xl lg:text-[26px]">
              {service.title}
            </h3>
            <p className="mt-1.5 line-clamp-1 max-w-xl text-xs text-muted md:text-[13px]">{service.excerpt}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-[11px] text-muted md:inline">
              {range(service.startingPrice, service.priceMax)}
            </span>
            <span className="grid h-9 w-9 place-items-center rounded-full border border-line text-muted transition-all duration-300 group-hover:border-brand-blue group-hover:bg-brand-blue group-hover:text-accent-contrast">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>

          <span
            aria-hidden="true"
            className={`pointer-events-none absolute right-40 top-1/2 hidden h-24 w-36 -translate-y-1/2 overflow-hidden rounded-xl border border-line transition-all duration-500 lg:block ${
              active === service.id ? "translate-x-0 scale-100 opacity-100" : "translate-x-3 scale-95 opacity-0"
            }`}
          >
            {service.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={service.imageUrl} alt="" className="h-full w-full object-cover" loading="lazy" />
            ) : (
              <span className="grid h-full w-full place-items-center bg-surface-2 text-[9px] uppercase tracking-widest text-muted">
                {service.title}
              </span>
            )}
          </span>
        </Link>
      ))}
    </div>
  );
}
