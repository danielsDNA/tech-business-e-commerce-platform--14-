import type { Metadata } from "next";
import Link from "next/link";
import { SlidersHorizontal, Truck } from "lucide-react";
import { SearchBar } from "@/components/ui/search-bar";
import { FrameButton } from "@/components/ui/frame-button";
import { PageHero } from "@/components/site/ui";
import { Stagger } from "@/components/motion";
import { ProductCard } from "@/components/site/product-card";
import { getCategories, getProducts } from "@/lib/queries";
import { getSettings } from "@/lib/settings";
import { formatMoney } from "@/lib/money";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tech store · networking, CCTV & computer equipment in UGX",
  description:
    "Buy genuine MikroTik devices, WiFi routers, access points, CCTV cameras, storage, cables and computer accessories in Uganda. Prices in UGX with delivery and installation.",
};

type PageProps = { searchParams: Promise<{ category?: string; q?: string; sort?: string }> };

const SORTS = [
  { value: "featured", label: "Featured first" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "name", label: "Name A to Z" },
];

export default async function ShopPage({ searchParams }: PageProps) {
  const { category = "all", q = "", sort = "featured" } = await searchParams;
  const [products, categories, settings] = await Promise.all([
    getProducts({ category, search: q, sort }),
    getCategories(),
    getSettings(),
  ]);

  const activeCategory = categories.find((item) => item.slug === category);

  return (
    <>
      <PageHero
        eyebrow="Tech store"
        title={<>Genuine equipment, <span className="serif-accent text-accent">honest</span> prices in UGX.</>}
        intro="Networking, surveillance, storage and computing hardware · stocked for same week delivery in Kampala and nationwide courier. Installation available at checkout."
        meta={
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
            <span className="badge badge-success">Secure stock validation</span>
            <span className="badge">Pay on delivery</span>
            <span className="badge">WhatsApp ordering</span>
          </div>
        }
      />

      <section className="shell py-10 md:py-14">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            <Link href={`/shop${q ? `?q=${encodeURIComponent(q)}` : ""}`} className={`chip ${category === "all" ? "chip-active" : ""}`}>
              All products
            </Link>
            {categories.map((item) => (
              <Link
                key={item.id}
                href={`/shop?category=${item.slug}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
                className={`chip ${category === item.slug ? "chip-active" : ""}`}
              >
                {item.name}
              </Link>
            ))}
          </div>

          <div className="flex w-full flex-wrap items-center gap-2 lg:w-auto">
            <div className="flex-1 sm:max-w-xs">
              <SearchBar
                action="/shop"
                placeholder="Search products or SKU"
                defaultValue={q}
                hiddenFields={{ category: category === "all" ? "" : category, sort }}
              />
            </div>
            <form action="/shop" className="flex items-center gap-2">
              {category !== "all" ? <input type="hidden" name="category" value={category} /> : null}
              {q ? <input type="hidden" name="q" value={q} /> : null}
              <div className="relative">
                <SlidersHorizontal className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <select name="sort" defaultValue={sort} className="select pl-9 sm:w-44" aria-label="Sort products">
                  {SORTS.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </div>
              <FrameButton type="submit" size="sm">Apply</FrameButton>
            </form>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-y border-line py-3 text-xs text-muted">
          <p>
            {activeCategory ? `Browsing ${activeCategory.name}` : "All equipment"}
            {q ? ` · results for “${q}”` : ""}
          </p>
          <p className="flex items-center gap-1.5">
            <Truck className="h-3.5 w-3.5 text-accent" />
            Delivery {formatMoney(settings.brand.deliveryFee, settings.brand)} · Free above {formatMoney(settings.brand.freeDeliveryFrom, settings.brand)}
          </p>
        </div>

        {products.length ? (
          <Stagger className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:gap-5" selector="article">
            {products.map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} />
            ))}
          </Stagger>
        ) : (
          <div className="card mt-8 flex flex-col items-center gap-3 p-16 text-center">
            <p className="font-display text-xl">No products found</p>
            <p className="max-w-sm text-sm text-muted">Try another search term or browse all categories. We can also source equipment on request.</p>
            <Link href="/shop" className="btn btn-outline btn-sm mt-2">View all products</Link>
          </div>
        )}
      </section>

      <section className="shell pb-20">
        <div className="card grid gap-6 p-8 sm:grid-cols-3 md:p-10">
          {[
            { title: "Genuine stock", body: "Sourced from authorised distributors with warranty support." },
            { title: "Tested before dispatch", body: "Every device is checked and configured to your requirements on request." },
            { title: "Installation available", body: "Add professional installation and configuration to any order." },
          ].map((item) => (
            <div key={item.title}>
              <p className="font-display text-base">{item.title}</p>
              <p className="mt-1.5 text-xs leading-relaxed text-muted">{item.body}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
